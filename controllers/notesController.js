import mongodbService from '../services/mongodbService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * Notes Controller - Fixed to use MongoDB Service
 */
class NotesController {
  /**
   * Ensure user exists in MongoDB
   */
  async ensureUser(firebaseUid, userInfo) {
    try {
      let user = await mongodbService.findUserByFirebaseUid(firebaseUid);
      if (!user) {
        // Create user if doesn't exist
        user = await mongodbService.createUser({
          firebaseUid,
          email: userInfo.email,
          displayName: userInfo.name || userInfo.email,
          photoURL: userInfo.picture,
          emailVerified: userInfo.emailVerified || false
        });
        console.log(`✅ Created new user: ${user.email}`);
      } else {
        // Update last active time
        await user.updateLastActive();
      }
      return user;
    } catch (error) {
      console.error('Error ensuring user:', error);
      throw new ApiError('Failed to process user', 500, 'USER_PROCESSING_FAILED');
    }
  }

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
      category,
      favorites
    } = req.query;

    // Ensure user exists in MongoDB
    await this.ensureUser(user.uid, user);

    // Parse tags if provided
    const parsedTags = tags ? tags.split(',').map(tag => tag.trim()).filter(Boolean) : null;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      tags: parsedTags,
      search,
      category,
      favorites: favorites === 'true'
    };

    const result = await mongodbService.getUserNotes(user.uid, options);

    res.status(200).json({
      success: true,
      data: result.notes,
      pagination: result.pagination,
      filters: {
        tags: parsedTags,
        search,
        category,
        favorites,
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

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const note = await mongodbService.findNoteById(id, user.uid);

    if (!note) {
      throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
    }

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

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    // Process tags if provided
    if (noteData.tags && typeof noteData.tags === 'string') {
      noteData.tags = noteData.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    }

    // Add Firebase UID to note data
    const noteWithUid = {
      ...noteData,
      firebaseUid: user.uid
    };

    const note = await mongodbService.createNote(noteWithUid);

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

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    // Process tags if provided
    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    }

    // Remove fields that shouldn't be updated
    delete updateData.userId;
    delete updateData.firebaseUid;
    delete updateData.createdAt;
    delete updateData._id;

    const note = await mongodbService.updateNote(id, user.uid, updateData);

    if (!note) {
      throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: note,
      message: 'Note updated successfully',
    });
  });

  /**
   * Delete a note (soft delete or permanent)
   * DELETE /api/notes/:id
   */
  deleteNote = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;
    const { permanent = 'false' } = req.query;

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const isPermanent = permanent === 'true';
    const result = await mongodbService.deleteNote(id, user.uid, isPermanent);

    if (!result) {
      throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      message: isPermanent ? 'Note permanently deleted' : 'Note deleted successfully',
    });
  });

  /**
   * Get user's note statistics
   * GET /api/notes/stats
   */
  getStats = asyncHandler(async (req, res) => {
    const { user } = req;

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const stats = await mongodbService.getUserStats(user.uid);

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
    } = req.query;

    if (!query) {
      throw new ApiError('Search query is required', 400, 'MISSING_QUERY');
    }

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      search: query,
    };

    const result = await mongodbService.getUserNotes(user.uid, options);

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
    } = req.query;

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      tags: [tag],
    };

    const result = await mongodbService.getUserNotes(user.uid, options);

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

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const result = await mongodbService.bulkDeleteNotes(noteIds, user.uid, permanent);

    res.status(200).json({
      success: true,
      data: {
        deleted: result.deletedCount || result.modifiedCount,
        requested: noteIds.length
      },
      message: `${result.deletedCount || result.modifiedCount} notes ${permanent ? 'permanently deleted' : 'deleted'}`,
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

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    // Get the original note
    const originalNote = await mongodbService.findNoteById(id, user.uid);

    if (!originalNote) {
      throw new ApiError('Original note not found', 404, 'NOTE_NOT_FOUND');
    }

    // Prepare data for duplicate
    const duplicateData = {
      title: title || `${originalNote.title} (Copy)`,
      extractedText: originalNote.extractedText,
      tags: [...(originalNote.tags || [])],
      category: originalNote.category,
      priority: originalNote.priority,
      firebaseUid: user.uid
    };

    // Create duplicate
    const duplicate = await mongodbService.createNote(duplicateData);

    res.status(201).json({
      success: true,
      data: duplicate,
      message: 'Note duplicated successfully',
    });
  });

  /**
   * Toggle note favorite status
   * POST /api/notes/:id/favorite
   */
  toggleFavorite = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const note = await mongodbService.toggleNoteFavorite(id, user.uid);

    if (!note) {
      throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: note,
      message: `Note ${note.favorites.isFavorite ? 'added to' : 'removed from'} favorites`,
    });
  });

  /**
   * Add tag to note
   * POST /api/notes/:id/tags
   */
  addTag = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id } = req.params;
    const { tag } = req.body;

    if (!tag) {
      throw new ApiError('Tag is required', 400, 'MISSING_TAG');
    }

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const note = await mongodbService.addTagToNote(id, user.uid, tag);

    if (!note) {
      throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: note,
      message: 'Tag added successfully',
    });
  });

  /**
   * Remove tag from note
   * DELETE /api/notes/:id/tags/:tag
   */
  removeTag = asyncHandler(async (req, res) => {
    const { user } = req;
    const { id, tag } = req.params;

    // Ensure user exists
    await this.ensureUser(user.uid, user);

    const note = await mongodbService.removeTagFromNote(id, user.uid, tag);

    if (!note) {
      throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: note,
      message: 'Tag removed successfully',
    });
  });
}

// Export controller instance
export const notesController = new NotesController();
export default notesController;
