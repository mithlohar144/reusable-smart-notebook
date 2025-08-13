import { getFirestore } from '../config/firebase.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * Notes Service for Firestore operations
 */
class NotesService {
  constructor() {
    this.collectionName = 'notes';
  }

  /**
   * Get Firestore collection reference
   */
  getCollection() {
    const db = getFirestore();
    return db.collection(this.collectionName);
  }

  /**
   * Create a new note
   * @param {Object} noteData - Note data
   * @param {string} userId - User ID
   * @returns {Promise<Object>} - Created note with ID
   */
  async createNote(noteData, userId) {
    try {
      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const collection = this.getCollection();
      const timestamp = new Date();

      const note = {
        ...noteData,
        userId,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false,
      };

      // Validate required fields
      if (!note.title && !note.extractedText) {
        throw new ApiError('Either title or extracted text is required', 400, 'MISSING_CONTENT');
      }

      // Add the note to Firestore
      const docRef = await collection.add(note);
      
      // Return the created note with its ID
      return {
        id: docRef.id,
        ...note,
        createdAt: timestamp.toISOString(),
        updatedAt: timestamp.toISOString(),
      };
    } catch (error) {
      console.error('Create note error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to create note', 500, 'CREATE_NOTE_FAILED');
    }
  }

  /**
   * Get all notes for a user with pagination and filtering
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} - Notes with pagination info
   */
  async getUserNotes(userId, options = {}) {
    try {
      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const {
        page = 1,
        limit = 10,
        sortBy = 'updatedAt',
        sortOrder = 'desc',
        tags = null,
        search = null,
      } = options;

      const collection = this.getCollection();
      let query = collection
        .where('userId', '==', userId)
        .where('isDeleted', '==', false);

      // Add tag filtering if provided
      if (tags && tags.length > 0) {
        query = query.where('tags', 'array-contains-any', tags);
      }

      // Add sorting
      query = query.orderBy(sortBy, sortOrder);

      // Calculate pagination
      const offset = (page - 1) * limit;
      query = query.limit(limit).offset(offset);

      const snapshot = await query.get();
      let notes = [];

      snapshot.forEach(doc => {
        const data = doc.data();
        notes.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate()?.toISOString() || data.updatedAt,
        });
      });

      // Apply text search filter if provided (client-side filtering)
      if (search) {
        const searchTerm = search.toLowerCase();
        notes = notes.filter(note => 
          note.title?.toLowerCase().includes(searchTerm) ||
          note.extractedText?.toLowerCase().includes(searchTerm) ||
          note.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
        );
      }

      // Get total count for pagination (separate query)
      const countQuery = collection
        .where('userId', '==', userId)
        .where('isDeleted', '==', false);
      
      const countSnapshot = await countQuery.get();
      const totalCount = countSnapshot.size;

