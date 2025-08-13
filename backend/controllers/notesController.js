import { notesService } from '../services/notesService.js';
import { storageService } from '../services/storageService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * Notes Controller
 */
class NotesController {
  /**
   * Get all notes for authenticated user
   * GET /api/notes
   */
  getNotes = asyncHandler(async (req, res) => {
    const { user } = req;
    const {
      page = 1,
      limit = 10,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
      tags,
      search,
    } = req.query;

    // Parse tags if provided
    const parsedTags = tags ? tags.split(',').map(tag => tag.trim()).filter(Boolean) : null;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      tags: parsedTags,
      search,
    };

    const result = await notesService.getUserNotes(user.uid, options);

    res.status(200).json({
      success: true,
      data: result.notes,
      pagination: result.pagination,
      filters: {
        tags: parsedTags,
        search,
        sortBy,
        sortOrder,
      },
    });
  });

  /**
   * Get a single note by ID
   * GET /api/notes/:id
   */
  getNoteById = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;

    const note = await notesService.getNoteById(id, user.uid);

    res.status(200).json({
      success: true,
      data: note,
    });
  });

  /**
   * Create a new note
   * POST /api/notes
   */
  createNote = asyncHandler(async (req, res) => {
    const { user } = req;
    const noteData = req.body;

    // Validate required fields
    if (!noteData.title && !noteData.extractedText) {
      throw new ApiError('Either title or extracted text is required', 400, 'MISSING_CONTENT');
    }

    // Process tags if provided
    if (noteData.tags && typeof noteData.tags === 'string') {
      noteData.tags = noteData.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    }

    const note = await notesService.createNote(noteData, user.uid);

    res.status(201).json({
      success: true,
      data: note,
      message: 'Note created successfully',
    });
  });

  /**
   * Update a note
   * PUT /api/notes/:id
   */
  updateNote = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;
    const updateData = req.body;

    // Process tags if provided
    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    }

    const note = await notesService.updateNote(id, updateData, user.uid);

    res.status(200).json({
      success: true,
      data: note,
      message: 'Note updated successfully',
    });
  });

  /**
   * Delete a note (soft delete)
   * DELETE /api/notes/:id
   */
  deleteNote = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;
    const { permanent = false } = req.query;

    if (permanent === 'true') {
      // Permanent delete - also delete associated image
      const note = await notesService.getNoteById(id, user.uid);
      
      // Delete associated image if exists
      if (note.imageFilePath) {
        try {
          await storageService.deleteImage(note.imageFilePath);
        } catch (error) {
          console.warn('Failed to delete associated image:', error.message);
          // Continue with note deletion even if image deletion fails
        }
      }

      await notesService.permanentDeleteNote(id, user.uid);
      
      res.status(200).json({
        success: true,
        message: 'Note permanently deleted',
      });
    } else {
      // Soft delete
      await notesService.deleteNote(id, user.uid);
      
      res.status(200).json({
        success: true,
        message: 'Note deleted successfully',
      });
    }
  });

  /**
   * Get user's note statistics
   * GET /api/notes/stats
   */
  getStats = asyncHandler(async (req, res) => {
    const { user } = req;

    const stats = await notesService.getUserNoteStats(user.uid);

    res.status(200).json({
      success: true,
      data: stats,
    });
  });

  /**
   * Search notes
   * GET /api/notes/search
   */
  searchNotes = asyncHandler(async (req, res) => {
    const { user } = req;
    const {
      q: query,
      page = 1,
      limit = 10,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
    } = req.query;

    if (!query) {
      throw new ApiError('Search query is required', 400, 'MISSING_QUERY');
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      search: query,
    };

    const result = await notesService.getUserNotes(user.uid, options);

    res.status(200).json({
      success: true,
      data: result.notes,
      pagination: result.pagination,
      query,
    });
  });

  /**
   * Get notes by tag
   * GET /api/notes/tags/:tag
   */
  getNotesByTag = asyncHandler(async (req, res) => {
    const { user } = req;
    const { tag } = req.params;
    const {
      page = 1,
      limit = 10,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
    } = req.query;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      tags: [tag],
    };

    const result = await notesService.getUserNotes(user.uid, options);

    res.status(200).json({
      success: true,
      data: result.notes,
      pagination: result.pagination,
      tag,
    });
  });

  /**
   * Bulk delete notes
   * POST /api/notes/bulk-delete
   */
  bulkDelete = asyncHandler(async (req, res) => {
    const { user } = req;
    const { noteIds, permanent = false } = req.body;

    if (!noteIds || !Array.isArray(noteIds) || noteIds.length === 0) {
      throw new ApiError('Array of note IDs is required', 400, 'MISSING_NOTE_IDS');
    }

    if (noteIds.length > 50) {
      throw new ApiError('Cannot delete more than 50 notes at once', 400, 'TOO_MANY_NOTES');
    }

    const results = {
      deleted: [],
      failed: [],
    };

    // Process each note
    for (const noteId of noteIds) {
      try {
        if (permanent) {
          // Get note first to check for associated image
          try {
            const note = await notesService.getNoteById(noteId, user.uid);
            
            // Delete associated image if exists
            if (note.imageFilePath) {
              try {
                await storageService.deleteImage(note.imageFilePath);
              } catch (error) {
                console.warn(`Failed to delete image for note ${noteId}:`, error.message);
              }
            }

            await notesService.permanentDeleteNote(noteId, user.uid);
          } catch (error) {
            throw error;
          }
        } else {
          await notesService.deleteNote(noteId, user.uid);
        }

        results.deleted.push(noteId);
      } catch (error) {
        results.failed.push({
          noteId,
          error: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      data: results,
      message: `${results.deleted.length} notes deleted, ${results.failed.length} failed`,
    });
  });

  /**
   * Duplicate a note
   * POST /api/notes/:id/duplicate
   */
  duplicateNote = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;
    const { title } = req.body;

    // Get the original note
    const originalNote = await notesService.getNoteById(id, user.uid);

    // Prepare data for duplicate
    const duplicateData = {
      title: title || `${originalNote.title} (Copy)`,
      extractedText: originalNote.extractedText,
      imageUrl: originalNote.imageUrl,
      imageFileName: originalNote.imageFileName,
      imageFilePath: originalNote.imageFilePath,
      tags: [...(originalNote.tags || [])],
      ocrEngine: originalNote.ocrEngine,
      ocrProcessedAt: originalNote.ocrProcessedAt,
    };

    // Create duplicate
    const duplicate = await notesService.createNote(duplicateData, user.uid);

    res.status(201).json({
      success: true,
      data: duplicate,
      message: 'Note duplicated successfully',
    });
  });
}

// Export controller instance
export const notesController = new NotesController();
export default notesController;
