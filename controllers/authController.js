import { getAuth } from '../config/firebase.js';
import mongodbService from '../services/mongodbService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * Auth Controller - Fixed with MongoDB User Management
 */
class AuthController {
  /**
   * Ensure user exists in MongoDB and sync with Firebase
   */
  async ensureUser(firebaseUid, userInfo) {
    try {
      let user = await mongodbService.findUserByFirebaseUid(firebaseUid);
      
      if (!user) {
        // Create user if doesn't exist in MongoDB
        user = await mongodbService.createUser({
          firebaseUid,
          email: userInfo.email,
          displayName: userInfo.name || userInfo.displayName || userInfo.email,
          photoURL: userInfo.picture || userInfo.photoURL,
          emailVerified: userInfo.emailVerified || userInfo.email_verified || false
        });
        console.log(`✅ Created new user in MongoDB: ${user.email}`);
      } else {
        // Update last active time
        await user.updateLastActive();
      }
      
      return user;
    } catch (error) {
      console.error('Error ensuring user:', error);
      if (error.message.includes('already exists')) {
        // If duplicate key error, try to find existing user
        return await mongodbService.findUserByFirebaseUid(firebaseUid);
      }
      throw new ApiError('Failed to process user', 500, 'USER_PROCESSING_FAILED');
    }
  }

  /**
   * Verify token and get user info
   * GET /api/auth/me
   */
  getMe = asyncHandler(async (req, res) => {
    const { user } = req;

    // Ensure user exists in MongoDB
    const mongoUser = await this.ensureUser(user.uid, user);

    res.status(200).json({
      success: true,
      data: {
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified,
        name: user.name || mongoUser.displayName,
        picture: user.picture || mongoUser.photoURL,
        mongoUser: {
          id: mongoUser._id,
          displayName: mongoUser.displayName,
          preferences: mongoUser.preferences,
          subscription: mongoUser.subscription,
          usage: mongoUser.usage,
          createdAt: mongoUser.createdAt,
          lastLoginAt: mongoUser.lastLoginAt
        }
      },
    });
  });

  /**
   * Get user profile from Firebase Auth and MongoDB
   * GET /api/auth/profile
   */
  getProfile = asyncHandler(async (req, res) => {
    const { user } = req;
    
    try {
      // Get Firebase user data
      const auth = getAuth();
      let firebaseUser = null;
      
      try {
        firebaseUser = await auth.getUser(user.uid);
      } catch (error) {
        console.warn('Firebase user not found, using token data:', error.message);
      }

      // Ensure user exists in MongoDB
      const mongoUser = await this.ensureUser(user.uid, user);

      const profileData = {
        uid: user.uid,
        email: user.email || mongoUser.email,
        emailVerified: user.emailVerified || mongoUser.emailVerified,
        displayName: mongoUser.displayName,
        photoURL: mongoUser.photoURL,
        disabled: firebaseUser?.disabled || false,
        metadata: firebaseUser ? {
          creationTime: firebaseUser.metadata.creationTime,
          lastSignInTime: firebaseUser.metadata.lastSignInTime,
        } : {
          creationTime: mongoUser.createdAt,
          lastSignInTime: mongoUser.lastLoginAt,
        },
        providerData: firebaseUser?.providerData?.map(provider => ({
          uid: provider.uid,
          email: provider.email,
          displayName: provider.displayName,
          photoURL: provider.photoURL,
          providerId: provider.providerId,
        })) || [],
        customClaims: firebaseUser?.customClaims || {},
        mongoProfile: {
          preferences: mongoUser.preferences,
          subscription: mongoUser.subscription,
          usage: mongoUser.usage,
          stats: mongoUser.stats
        }
      };

      res.status(200).json({
        success: true,
        data: profileData,
      });
    } catch (error) {
      console.error('Get profile error:', error);
      throw new ApiError('Failed to get user profile', 500, 'GET_PROFILE_FAILED');
    }
  });

