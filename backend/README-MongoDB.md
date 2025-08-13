# MongoDB Integration Guide

This document explains how to set up and use MongoDB with the Reusable Smart Notebook API.

## Overview

The application now supports MongoDB as the primary database system alongside the existing Firebase integration. MongoDB is used for:

- User profiles and settings
- Notes storage and management
- Advanced queries and analytics
- Full-text search capabilities

## Prerequisites

1. **MongoDB Installation**: Install MongoDB locally or use MongoDB Atlas (cloud)
   - Local: [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. **Node.js Dependencies**: Already installed via `npm install`
   - `mongodb`: MongoDB driver
   - `mongoose`: MongoDB object modeling tool

## Configuration

### Environment Variables

Add the following to your `.env` file:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/reusable_notebook
DB_NAME=reusable_notebook
```

### MongoDB Connection Options

- **Local Development**: `mongodb://localhost:27017/reusable_notebook`
- **MongoDB Atlas**: `mongodb+srv://username:password@cluster.mongodb.net/reusable_notebook`
- **Docker MongoDB**: `mongodb://mongo:27017/reusable_notebook`

## Database Schema

### User Collection
```javascript
{
  firebaseUid: String,      // Firebase UID (unique)
  email: String,            // User email (unique)
  displayName: String,      // Display name
  photoURL: String,         // Profile photo URL
  emailVerified: Boolean,   // Email verification status
  preferences: {
    theme: String,          // UI theme preference
    language: String,       // Language preference
    ocrEngine: String,      // OCR engine preference
    autoSaveNotes: Boolean, // Auto-save settings
    notificationSettings: {
      email: Boolean,
      push: Boolean
    }
  },
  subscription: {
    plan: String,           // Subscription plan
    status: String,         // Subscription status
    expiresAt: Date         // Expiration date
  },
  usage: {
    ocrProcessed: Number,   // OCR operations count
    storageUsed: Number,    // Storage usage in bytes
    notesCount: Number,     // Total notes count
    lastActive: Date        // Last activity timestamp
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Note Collection
```javascript
{
  userId: String,           // User's ObjectId
  firebaseUid: String,      // Firebase UID
  title: String,            // Note title
  extractedText: String,    // OCR extracted text
  originalText: String,     // Original text (if manually entered)
  summary: String,          // AI-generated summary
  tags: [String],           // Tags array
  category: String,         // Category (work, personal, etc.)
  priority: String,         // Priority level
  status: String,           // Note status (active, archived, deleted)
  images: [{
    originalUrl: String,
    thumbnailUrl: String,
    storageUrl: String,
    fileName: String,
    fileSize: Number,
    dimensions: { width: Number, height: Number },
    uploadedAt: Date
  }],
  ocr: {
    engine: String,         // OCR engine used
    confidence: Number,     // OCR confidence score
    language: String,       // Detected language
    processedAt: Date,      // Processing timestamp
    processingTime: Number  // Processing time in ms
  },
  metadata: {
    wordCount: Number,      // Word count
    characterCount: Number, // Character count
    readingTime: Number,    // Estimated reading time
    lastEditedAt: Date,     // Last edit timestamp
    version: Number         // Document version
  },
  sharing: {
    isPublic: Boolean,      // Public sharing flag
    shareToken: String,     // Share token
    sharedWith: [{
      email: String,
      permission: String,   // 'read' or 'edit'
      sharedAt: Date
    }]
  },
  reminders: [{
    title: String,
    reminderAt: Date,
    isCompleted: Boolean,
    createdAt: Date
  }],
  favorites: {
    isFavorite: Boolean,
    favoritedAt: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

## API Usage

### Database Service

The `MongoDBService` class provides high-level database operations:

```javascript
import mongodbService from './services/mongodbService.js';

// User operations
await mongodbService.createUser(userData);
await mongodbService.findUserByFirebaseUid(uid);
await mongodbService.updateUser(uid, updateData);

// Note operations
await mongodbService.createNote(noteData);
await mongodbService.getUserNotes(uid, options);
await mongodbService.updateNote(noteId, uid, updateData);
await mongodbService.deleteNote(noteId, uid);
```

### Direct Model Usage

```javascript
import User from './models/User.js';
import Note from './models/Note.js';

// Find user by Firebase UID
const user = await User.findByFirebaseUid('firebase-uid');

// Create a new note
const note = new Note({
  userId: user._id,
  firebaseUid: user.firebaseUid,
  title: 'My Note',
  extractedText: 'Note content...'
});
await note.save();

// Search notes
const notes = await Note.searchNotes(user._id, 'search term');
```

## Testing

### Database Connection Test

Run the database test script to verify connectivity:

```bash
npm run test:db
```

Or manually:

```bash
node scripts/test-db.js
```

### Health Check

Check the `/health` endpoint to verify database status:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "OK",
  "mongodb": {
    "connected": true,
    "readyState": 1,
    "database": "reusable_notebook"
  }
}
```

## Development Commands

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "test:db": "node scripts/test-db.js",
    "db:reset": "node scripts/reset-db.js",
    "db:seed": "node scripts/seed-db.js"
  }
}
```

## Production Considerations

### Security
- Use MongoDB Atlas or secure your MongoDB instance
- Enable authentication: `--auth`
- Use connection strings with credentials
- Enable SSL/TLS encryption

### Performance
- Create appropriate indexes
- Use connection pooling (configured in `mongodb.js`)
- Monitor query performance
- Implement proper pagination

### Backup
- Regular database backups
- Test restore procedures
- Consider replica sets for high availability

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure MongoDB is running
   - Check connection string and port
   - Verify network connectivity

2. **Authentication Failed**
   - Check username/password
   - Verify user permissions
   - Ensure correct database name

3. **Schema Validation Errors**
   - Check required fields
   - Verify data types
   - Review model constraints

### Debug Mode

Enable MongoDB debug logs:

```javascript
mongoose.set('debug', true);
```

## MongoDB URLs

Here are the database URLs you requested:

### Local Development
```
mongodb://localhost:27017/reusable_notebook
```

### MongoDB Atlas (Cloud)
```
mongodb+srv://username:password@cluster.mongodb.net/reusable_notebook
```

### Docker Compose
```
mongodb://mongo:27017/reusable_notebook
```

The application is configured to use the `MONGODB_URI` environment variable, which defaults to the local development URL if not specified.
