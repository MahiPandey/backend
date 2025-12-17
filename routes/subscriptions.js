import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import {
  createSubscription,
  getAllSubscriptions,
  updateSubscription,
  deleteSubscription
} from '../controllers/subscriptionController.js';

const router = express.Router();

// Public route - anyone can submit a subscription request
router.post('/', createSubscription);

// Admin routes - require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/', getAllSubscriptions);
router.put('/:id', updateSubscription);
router.delete('/:id', deleteSubscription);

export default router;

