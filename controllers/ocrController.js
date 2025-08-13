import { ocrService } from '../services/ocrService.js';
import { storageService } from '../services/storageService.js';
import { notesService } from '../services/notesService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * OCR Controller
 */
class OCRController {
  /**
   * Process OCR on uploaded image
   * POST /api/ocr
   */
  processImage = asyncHandler(async (req, res) => {
    const { user } = req;
    const { engine = 'auto', saveAsNote = 'false', title, tags } = req.body;

    if (!req.file) {
      throw new ApiError('No image file provided', 400, 'NO_FILE_UPLOADED');
    }

    const { buffer, originalname, mimetype } = req.file;

    try {
      // Step 1: Upload image to Firebase Storage
      console.log('📤 Uploading image to storage...');
      const uploadResult = await storageService.uploadImage(
        buffer,
        originalname,
        mimetype,
        user.uid
      );

      // Step 2: Extract text using OCR
      console.log(`🔍 Processing OCR with engine: ${engine}...`);
      const ocrResult = await ocrService.extractText(buffer, engine);

      // Step 3: Optionally save as note
      let noteResult = null;
      if (saveAsNote === 'true' && ocrResult.text.trim()) {
        console.log('📝 Saving as note...');
        
        const noteData = {
          title: title || `OCR Note - ${new Date().toLocaleDateString()}`,
          extractedText: ocrResult.text,
          imageUrl: uploadResult.publicUrl,
          imageFileName: uploadResult.fileName,
          imageFilePath: uploadResult.filePath,
          tags: tags ? tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
          ocrEngine: ocrResult.engine,
          ocrProcessedAt: ocrResult.extractedAt,
        };

        noteResult = await notesService.createNote(noteData, user.uid);
      }

      // Step 4: Return response
      const response = {
        success: true,
        ocr: {
          text: ocrResult.text,
          engine: ocrResult.engine,
          extractedAt: ocrResult.extractedAt,
          ...(ocrResult.fallback && { usedFallback: true }),
        },
        image: {
          fileName: uploadResult.fileName,
          publicUrl: uploadResult.publicUrl,
          downloadUrl: uploadResult.downloadUrl,
          uploadedAt: uploadResult.uploadedAt,
        },
        ...(noteResult && { 
          note: {
            id: noteResult.id,
            title: noteResult.title,
            createdAt: noteResult.createdAt,
          }
        }),
      };

      res.status(200).json(response);
    } catch (error) {
      // If OCR fails, we should still clean up the uploaded image
      try {
        if (uploadResult?.filePath) {
          await storageService.deleteImage(uploadResult.filePath);
        }
      } catch (cleanupError) {
        console.error('Failed to cleanup image after OCR error:', cleanupError);
      }
      throw error;
    }
  });

  /**
   * Get OCR engine status and information
   * GET /api/ocr/status
   */
  getStatus = asyncHandler(async (req, res) => {
    const status = ocrService.getEngineStatus();
    
    res.status(200).json({
      success: true,
      engines: status,
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * Process OCR on existing image (by URL or file path)
   * POST /api/ocr/reprocess
   */
  reprocessImage = asyncHandler(async (req, res) => {
    const { user } = req;
    const { imageUrl, filePath, engine = 'auto', noteId } = req.body;

    if (!imageUrl && !filePath) {
      throw new ApiError('Either imageUrl or filePath is required', 400, 'MISSING_IMAGE_REFERENCE');
    }

    try {
      // If processing from a note, verify user owns the note
      let existingNote = null;
      if (noteId) {
        existingNote = await notesService.getNoteById(noteId, user.uid);
      }

      // Download image data
      let imageBuffer;
      
      if (filePath) {
        // Get image from Firebase Storage
        const metadata = await storageService.getImageMetadata(filePath);
        
        // Verify user owns this image
        if (!filePath.includes(`images/${user.uid}/`)) {
          throw new ApiError('Access denied to this image', 403, 'ACCESS_DENIED');
        }

        // Get image buffer (implementation depends on storage service)
        // For now, we'll throw an error as this requires additional implementation
        throw new ApiError('Reprocessing from file path not yet implemented', 501, 'NOT_IMPLEMENTED');
      } else if (imageUrl) {
        // Download image from URL
        const fetch = (await import('node-fetch')).default;
        const response = await fetch(imageUrl);
        
        if (!response.ok) {
          throw new ApiError('Failed to download image from URL', 400, 'DOWNLOAD_FAILED');
        }

        const arrayBuffer = await response.arrayBuffer();
        imageBuffer = Buffer.from(arrayBuffer);
      }

      // Process OCR
      console.log(`🔍 Reprocessing OCR with engine: ${engine}...`);
      const ocrResult = await ocrService.extractText(imageBuffer, engine);

      // Update existing note if provided
      let updatedNote = null;
      if (noteId && existingNote) {
        const updateData = {
          extractedText: ocrResult.text,
          ocrEngine: ocrResult.engine,
          ocrProcessedAt: ocrResult.extractedAt,
        };

        updatedNote = await notesService.updateNote(noteId, updateData, user.uid);
      }

      const response = {
        success: true,
        ocr: {
          text: ocrResult.text,
          engine: ocrResult.engine,
          extractedAt: ocrResult.extractedAt,
          ...(ocrResult.fallback && { usedFallback: true }),
        },
        ...(updatedNote && {
          note: {
            id: updatedNote.id,
            title: updatedNote.title,
            updatedAt: updatedNote.updatedAt,
          }
        }),
      };

      res.status(200).json(response);
    } catch (error) {
      throw error;
    }
  });
}

// Export controller instance
export const ocrController = new OCRController();
export default ocrController;
