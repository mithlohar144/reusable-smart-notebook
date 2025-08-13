import { getStorage } from '../config/firebase.js';
import { generateFileName } from '../config/multer.js';
import { ApiError } from '../middleware/errorHandler.js';

/**
 * Storage Service for Firebase Storage operations
 */
class StorageService {
  constructor() {
    this.bucketName = process.env.FIREBASE_STORAGE_BUCKET;
    if (!this.bucketName) {
      console.warn('⚠️ Firebase Storage bucket not configured');
    }
  }

  /**
   * Get Firebase Storage bucket instance
   */
  getBucket() {
    const storage = getStorage();
    return storage.bucket(this.bucketName);
  }

  /**
   * Upload image to Firebase Storage
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} originalName - Original filename
   * @param {string} mimetype - File MIME type
   * @param {string} userId - User ID for folder organization
   * @returns {Promise<{fileName: string, publicUrl: string, downloadUrl: string}>}
   */
  async uploadImage(fileBuffer, originalName, mimetype, userId) {
    try {
      if (!fileBuffer) {
        throw new ApiError('File buffer is required', 400, 'MISSING_FILE_BUFFER');
      }

      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const bucket = this.getBucket();
      const fileName = generateFileName(originalName);
      const filePath = `images/${userId}/${fileName}`;
      
      const file = bucket.file(filePath);

      // Create a write stream to upload the file
      const stream = file.createWriteStream({
        metadata: {
          contentType: mimetype,
          metadata: {
            originalName,
            uploadedAt: new Date().toISOString(),
            uploadedBy: userId,
          },
        },
        resumable: false, // For small files, disable resumable uploads
      });

      return new Promise((resolve, reject) => {
        stream.on('error', (error) => {
          console.error('Upload stream error:', error);
          reject(new ApiError('Failed to upload image', 500, 'UPLOAD_STREAM_ERROR'));
        });

        stream.on('finish', async () => {
          try {
            // Make the file publicly accessible
            await file.makePublic();

            // Generate public URL
            const publicUrl = `https://storage.googleapis.com/${this.bucketName}/${filePath}`;

            // Generate signed download URL (expires in 1 year)
            const [downloadUrl] = await file.getSignedUrl({
              action: 'read',
              expires: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1 year
            });

            resolve({
              fileName,
              filePath,
              publicUrl,
              downloadUrl,
              uploadedAt: new Date().toISOString(),
            });
          } catch (error) {
            console.error('Post-upload error:', error);
            reject(new ApiError('Failed to finalize upload', 500, 'POST_UPLOAD_ERROR'));
          }
        });

        // Write the buffer to the stream
        stream.end(fileBuffer);
      });
    } catch (error) {
      console.error('Upload error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Image upload failed', 500, 'UPLOAD_FAILED');
    }
  }

  /**
   * Delete image from Firebase Storage
   * @param {string} filePath - File path in storage
   * @returns {Promise<boolean>}
   */
  async deleteImage(filePath) {
    try {
      if (!filePath) {
        throw new ApiError('File path is required', 400, 'MISSING_FILE_PATH');
      }

      const bucket = this.getBucket();
      const file = bucket.file(filePath);

      // Check if file exists
      const [exists] = await file.exists();
      if (!exists) {
        console.warn(`File not found: ${filePath}`);
        return false;
      }

      // Delete the file
      await file.delete();
      console.log(`File deleted successfully: ${filePath}`);
      return true;
    } catch (error) {
      console.error('Delete error:', error);
      if (error.isApiError) {
        throw error;
      }
      throw new ApiError('Failed to delete image', 500, 'DELETE_FAILED');
    }
  }

  /**
   * Get image metadata
   * @param {string} filePath - File path in storage
   * @returns {Promise<Object>}
   */
  async getImageMetadata(filePath) {
    try {
      if (!filePath) {
        throw new ApiError('File path is required', 400, 'MISSING_FILE_PATH');
      }

      const bucket = this.getBucket();
      const file = bucket.file(filePath);

      const [metadata] = await file.getMetadata();
      
      return {
        name: metadata.name,
        size: parseInt(metadata.size),
        contentType: metadata.contentType,
        created: metadata.timeCreated,
        updated: metadata.updated,
        generation: metadata.generation,
        metageneration: metadata.metageneration,
        etag: metadata.etag,
        customMetadata: metadata.metadata || {},
      };
    } catch (error) {
      console.error('Metadata error:', error);
      if (error.code === 404) {
        throw new ApiError('Image not found', 404, 'IMAGE_NOT_FOUND');
      }
      throw new ApiError('Failed to get image metadata', 500, 'METADATA_FAILED');
    }
  }

  /**
   * List user images
   * @param {string} userId - User ID
   * @param {number} [limit=50] - Maximum number of files to return
   * @returns {Promise<Array>}
   */
  async listUserImages(userId, limit = 50) {
    try {
      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const bucket = this.getBucket();
      const [files] = await bucket.getFiles({
        prefix: `images/${userId}/`,
        maxResults: limit,
      });

      const imageList = files.map(file => ({
        fileName: file.name.split('/').pop(),
        filePath: file.name,
        publicUrl: `https://storage.googleapis.com/${this.bucketName}/${file.name}`,
      }));

      return imageList;
    } catch (error) {
      console.error('List images error:', error);
      throw new ApiError('Failed to list images', 500, 'LIST_FAILED');
    }
  }

  /**
   * Get storage usage for a user
   * @param {string} userId - User ID
   * @returns {Promise<{fileCount: number, totalSize: number}>}
   */
  async getUserStorageUsage(userId) {
    try {
      if (!userId) {
        throw new ApiError('User ID is required', 400, 'MISSING_USER_ID');
      }

      const bucket = this.getBucket();
      const [files] = await bucket.getFiles({
        prefix: `images/${userId}/`,
      });

      let totalSize = 0;
      const fileCount = files.length;

      // Get size of each file
      for (const file of files) {
        const [metadata] = await file.getMetadata();
        totalSize += parseInt(metadata.size) || 0;
      }

      return {
        fileCount,
        totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
      };
    } catch (error) {
      console.error('Storage usage error:', error);
      throw new ApiError('Failed to get storage usage', 500, 'USAGE_FAILED');
    }
  }
}

// Export singleton instance
export const storageService = new StorageService();
export default storageService;
