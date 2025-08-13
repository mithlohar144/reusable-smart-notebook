# 🏗️ Complete Project Structure

## 📁 Root Directory
```
D:\resuabele\
│
├── 📄 Configuration Files
│   ├── .env                    # Environment variables (MongoDB, Firebase, etc.)
│   ├── .env.example           # Template for environment variables
│   ├── .gitignore             # Git ignore rules
│   ├── package.json           # Project dependencies and scripts
│   ├── package-lock.json      # Exact dependency versions
│   └── vercel.json            # Vercel deployment configuration
│
├── 📄 Entry Points
│   ├── server.js              # Main server startup file
│   └── app.js                 # Express application configuration
│
├── 📄 Documentation
│   ├── README.md              # Main project documentation
│   ├── README-MongoDB.md      # MongoDB integration guide
│   ├── SAMPLE-DATA-GUIDE.md   # Sample data access guide
│   ├── PROJECT-STRUCTURE.md   # This file
│   ├── SETUP.md               # Setup instructions
│   └── test-api.ps1           # PowerShell API testing script
│
└── 📁 Source Code Directories
    ├── config/                # Configuration modules
    ├── controllers/           # Route controllers
    ├── middleware/            # Express middleware
    ├── models/               # Database models (MongoDB/Mongoose)
    ├── routes/               # API route definitions
    ├── services/             # Business logic services
    ├── scripts/              # Utility scripts
    ├── docs/                 # API documentation
    └── node_modules/         # NPM dependencies (auto-generated)
```

## 📁 Detailed Directory Structure

### 🔧 `/config/` - Configuration Modules
```
config/
├── firebase.js         # Firebase Admin SDK configuration
├── mongodb.js          # MongoDB/Mongoose connection setup
└── multer.js           # File upload configuration
```

**Purpose**: Centralized configuration for external services and middleware.

### 🎮 `/controllers/` - Route Controllers
```
controllers/
├── authController.js   # Firebase authentication handlers
├── notesController.js  # Notes CRUD operations
└── ocrController.js    # OCR processing logic
```

**Purpose**: Business logic for handling HTTP requests and responses.

### 🛡️ `/middleware/` - Express Middleware
```
middleware/
├── auth.js            # Firebase token verification
└── errorHandler.js    # Global error handling and 404 responses
```

**Purpose**: Request processing, authentication, and error handling.

### 🗄️ `/models/` - Database Models
```
models/
├── User.js           # User schema and methods (Mongoose)
└── Note.js           # Note schema and methods (Mongoose)
```

**Purpose**: MongoDB data models with validation and business methods.

### 🛤️ `/routes/` - API Route Definitions
```
routes/
├── auth.js           # Authentication routes (/api/auth/*)
├── notes.js          # Notes routes (/api/notes/*)
└── ocr.js            # OCR routes (/api/ocr/*)
```

**Purpose**: API endpoint definitions and route organization.

### ⚙️ `/services/` - Business Logic Services
```
services/
├── mongodbService.js    # MongoDB operations service
└── mockDataService.js   # Sample/demo data service
```

**Purpose**: Reusable business logic and data access layers.

### 🔨 `/scripts/` - Utility Scripts
```
scripts/
├── test-db.js          # Database connection testing
└── seed-db.js          # Sample data population
```

**Purpose**: Development and maintenance scripts.

### 📚 `/docs/` - API Documentation
```
docs/
└── API_EXAMPLES.md     # API usage examples and documentation
```

**Purpose**: Developer documentation and API guides.

## 📦 Dependencies Overview

### 🚀 **Core Framework**
- **express** - Web application framework
- **cors** - Cross-origin resource sharing
- **helmet** - Security headers
- **compression** - Response compression
- **morgan** - HTTP request logging

### 🗄️ **Database & ODM**
- **mongodb** - MongoDB driver
- **mongoose** - MongoDB object modeling
- **@google-cloud/firestore** - Firebase Firestore (legacy)

### 🔐 **Authentication**
- **firebase-admin** - Firebase Admin SDK
- **express-rate-limit** - Rate limiting middleware

### 🖼️ **File Processing**
- **multer** - File upload handling
- **tesseract.js** - OCR text extraction
- **@google-cloud/vision** - Google Vision API

### 🛠️ **Utilities**
- **dotenv** - Environment variable management
- **uuid** - UUID generation
- **node-fetch** - HTTP requests
- **nodemon** - Development auto-restart

## 🌐 API Structure

### 📊 **Public Endpoints**
```
GET  /                    # API welcome and overview
GET  /health             # Server health check
GET  /demo               # API features overview
GET  /api-docs           # Full API documentation
GET  /sample-data        # Demo data overview
GET  /db-data            # MongoDB data overview
```

