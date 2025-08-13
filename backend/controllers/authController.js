import { getAuth } from '../config/firebase.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * Auth Controller
 */
class AuthController {
  /**
   * Verify token and get user info
   * GET /api/auth/me
   */
  getMe = asyncHandler(async (req, res) => {
    const { user } = req;

    res.status(200).json({
      success: true,
      data: {
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified,
        name: user.name,
        picture: user.picture,
      },
    });
  });

  /**
   * Get user profile from Firebase Auth
   * GET /api/auth/profile
   */
  getProfile = asyncHandler(async (req, res) => {
    const { user } = req;
    
    try {
      const auth = getAuth();
      const userRecord = await auth.getUser(user.uid);

      res.status(200).json({
        success: true,
        data: {
          uid: userRecord.uid,
          email: userRecord.email,
          emailVerified: userRecord.emailVerified,
          displayName: userRecord.displayName,
          photoURL: userRecord.photoURL,
          disabled: userRecord.disabled,
          metadata: {
            creationTime: userRecord.metadata.creationTime,
            lastSignInTime: userRecord.metadata.lastSignInTime,
          },
          providerData: userRecord.providerData.map(provider => ({
            uid: provider.uid,
            email: provider.email,
            displayName: provider.displayName,
            photoURL: provider.photoURL,
            providerId: provider.providerId,
          })),
          customClaims: userRecord.customClaims || {},
        },
      });
    } catch (error) {
      console.error('Get profile error:', error);
      throw new ApiError('Failed to get user profile', 500, 'GET_PROFILE_FAILED');
    }
  });

  /**
   * Update user profile
   * PUT /api/auth/profile
   */
  updateProfile = asyncHandler(async (req, res) => {
    const { user } = req;
    const { displayName, photoURL } = req.body;

    if (!displayName && !photoURL) {
      throw new ApiError('Either displayName or photoURL is required', 400, 'MISSING_UPDATE_DATA');
    }

    try {
      const auth = getAuth();
      const updateData = {};

      if (displayName) {
        updateData.displayName = displayName.trim();
      }

      if (photoURL) {
        // Basic URL validation
        try {
          new URL(photoURL);
          updateData.photoURL = photoURL;
        } catch {
          throw new ApiError('Invalid photo URL format', 400, 'INVALID_PHOTO_URL');
        }
      }

      const userRecord = await auth.updateUser(user.uid, updateData);

      res.status(200).json({
        success: true,
        data: {
          uid: userRecord.uid,
          email: userRecord.email,
          displayName: userRecord.displayName,
          photoURL: userRecord.photoURL,
          emailVerified: userRecord.emailVerified,
        },
        message: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Update profile error:', error);
      
      if (error.code === 'auth/user-not-found') {
        throw new ApiError('User not found', 404, 'USER_NOT_FOUND');
      }
      
      throw new ApiError('Failed to update profile', 500, 'UPDATE_PROFILE_FAILED');
    }
  });

  /**
   * Delete user account
   * DELETE /api/auth/account
   */
  deleteAccount = asyncHandler(async (req, res) => {
    const { user } = req;
    const { confirmDelete } = req.body;

    if (confirmDelete !== 'DELETE_MY_ACCOUNT') {
      throw new ApiError('Account deletion must be confirmed', 400, 'DELETION_NOT_CONFIRMED');
    }

    try {
      const auth = getAuth();
      
      // Delete user from Firebase Auth
      await auth.deleteUser(user.uid);

      res.status(200).json({
        success: true,
        message: 'Account deleted successfully',
      });
    } catch (error) {
      console.error('Delete account error:', error);
      
      if (error.code === 'auth/user-not-found') {
        throw new ApiError('User not found', 404, 'USER_NOT_FOUND');
      }
      
      throw new ApiError('Failed to delete account', 500, 'DELETE_ACCOUNT_FAILED');
    }
  });

  /**
   * Revoke all refresh tokens for a user
   * POST /api/auth/revoke-tokens
   */
  revokeTokens = asyncHandler(async (req, res) => {
    const { user } = req;

    try {
      const auth = getAuth();
      await auth.revokeRefreshTokens(user.uid);

      res.status(200).json({
        success: true,
        message: 'All refresh tokens revoked successfully',
      });
    } catch (error) {
      console.error('Revoke tokens error:', error);
      throw new ApiError('Failed to revoke tokens', 500, 'REVOKE_TOKENS_FAILED');
    }
  });

  /**
   * Set custom user claims
   * POST /api/auth/set-claims
   */
  setClaims = asyncHandler(async (req, res) => {
    const { user } = req;
    const { claims } = req.body;

    if (!claims || typeof claims !== 'object') {
      throw new ApiError('Claims object is required', 400, 'MISSING_CLAIMS');
    }

    try {
      const auth = getAuth();
      await auth.setCustomUserClaims(user.uid, claims);

      res.status(200).json({
        success: true,
        message: 'Custom claims set successfully',
        claims,
      });
    } catch (error) {
      console.error('Set claims error:', error);
      throw new ApiError('Failed to set custom claims', 500, 'SET_CLAIMS_FAILED');
    }
  });

  /**
   * Generate custom token (for server-side authentication)
   * POST /api/auth/custom-token
   */
  generateCustomToken = asyncHandler(async (req, res) => {
    const { uid, additionalClaims } = req.body;

    if (!uid) {
      throw new ApiError('User ID is required', 400, 'MISSING_UID');
    }

    try {
      const auth = getAuth();
      const customToken = await auth.createCustomToken(uid, additionalClaims);

      res.status(200).json({
        success: true,
        data: {
          customToken,
          uid,
        },
      });
    } catch (error) {
      console.error('Generate custom token error:', error);
      
      if (error.code === 'auth/uid-already-exists') {
        throw new ApiError('UID already exists', 400, 'UID_EXISTS');
      }
      
      throw new ApiError('Failed to generate custom token', 500, 'GENERATE_TOKEN_FAILED');
    }
  });

  /**
   * Verify ID token validity
   * POST /api/auth/verify-token
   */
  verifyToken = asyncHandler(async (req, res) => {
    const { idToken } = req.body;

    if (!idToken) {
      throw new ApiError('ID token is required', 400, 'MISSING_ID_TOKEN');
    }

    try {
      const auth = getAuth();
      const decodedToken = await auth.verifyIdToken(idToken);

      res.status(200).json({
        success: true,
        data: {
          valid: true,
          uid: decodedToken.uid,
          email: decodedToken.email,
          emailVerified: decodedToken.email_verified,
          name: decodedToken.name,
          picture: decodedToken.picture,
          exp: decodedToken.exp,
          iat: decodedToken.iat,
          auth_time: decodedToken.auth_time,
        },
      });
    } catch (error) {
      console.error('Verify token error:', error);
      
      res.status(200).json({
        success: true,
        data: {
          valid: false,
          error: error.code || 'INVALID_TOKEN',
        },
      });
    }
  });
}

// Export controller instance
export const authController = new AuthController();
export default authController;
