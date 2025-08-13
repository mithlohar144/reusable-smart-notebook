import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { initializeFirebase } from './config/firebase.js';
import { connectToMongoDB, getConnectionStatus } from './config/mongodb.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import ocrRoutes from './routes/ocr.js';
import notesRoutes from './routes/notes.js';
import authRoutes from './routes/auth.js';
import { getAllSampleData, getSampleUsers, getSampleNotes, MockNotesService } from './services/mockDataService.js';
import mongodbService from './services/mongodbService.js';
import User from './models/User.js';
import Note from './models/Note.js';

// Load environment variables
dotenv.config();

const app = express();

// Initialize Firebase
initializeFirebase();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// CORS configuration
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:8080',
  ],
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  const mongoStatus = getConnectionStatus();
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    firebase: !!process.env.FIREBASE_PROJECT_ID,
    mongodb: {
      connected: mongoStatus.isConnected,
      readyState: mongoStatus.readyState,
      database: mongoStatus.name
    },
    ocrEngines: ['tesseract'],
  });
});

// Root endpoint - API welcome and documentation
app.get('/', (req, res) => {
  const mongoStatus = getConnectionStatus();
  res.status(200).json({
    name: 'Reusable Smart Notebook API',
    version: '1.0.0',
    description: 'Backend API for Reusable Smart Notebook MVP with OCR, Firebase Auth, and MongoDB',
    status: 'running',
    timestamp: new Date().toISOString(),
    documentation: {
      health: '/health - Server health check',
      demo: '/demo - Detailed API overview',
      apiDocs: '/api-docs - Full API documentation'
    },
    quickStart: {
      publicEndpoints: [
        'GET /health',
        'GET /demo',
        'GET /api-docs'
      ],
      protectedEndpoints: [
        'POST /api/ocr - OCR processing (requires auth)',
        'GET /api/notes - Get user notes (requires auth)',
        'GET /api/auth/me - Get user info (requires auth)'
      ]
    },
    authentication: {
      type: 'Firebase ID Token',
      header: 'Authorization: Bearer <firebase-id-token>',
      status: process.env.FIREBASE_PROJECT_ID ? 'configured' : 'demo-mode'
    },
    database: {
      type: 'MongoDB',
      status: mongoStatus.isConnected ? 'connected' : 'disconnected',
      name: mongoStatus.name || 'N/A'
    }
  });
});

// Demo endpoint to show API structure
app.get('/demo', (req, res) => {
  const mongoStatus = getConnectionStatus();
  res.status(200).json({
    message: 'Welcome to Reusable Smart Notebook API',
    version: '1.0.0',
    features: [
      'OCR Processing (Tesseract.js + Google Vision API)',
      'Firebase Authentication',
      'Notes Management with MongoDB',
      'Image Storage with Firebase Storage',
      'Real-time processing',
      'Secure API with rate limiting'
    ],
    endpoints: {
      auth: '/api/auth/*',
      ocr: '/api/ocr/*',
      notes: '/api/notes/*'
    },
    status: {
      firebase: process.env.FIREBASE_PROJECT_ID ? 'configured' : 'demo-mode',
      ocr: 'tesseract-ready',
      database: mongoStatus.isConnected ? 'mongodb-connected' : 'demo-mode'
    }
  });
});

// API Documentation endpoint
app.get('/api-docs', (req, res) => {
  res.status(200).json({
    title: 'Reusable Smart Notebook API Documentation',
    version: '1.0.0',
    baseUrl: `${req.protocol}://${req.get('host')}`,
    authentication: {
      type: 'Firebase ID Token',
      description: 'Include Firebase ID token in Authorization header',
      format: 'Bearer <firebase-id-token>',
      obtainToken: 'Sign in through Firebase Auth in your mobile app'
    },
    endpoints: {
      public: {
        'GET /': 'API welcome and overview',
        'GET /health': 'Server health status',
        'GET /demo': 'API features overview',
        'GET /api-docs': 'This documentation'
      },
      authentication: {
        'GET /api/auth/me': 'Get current user info',
        'GET /api/auth/profile': 'Get detailed user profile',
        'PUT /api/auth/profile': 'Update user profile',
        'POST /api/auth/verify-token': 'Verify token validity'
      },
      ocr: {
        'POST /api/ocr': 'Process OCR on uploaded image',
        'GET /api/ocr/status': 'Get OCR engine status',
        'POST /api/ocr/reprocess': 'Reprocess existing image'
      },
      notes: {
        'GET /api/notes': 'Get user notes (paginated)',
        'POST /api/notes': 'Create new note',
        'GET /api/notes/:id': 'Get specific note',
        'PUT /api/notes/:id': 'Update note',
        'DELETE /api/notes/:id': 'Delete note',
        'GET /api/notes/search': 'Search notes',
        'GET /api/notes/stats': 'Get note statistics',
        'POST /api/notes/bulk-delete': 'Bulk delete notes'
      }
    },
    examples: {
      ocrUpload: {
        method: 'POST',
        url: '/api/ocr',
        headers: {
          'Authorization': 'Bearer <firebase-id-token>',
          'Content-Type': 'multipart/form-data'
        },
        body: {
          image: '<file>',
          saveAsNote: 'true',
          title: 'My OCR Note',
          tags: 'work,important'
        }
      },
      createNote: {
        method: 'POST',
        url: '/api/notes',
        headers: {
          'Authorization': 'Bearer <firebase-id-token>',
          'Content-Type': 'application/json'
        },
        body: {
          title: 'Meeting Notes',
          extractedText: 'Important meeting discussion...',
          tags: ['meetings', 'work']
        }
      }
    },
    status: {
      server: 'running',
      firebase: process.env.FIREBASE_PROJECT_ID ? 'configured' : 'demo-mode',
      ocr: 'tesseract-ready',
      environment: process.env.NODE_ENV || 'development'
    }
  });
});

