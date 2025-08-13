import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

// Multer configuration for image uploads
const storage = multer.memoryStorage();

// File filter to only allow images
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp',
    'image/bmp',
    'image/tiff'
  ];
  
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (JPEG, PNG, WebP, BMP, TIFF)'), false);
  }
};

// Configure multer with file size limit and file filter
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1, // Only allow single file upload
  },
});

// Generate unique filename with timestamp and UUID
export const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const uuid = uuidv4().split('-')[0]; // Use first part of UUID for brevity
  const extension = originalName.split('.').pop();
  return `${timestamp}-${uuid}.${extension}`;
};

export default {
  upload,
  generateFileName,
};
