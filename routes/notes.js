import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { notesController } from '../controllers/notesController.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

/**
 * @route   GET /api/notes/stats
 * @desc    Get user's note statistics
 * @access  Private
 */
router.get('/stats', notesController.getStats);

/**
 * @route   GET /api/notes/search
 * @desc    Search notes
 * @access  Private
 */
router.get('/search', notesController.searchNotes);

/**
 * @route   GET /api/notes/tags/:tag
 * @desc    Get notes by tag
 * @access  Private
 */
router.get('/tags/:tag', notesController.getNotesByTag);

/**
 * @route   POST /api/notes/bulk-delete
 * @desc    Bulk delete notes
 * @access  Private
 */
router.post('/bulk-delete', notesController.bulkDelete);

/**
 * @route   GET /api/notes
 * @desc    Get all notes for authenticated user
 * @access  Private
 */
router.get('/', notesController.getNotes);

/**
 * @route   POST /api/notes
 * @desc    Create a new note
 * @access  Private
 */
router.post('/', notesController.createNote);

/**
 * @route   GET /api/notes/:id
 * @desc    Get a single note by ID
 * @access  Private
 */
router.get('/:id', notesController.getNoteById);

/**
 * @route   PUT /api/notes/:id
 * @desc    Update a note
 * @access  Private
 */
router.put('/:id', notesController.updateNote);

/**
 * @route   DELETE /api/notes/:id
 * @desc    Delete a note (soft delete by default, permanent with ?permanent=true)
 * @access  Private
 */
router.delete('/:id', notesController.deleteNote);

/**
 * @route   POST /api/notes/:id/duplicate
 * @desc    Duplicate a note
 * @access  Private
 */
router.post('/:id/duplicate', notesController.duplicateNote);

/**
 * @route   POST /api/notes/:id/favorite
 * @desc    Toggle note favorite status
 * @access  Private
 */
router.post('/:id/favorite', notesController.toggleFavorite);

/**
 * @route   POST /api/notes/:id/tags
 * @desc    Add tag to note
 * @access  Private
 */
router.post('/:id/tags', notesController.addTag);

/**
 * @route   DELETE /api/notes/:id/tags/:tag
 * @desc    Remove tag from note
 * @access  Private
 */
router.delete('/:id/tags/:tag', notesController.removeTag);

export default router;
