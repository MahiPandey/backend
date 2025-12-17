import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getAllDatasets, getDatasetById, getDatasetData } from '../controllers/datasetController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all datasets
router.get('/', getAllDatasets);

// Get dataset by ID
router.get('/:id', getDatasetById);

// Get dataset data (with optional sheet parameter for Excel files)
router.get('/:id/data', getDatasetData);

export default router;

