import express from 'express';
import { upload } from '../config/multer.js';
import { verifyToken } from '../middleware/auth.js';
import { ocrController } from '../controllers/ocrController.js';

const router = express.Router();

/**
 * @route   POST /api/ocr
 * @desc    Process OCR on uploaded image
 * @access  Private
 */
router.post(
  '/',
  verifyToken,
  upload.single('image'),
  ocrController.processImage
);

/**
 * @route   GET /api/ocr/status
 * @desc    Get OCR engine status and information
 * @access  Private
 */
router.get('/status', verifyToken, ocrController.getStatus);

/**
 * @route   POST /api/ocr/reprocess
 * @desc    Process OCR on existing image (by URL or file path)
 * @access  Private
 */
router.post('/reprocess', verifyToken, ocrController.reprocessImage);

export default router;
