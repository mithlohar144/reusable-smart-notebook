import vision from '@google-cloud/vision';
import Tesseract from 'tesseract.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * OCR Service with Google Vision API and Tesseract.js fallback
 */
class OCRService {
  constructor() {
    // Initialize Google Vision client if credentials are available
    try {
      if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        this.visionClient = new vision.ImageAnnotatorClient();
        this.useGoogleVision = true;
        console.log('✅ Google Vision API initialized');
      } else {
        this.useGoogleVision = false;
        console.log('ℹ️ Google Vision API not configured, using Tesseract.js');
      }
    } catch (error) {
      console.warn('⚠️ Google Vision API initialization failed, using Tesseract.js:', error.message);
      this.useGoogleVision = false;
    }
  }

  /**
   * Extract text from image using Google Vision API
   * @param {Buffer} imageBuffer - Image buffer
   * @returns {Promise<string>} - Extracted text
   */
  async extractTextWithGoogleVision(imageBuffer) {
    try {
      const [result] = await this.visionClient.textDetection({
        image: { content: imageBuffer },
      });

      const detections = result.textAnnotations;
      
      if (!detections || detections.length === 0) {
        return '';
      }

      // First annotation contains the full detected text
      return detections[0].description || '';
    } catch (error) {
      console.error('Google Vision API error:', error);
      throw new ApiError('Google Vision API failed', 500, 'GOOGLE_VISION_ERROR');
    }
  }

  /**
   * Extract text from image using Tesseract.js
   * @param {Buffer} imageBuffer - Image buffer
   * @returns {Promise<string>} - Extracted text
   */
  async extractTextWithTesseract(imageBuffer) {
    try {
      const { data: { text } } = await Tesseract.recognize(
        imageBuffer,
        'eng',
        {
          logger: m => {
            // Log progress for debugging (optional)
            if (process.env.NODE_ENV === 'development') {
              console.log('Tesseract progress:', m);
            }
          }
        }
      );

      return text.trim();
    } catch (error) {
      console.error('Tesseract.js error:', error);
      throw new ApiError('OCR processing failed', 500, 'TESSERACT_ERROR');
    }
  }

  /**
   * Extract text from image using available OCR service
   * @param {Buffer} imageBuffer - Image buffer
   * @param {string} [preferredEngine='auto'] - OCR engine preference ('google', 'tesseract', 'auto')
   * @returns {Promise<{text: string, engine: string, confidence?: number}>}
   */
  async extractText(imageBuffer, preferredEngine = 'auto') {
    if (!imageBuffer) {
      throw new ApiError('Image buffer is required', 400, 'MISSING_IMAGE_BUFFER');
    }

    let engine = preferredEngine;
    let text = '';

    try {
      // Determine which engine to use
      if (engine === 'auto') {
        engine = this.useGoogleVision ? 'google' : 'tesseract';
      }

      // Extract text based on engine choice
      if (engine === 'google' && this.useGoogleVision) {
        text = await this.extractTextWithGoogleVision(imageBuffer);
      } else if (engine === 'tesseract') {
        text = await this.extractTextWithTesseract(imageBuffer);
      } else if (engine === 'google' && !this.useGoogleVision) {
        // Fallback to Tesseract if Google Vision is requested but not available
        console.warn('Google Vision API not available, falling back to Tesseract.js');
        text = await this.extractTextWithTesseract(imageBuffer);
        engine = 'tesseract';
      } else {
        throw new ApiError('Invalid OCR engine specified', 400, 'INVALID_OCR_ENGINE');
      }

      return {
        text: text.trim(),
        engine,
        extractedAt: new Date().toISOString(),
        success: true,
      };
    } catch (error) {
      // If Google Vision fails, try Tesseract as fallback
      if (engine === 'google' && this.useGoogleVision) {
        console.warn('Google Vision failed, falling back to Tesseract.js');
        try {
          text = await this.extractTextWithTesseract(imageBuffer);
          return {
            text: text.trim(),
            engine: 'tesseract',
            extractedAt: new Date().toISOString(),
            success: true,
            fallback: true,
          };
        } catch (fallbackError) {
          throw new ApiError('Both OCR engines failed', 500, 'OCR_ALL_FAILED');
        }
      }
      throw error;
    }
  }

  /**
   * Get available OCR engines
   * @returns {Array<string>} - Available engines
   */
  getAvailableEngines() {
    const engines = ['tesseract'];
    if (this.useGoogleVision) {
      engines.unshift('google');
    }
    return engines;
  }

  /**
   * Get OCR engine status
   * @returns {Object} - Engine status information
   */
  getEngineStatus() {
    return {
      googleVision: {
        available: this.useGoogleVision,
        configured: !!process.env.GOOGLE_APPLICATION_CREDENTIALS,
      },
      tesseract: {
        available: true,
        configured: true,
      },
      defaultEngine: this.useGoogleVision ? 'google' : 'tesseract',
      availableEngines: this.getAvailableEngines(),
    };
  }
}

// Export singleton instance
export const ocrService = new OCRService();
export default ocrService;