      return {
        notes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          pages: Math.ceil(totalCount / limit),
          hasNext: page * limit < totalCount,
          hasPrev: page > 1,
        },
      };
    } catch (error) {
      console.error('Get user notes error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to get notes', 500, 'GET_NOTES_FAILED');
    }
  }

  /**
   * Get a single note by ID
   * @param {string} noteId - Note ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} - Note data
   */
  async getNoteById(noteId, userId) {
    try {
      if (!noteId) {
        throw new ApiError('Note ID is required', 400, 'MISSING_NOTE_ID');
      }

      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const collection = this.getCollection();
      const doc = await collection.doc(noteId).get();

      if (!doc.exists) {
        throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
      }

      const data = doc.data();

      // Check if user owns this note
      if (data.userId !== userId) {
        throw new ApiError('Access denied', 403, 'ACCESS_DENIED');
      }

      // Check if note is deleted
      if (data.isDeleted) {
        throw new ApiError('Note not found', 404, 'NOTE_NOT_FOUND');
      }

      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate()?.toISOString() || data.createdAt,
        updatedAt: data.updatedAt?.toDate()?.toISOString() || data.updatedAt,
      };
    } catch (error) {
      console.error('Get note error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to get note', 500, 'GET_NOTE_FAILED');
    }
  }

  /**
   * Update a note
   * @param {string} noteId - Note ID
   * @param {Object} updateData - Data to update
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} - Updated note
   */
  async updateNote(noteId, updateData, userId) {
    try {
      if (!noteId) {
        throw new ApiError('Note ID is required', 400, 'MISSING_NOTE_ID');
      }

      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      // First, get the existing note to verify ownership
      const existingNote = await this.getNoteById(noteId, userId);

      // Prepare update data
      const timestamp = new Date();
      const updates = {
        ...updateData,
        updatedAt: timestamp,
      };

      // Remove fields that shouldn't be updated
      delete updates.id;
      delete updates.userId;
      delete updates.createdAt;
      delete updates.isDeleted;

      // Update the note
      const collection = this.getCollection();
      await collection.doc(noteId).update(updates);

      // Return updated note
      return {
        ...existingNote,
        ...updates,
        updatedAt: timestamp.toISOString(),
      };
    } catch (error) {
      console.error('Update note error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to update note', 500, 'UPDATE_NOTE_FAILED');
    }
  }

  /**
   * Delete a note (soft delete)
   * @param {string} noteId - Note ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<boolean>} - Success status
   */
  async deleteNote(noteId, userId) {
    try {
      if (!noteId) {
        throw new ApiError('Note ID is required', 400, 'MISSING_NOTE_ID');
      }

      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      // Verify note exists and user owns it
      await this.getNoteById(noteId, userId);

      // Soft delete the note
      const collection = this.getCollection();
      await collection.doc(noteId).update({
        isDeleted: true,
        deletedAt: new Date(),
      });

      return true;
    } catch (error) {
      console.error('Delete note error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to delete note', 500, 'DELETE_NOTE_FAILED');
    }
  }

  /**
   * Permanently delete a note
   * @param {string} noteId - Note ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<boolean>} - Success status
   */
  async permanentDeleteNote(noteId, userId) {
    try {
      if (!noteId) {
        throw new ApiError('Note ID is required', 400, 'MISSING_NOTE_ID');
      }

      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      // Get note to verify ownership (this will also check if it exists)
      const note = await this.getNoteById(noteId, userId);

      // Delete the note document
      const collection = this.getCollection();
      await collection.doc(noteId).delete();

      return true;
    } catch (error) {
      console.error('Permanent delete note error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to permanently delete note', 500, 'PERMANENT_DELETE_FAILED');
    }
  }

  /**
   * Get user's note statistics
   * @param {string} userId - User ID
   * @returns {Promise<Object>} - Statistics
   */
  async getUserNoteStats(userId) {
    try {
      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const collection = this.getCollection();
      
      // Get all user's notes
      const allNotesQuery = collection.where('userId', '==', userId);
      const allNotesSnapshot = await allNotesQuery.get();

      let totalNotes = 0;
      let deletedNotes = 0;
      let notesWithImages = 0;
      const tagCounts = {};

      allNotesSnapshot.forEach(doc => {
        const data = doc.data();
        totalNotes++;

        if (data.isDeleted) {
          deletedNotes++;
        }

        if (data.imageUrl) {
          notesWithImages++;
        }

        // Count tags
        if (data.tags && Array.isArray(data.tags)) {
          data.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        }
      });

      return {
        totalNotes,
        activeNotes: totalNotes - deletedNotes,
        deletedNotes,
        notesWithImages,
        tagStats: {
          uniqueTags: Object.keys(tagCounts).length,
          tagCounts,
        },
      };
    } catch (error) {
      console.error('Get note stats error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to get note statistics', 500, 'GET_STATS_FAILED');
    }
  }
}

// Export singleton instance
export const notesService = new NotesService();
export default notesService;
