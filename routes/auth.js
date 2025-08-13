import express from 'express';
import { verifyToken, optionalAuth } from '../middleware/auth.js';
import { authController } from '../controllers/authController.js';

const router = express.Router();

/**
 * @route   POST /api/auth/verify-token
 * @desc    Verify ID token validity (public endpoint for token validation)
 * @access  Public
 */
router.post('/verify-token', authController.verifyToken);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user info from token
 * @access  Private
 */
router.get('/me', verifyToken, authController.getMe);

/**
 * @route   GET /api/auth/profile
 * @desc    Get detailed user profile from Firebase Auth and MongoDB
 * @access  Private
 */
router.get('/profile', verifyToken, authController.getProfile);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile in Firebase and MongoDB
 * @access  Private
 */
router.put('/profile', verifyToken, authController.updateProfile);

/**
 * @route   PUT /api/auth/preferences
 * @desc    Update user preferences (MongoDB only)
 * @access  Private
 */
router.put('/preferences', verifyToken, authController.updatePreferences);

/**
 * @route   GET /api/auth/dashboard
 * @desc    Get user dashboard data
 * @access  Private
 */
router.get('/dashboard', verifyToken, authController.getDashboard);

/**
 * @route   DELETE /api/auth/account
 * @desc    Delete user account from Firebase and MongoDB
 * @access  Private
 */
router.delete('/account', verifyToken, authController.deleteAccount);

/**
 * @route   POST /api/auth/revoke-tokens
 * @desc    Revoke all refresh tokens for current user
 * @access  Private
 */
router.post('/revoke-tokens', verifyToken, authController.revokeTokens);

export default router;
