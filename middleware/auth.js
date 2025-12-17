import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import User from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    console.log(`[AUTH] Authentication attempt from ${req.get('origin') || req.ip}`);
    console.log(`[AUTH] Cookie received: ${token ? 'Yes (length: ' + token.length + ')' : 'No'}`);
    console.log(`[AUTH] All cookies:`, Object.keys(req.cookies));

    if (!token) {
      console.log('[AUTH] No token found in cookies');
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-passwordHash');

    if (!user) {
      console.log(`[AUTH] User not found for ID: ${decoded.userId}`);
      return res.status(401).json({ message: 'User not found' });
    }

    console.log(`[AUTH] Authentication successful for user: ${user.email}`);
    req.user = user;
    next();
  } catch (error) {
    console.error(`[AUTH] Authentication error: ${error.message}`);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

