import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRE } from '../config/jwt.js';
import User from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/passwordHash.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

// Register (Admin only)
router.post('/register', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const passwordHash = await hashPassword(password);
    const userRole = role === 'admin' ? 'admin' : 'user';

    const user = await User.create({
      email,
      passwordHash,
      role: userRole
    });

    // Don't set cookie for admin-created users - they should login themselves
    // Only return the created user info
    
    console.log(`[REGISTER] Admin ${req.user.email} created user: ${user.email} with role: ${user.role}`);
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`[LOGIN ATTEMPT] Email: ${email}`);

    if (!email || !password) {
      console.log('[LOGIN ERROR] Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log(`[LOGIN ERROR] User not found: ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      console.log(`[LOGIN ERROR] Invalid password for: ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    // Get origin from request to set cookie properly
    const origin = req.get('origin') || req.get('referer') || 'http://localhost:3000';
    const isSecure = origin.startsWith('https://');
    const isLocalhost = origin.includes('localhost') || origin.includes('127.0.0.1');
    
    // For cross-origin requests (different ports), we need special handling
    // For HTTP: Don't set sameSite (or use 'none' without secure) - browsers handle it differently
    // For HTTPS: Use 'none' with secure flag
    const cookieOptions = {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    // Cookie settings for cross-origin support
    // When using Vite proxy, requests appear same-origin so 'lax' works
    // For direct cross-origin, we need 'none' with secure flag
    if (isSecure) {
      cookieOptions.secure = true;
      cookieOptions.sameSite = 'none';
    } else {
      // For HTTP with proxy (appears same-origin), 'lax' works
      // For direct HTTP cross-origin, browsers may reject 'none' without secure
      cookieOptions.secure = false;
      // Try 'lax' first (works with proxy), fallback to 'none' if needed
      cookieOptions.sameSite = 'lax';
    }

    console.log(`[LOGIN] Setting cookie with options:`, { 
      origin, 
      isSecure, 
      isLocalhost, 
      sameSite: cookieOptions.sameSite,
      secure: cookieOptions.secure
    });
    res.cookie('token', token, cookieOptions);

    console.log(`[LOGIN SUCCESS] User: ${email}, Role: ${user.role}`);
    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(`[LOGIN ERROR] ${error.message}`, error.stack);
    res.status(500).json({ message: error.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });
  res.json({ message: 'Logout successful' });
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role
    }
  });
});

export default router;