// Sample Data Endpoints (Demo Mode)
const mockNotesService = new MockNotesService();

// Get all sample data overview
app.get('/sample-data', (req, res) => {
  const data = getAllSampleData();
  res.status(200).json({
    success: true,
    message: 'Sample data for Reusable Smart Notebook API Demo',
    data,
    endpoints: {
      allData: '/sample-data',
      users: '/sample-data/users', 
      notes: '/sample-data/notes',
      userNotes: '/sample-data/users/:userId/notes'
    }
  });
});

// Get sample users
app.get('/sample-data/users', (req, res) => {
  const users = getSampleUsers();
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// Get sample notes
app.get('/sample-data/notes', (req, res) => {
  const notes = getSampleNotes();
  res.status(200).json({
    success: true,
    count: notes.length,
    data: notes
  });
});

// Get notes for a specific demo user
app.get('/sample-data/users/:userId/notes', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, search, tags } = req.query;
    
    const parsedTags = tags ? tags.split(',').map(tag => tag.trim()) : null;
    
    const result = await mockNotesService.getUserNotes(userId, {
      page: parseInt(page),
      limit: parseInt(limit), 
      search,
      tags: parsedTags
    });
    
    res.status(200).json({
      success: true,
      userId,
      ...result
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Get specific note details
app.get('/sample-data/notes/:noteId', async (req, res) => {
  try {
    const { noteId } = req.params;
    const notes = getSampleNotes();
    const note = notes.find(n => n.id === noteId);
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get user statistics
app.get('/sample-data/users/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await mockNotesService.getUserNoteStats(userId);
    
    res.status(200).json({
      success: true,
      userId,
      data: stats
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// MongoDB Data Endpoints
// Get all MongoDB users
app.get('/db-data', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();
    if (!mongoStatus.isConnected) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected',
        message: 'Run "npm run seed:db" to populate database'
      });
    }

    const userCount = await User.countDocuments();
    const noteCount = await Note.countDocuments();
    
    res.status(200).json({
      success: true,
      message: 'MongoDB data overview',
      database: {
        name: mongoStatus.name,
        connected: mongoStatus.isConnected
      },
      statistics: {
        users: userCount,
        notes: noteCount
      },
      endpoints: {
        allUsers: '/db-data/users',
        allNotes: '/db-data/notes',
        userNotes: '/db-data/users/:firebaseUid/notes',
        userStats: '/db-data/users/:firebaseUid/stats'
      },
      actions: {
        seed: 'npm run seed:db - Populate with sample data',
        test: 'npm run test:db - Test database connection'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all users from MongoDB
app.get('/db-data/users', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();
    if (!mongoStatus.isConnected) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected'
      });
    }

    const users = await User.find({}).select('-__v').sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all notes from MongoDB
app.get('/db-data/notes', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();
    if (!mongoStatus.isConnected) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected'
      });
    }

    const { limit = 20, category, priority, search } = req.query;
    let query = Note.find({ status: { $ne: 'deleted' } });

    // Apply filters
    if (category) {
      query = query.where('category').equals(category);
    }
    if (priority) {
      query = query.where('priority').equals(priority);
    }
    if (search) {
      query = query.find({
        $or: [
          { title: new RegExp(search, 'i') },
          { extractedText: new RegExp(search, 'i') },
          { tags: new RegExp(search, 'i') }
        ]
      });
    }

    const notes = await query
      .select('-__v')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: notes.length,
      filters: { category, priority, search, limit },
      data: notes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get notes for a specific user from MongoDB
app.get('/db-data/users/:firebaseUid/notes', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();
    if (!mongoStatus.isConnected) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected'
      });
    }

    const { firebaseUid } = req.params;
    const { page = 1, limit = 10, search, tags, category, favorites } = req.query;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      tags: tags ? tags.split(',').map(t => t.trim()) : null,
      category,
      favorites: favorites === 'true'
    };

    const result = await mongodbService.getUserNotes(firebaseUid, options);
    
    res.status(200).json({
      success: true,
      firebaseUid,
      filters: options,
      ...result
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Get user statistics from MongoDB
app.get('/db-data/users/:firebaseUid/stats', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();
    if (!mongoStatus.isConnected) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected'
      });
    }

    const { firebaseUid } = req.params;
    const stats = await mongodbService.getUserStats(firebaseUid);
    
    res.status(200).json({
      success: true,
      firebaseUid,
      data: stats
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Get dashboard data for a user
app.get('/db-data/users/:firebaseUid/dashboard', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();
    if (!mongoStatus.isConnected) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected'
      });
    }

    const { firebaseUid } = req.params;
    const dashboardData = await mongodbService.getDashboardData(firebaseUid);
    
    res.status(200).json({
      success: true,
      firebaseUid,
      data: dashboardData
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/notes', notesRoutes);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