  /**
   * Update user profile in both Firebase and MongoDB
   * PUT /api/auth/profile
   */
  updateProfile = asyncHandler(async (req, res) => {
    const { user } = req;
    const updateData = req.body;

    // Validate that at least one field is being updated
    if (!updateData.displayName && !updateData.photoURL && !updateData.preferences) {
      throw new ApiError('At least one field (displayName, photoURL, or preferences) is required', 400, 'MISSING_UPDATE_DATA');
    }

    try {
      // Ensure user exists in MongoDB
      const mongoUser = await this.ensureUser(user.uid, user);

      let firebaseUpdateData = {};
      let mongoUpdateData = {};

      // Prepare Firebase update data
      if (updateData.displayName) {
        firebaseUpdateData.displayName = updateData.displayName.trim();
        mongoUpdateData.displayName = updateData.displayName.trim();
      }

      if (updateData.photoURL) {
        // Basic URL validation
        try {
          new URL(updateData.photoURL);
          firebaseUpdateData.photoURL = updateData.photoURL;
          mongoUpdateData.photoURL = updateData.photoURL;
        } catch {
          throw new ApiError('Invalid photo URL format', 400, 'INVALID_PHOTO_URL');
        }
      }

      // Handle preferences update (MongoDB only)
      if (updateData.preferences) {
        mongoUpdateData.preferences = {
          ...mongoUser.preferences,
          ...updateData.preferences
        };
      }

      // Update Firebase Auth if there are Firebase-specific updates
      let updatedFirebaseUser = null;
      if (Object.keys(firebaseUpdateData).length > 0) {
        try {
          const auth = getAuth();
          updatedFirebaseUser = await auth.updateUser(user.uid, firebaseUpdateData);
        } catch (error) {
          console.warn('Firebase update failed, continuing with MongoDB update:', error.message);
        }
      }

      // Update MongoDB
      const updatedMongoUser = await mongodbService.updateUser(user.uid, mongoUpdateData);

      const responseData = {
        uid: user.uid,
        email: user.email,
        displayName: updatedMongoUser.displayName,
        photoURL: updatedMongoUser.photoURL,
        emailVerified: user.emailVerified,
        preferences: updatedMongoUser.preferences,
        updatedAt: updatedMongoUser.updatedAt
      };

      res.status(200).json({
        success: true,
        data: responseData,
        message: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Update profile error:', error);
      
      if (error.code === 'auth/user-not-found') {
        // If Firebase user not found, still allow MongoDB update
        console.warn('Firebase user not found, but MongoDB update succeeded');
      } else if (error.isApiError) {
        throw error;
      } else {
        throw new ApiError('Failed to update profile', 500, 'UPDATE_PROFILE_FAILED');
      }
    }
  });

  /**
   * Update user preferences (MongoDB only)
   * PUT /api/auth/preferences
   */
  updatePreferences = asyncHandler(async (req, res) => {
    const { user } = req;
    const { preferences } = req.body;

    if (!preferences || typeof preferences !== 'object') {
      throw new ApiError('Preferences object is required', 400, 'MISSING_PREFERENCES');
    }

    try {
      // Ensure user exists in MongoDB
      const mongoUser = await this.ensureUser(user.uid, user);

      // Merge with existing preferences
      const updatedPreferences = {
        ...mongoUser.preferences,
        ...preferences
      };

      // Update MongoDB user
      const updatedUser = await mongodbService.updateUser(user.uid, {
        preferences: updatedPreferences
      });

      res.status(200).json({
        success: true,
        data: {
          preferences: updatedUser.preferences
        },
        message: 'Preferences updated successfully',
      });
    } catch (error) {
      console.error('Update preferences error:', error);
      throw new ApiError('Failed to update preferences', 500, 'UPDATE_PREFERENCES_FAILED');
    }
  });

  /**
   * Delete user account from both Firebase and MongoDB
   * DELETE /api/auth/account
   */
  deleteAccount = asyncHandler(async (req, res) => {
    const { user } = req;
    const { confirmDelete } = req.body;

    if (confirmDelete !== 'DELETE_MY_ACCOUNT') {
      throw new ApiError('Account deletion must be confirmed', 400, 'DELETION_NOT_CONFIRMED');
    }

    try {
      // First, delete from MongoDB (this will also handle related data)
      const mongoUser = await mongodbService.findUserByFirebaseUid(user.uid);
      
      if (mongoUser) {
        // TODO: Add cleanup for user's notes and other related data
        await mongodbService.deleteUser(user.uid);
        console.log(`✅ Deleted MongoDB user: ${mongoUser.email}`);
      }

      // Then delete from Firebase Auth
      try {
        const auth = getAuth();
        await auth.deleteUser(user.uid);
        console.log(`✅ Deleted Firebase user: ${user.uid}`);
      } catch (error) {
        console.warn('Firebase user deletion failed:', error.message);
        // Continue even if Firebase deletion fails
      }

      res.status(200).json({
        success: true,
        message: 'Account deleted successfully',
      });
    } catch (error) {
      console.error('Delete account error:', error);
      
      if (error.code === 'auth/user-not-found') {
        // If Firebase user not found, that's okay
        res.status(200).json({
          success: true,
          message: 'Account deleted successfully',
        });
      } else {
        throw new ApiError('Failed to delete account', 500, 'DELETE_ACCOUNT_FAILED');
      }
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
   * Get user dashboard data
   * GET /api/auth/dashboard
   */
  getDashboard = asyncHandler(async (req, res) => {
    const { user } = req;

    try {
      // Ensure user exists in MongoDB
      await this.ensureUser(user.uid, user);

      // Get dashboard data
      const dashboardData = await mongodbService.getDashboardData(user.uid);

      res.status(200).json({
        success: true,
        data: dashboardData,
      });
    } catch (error) {
      console.error('Get dashboard error:', error);
      throw new ApiError('Failed to get dashboard data', 500, 'GET_DASHBOARD_FAILED');
    }
  });

  /**
   * Verify ID token validity (public endpoint)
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
