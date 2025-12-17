import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/roleCheck.js';
import { getPageContent, updatePageContent } from '../controllers/pageContentController.js';

const router = express.Router();

// Test route to verify router is working
router.get('/test', (req, res) => {
  res.json({ message: 'Page content routes are working' });
});

// Get page content (authenticated users)
router.get('/:id', authenticate, getPageContent);

// Update page content (admin only)
router.put('/:id', authenticate, requireAdmin, updatePageContent);

export default router;