### 🔐 **Authentication Endpoints** (`/api/auth/`)
```
GET  /api/auth/me        # Current user info
GET  /api/auth/profile   # Detailed user profile
PUT  /api/auth/profile   # Update user profile
POST /api/auth/verify-token  # Verify token validity
```

### 📝 **Notes Endpoints** (`/api/notes/`)
```
GET    /api/notes           # Get user notes (paginated)
POST   /api/notes           # Create new note
GET    /api/notes/:id       # Get specific note
PUT    /api/notes/:id       # Update note
DELETE /api/notes/:id       # Delete note
GET    /api/notes/search    # Search notes
GET    /api/notes/stats     # Get note statistics
POST   /api/notes/bulk-delete  # Bulk delete notes
```

### 🖼️ **OCR Endpoints** (`/api/ocr/`)
```
POST /api/ocr            # Process OCR on uploaded image
GET  /api/ocr/status     # Get OCR engine status
POST /api/ocr/reprocess  # Reprocess existing image
```

### 🗄️ **Database Data Endpoints** (`/db-data/`)
```
GET /db-data                           # Database overview
GET /db-data/users                     # All users
GET /db-data/notes                     # All notes (with filters)
GET /db-data/users/:uid/notes          # User-specific notes
GET /db-data/users/:uid/stats          # User statistics
GET /db-data/users/:uid/dashboard      # User dashboard data
```

## 🎯 Key Features Implemented

### ✅ **Database Integration**
- ✅ MongoDB with Mongoose ODM
- ✅ User and Note models with relationships
- ✅ Connection pooling and error handling
- ✅ Database seeding with sample data

### ✅ **Authentication & Authorization**
- ✅ Firebase Admin SDK integration
- ✅ JWT token verification middleware
- ✅ User profile management

### ✅ **File Upload & Processing**
- ✅ Multer for file handling
- ✅ OCR with Tesseract.js
- ✅ Google Vision API support

### ✅ **API Features**
- ✅ RESTful API design
- ✅ Request validation
- ✅ Error handling
- ✅ Rate limiting
- ✅ CORS configuration

### ✅ **Development Tools**
- ✅ Environment configuration
- ✅ Database testing scripts
- ✅ Sample data generation
- ✅ Comprehensive logging

## 🛠️ Available Scripts

### 📋 **Package.json Scripts**
```bash
npm start         # Start production server
npm run dev       # Start development server with auto-reload
npm test          # Run tests (placeholder)
npm run test:db   # Test database connection
npm run seed:db   # Populate database with sample data
```

### 🔧 **Development Commands**
```bash
# Database Operations
npm run test:db   # Test MongoDB connection
npm run seed:db   # Add sample users and notes

# Server Operations
npm start         # Production mode
npm run dev       # Development with nodemon

# API Testing
# Use test-api.ps1 for PowerShell API testing
```

## 🌍 Environment Configuration

### 📋 **Required Environment Variables** (`.env`)
```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/reusable_notebook
DB_NAME=reusable_notebook

# Firebase (Optional)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com

# Security
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 📊 Data Models

### 👤 **User Model** (MongoDB)
```javascript
{
  firebaseUid: String,      // Firebase UID (unique)
  email: String,            // Email (unique)
  displayName: String,      // Display name
  photoURL: String,         // Profile photo
  preferences: Object,      // User preferences
  subscription: Object,     // Subscription info
  usage: Object,           // Usage statistics
  timestamps: true         // createdAt, updatedAt
}
```

### 📝 **Note Model** (MongoDB)
```javascript
{
  userId: String,          // User's MongoDB ObjectId
  firebaseUid: String,     // Firebase UID
  title: String,           // Note title
  extractedText: String,   // OCR text
  tags: [String],         // Tags array
  category: String,        // Category
  priority: String,        // Priority level
  ocr: Object,            // OCR metadata
  metadata: Object,        // Note metadata
  favorites: Object,       // Favorite status
  timestamps: true        // createdAt, updatedAt
}
```

## 🚀 Getting Started

### 1. **Prerequisites**
- Node.js 18+
- MongoDB (local or cloud)
- Firebase project (optional)

### 2. **Installation**
```bash
git clone <repository>
cd resuabele
npm install
```

### 3. **Configuration**
```bash
cp .env.example .env
# Edit .env with your settings
```

### 4. **Database Setup**
```bash
npm run test:db    # Test connection
npm run seed:db    # Add sample data
```

### 5. **Start Development**
```bash
npm run dev        # Start with auto-reload
```

### 6. **Test API**
```bash
# Visit: http://localhost:3000
# Health: http://localhost:3000/health
# Data: http://localhost:3000/db-data
```

This structure provides a solid foundation for a scalable, maintainable smart notebook application with comprehensive API functionality! 🎉
