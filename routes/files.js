import express from 'express';
import upload from '../middleware/upload.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/roleCheck.js';
import { uploadFile, deleteFile, listFiles } from '../controllers/fileController.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// Upload file
router.post('/upload', upload.single('file'), uploadFile);

// List all files
router.get('/list', listFiles);

// Delete file
router.delete('/:id', deleteFile);

export default router;

