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
 * @route   POST /api/auth/custom-token
 * @desc    Generate custom token (admin only - should be protected in production)
 * @access  Public (should be restricted to admin)
 */
router.post('/custom-token', authController.generateCustomToken);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user info from token
 * @access  Private
 */
router.get('/me', verifyToken, authController.getMe);

/**
 * @route   GET /api/auth/profile
 * @desc    Get detailed user profile from Firebase Auth
 * @access  Private
 */
router.get('/profile', verifyToken, authController.getProfile);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', verifyToken, authController.updateProfile);

/**
 * @route   DELETE /api/auth/account
 * @desc    Delete user account
 * @access  Private
 */
router.delete('/account', verifyToken, authController.deleteAccount);

/**
 * @route   POST /api/auth/revoke-tokens
 * @desc    Revoke all refresh tokens for current user
 * @access  Private
 */
router.post('/revoke-tokens', verifyToken, authController.revokeTokens);

/**
 * @route   POST /api/auth/set-claims
 * @desc    Set custom user claims
 * @access  Private
 */
router.post('/set-claims', verifyToken, authController.setClaims);

export default router;
