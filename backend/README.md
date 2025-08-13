# Reusable Smart Notebook Backend

A comprehensive Node.js backend for the Reusable Smart Notebook MVP with OCR capabilities, Firebase integration, and secure user authentication.

## 🚀 Features

- **Firebase Authentication**: Secure user authentication with ID token verification
- **OCR Processing**: Text extraction from images using Google Vision API or Tesseract.js
- **Cloud Storage**: Image storage with Firebase Storage
- **Notes Management**: Full CRUD operations for notes with metadata storage in Firestore
- **Real-time Database**: Firestore integration for notes and user data
- **Security**: Rate limiting, CORS, helmet security headers
- **Modern Architecture**: ES modules, async/await, clean separation of concerns

## 📁 Project Structure

```
reusabele/
├── config/           # Configuration files
│   ├── firebase.js   # Firebase Admin SDK setup
│   └── multer.js     # File upload configuration
├── controllers/      # Request handlers
│   ├── authController.js
│   ├── notesController.js
│   └── ocrController.js
├── middleware/       # Custom middleware
│   ├── auth.js       # Firebase auth middleware
│   └── errorHandler.js # Error handling
├── routes/          # API routes
│   ├── auth.js
│   ├── notes.js
│   └── ocr.js
├── services/        # Business logic
│   ├── notesService.js
│   ├── ocrService.js
│   └── storageService.js
├── .env.example     # Environment variables template
├── package.json     # Dependencies and scripts
├── README.md        # This file
└── server.js        # Main application entry point
```

## 🛠 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd resuabele
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # Firebase Configuration
   FIREBASE_PROJECT_ID=your-firebase-project-id
   FIREBASE_STORAGE_BUCKET=your-firebase-project-id.appspot.com
   
   # Google Cloud Vision API (optional)
   GOOGLE_APPLICATION_CREDENTIALS=./path/to/service-account-key.json
   
   # CORS Configuration
   ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
   ```

4. **Firebase Setup**
   
   Option A: Using Service Account Key File
   - Download your Firebase service account key from Firebase Console
   - Place it in your project directory
   - Set `GOOGLE_APPLICATION_CREDENTIALS` to the file path
   
   Option B: Using Environment Variables
   ```env
   FIREBASE_PRIVATE_KEY_ID=your-private-key-id
   FIREBASE_PRIVATE_KEY=your-private-key
   FIREBASE_CLIENT_EMAIL=your-client-email
   FIREBASE_CLIENT_ID=your-client-id
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 🔧 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/me` | Get current user info | ✅ |
| GET | `/profile` | Get detailed profile | ✅ |
| PUT | `/profile` | Update user profile | ✅ |
| DELETE | `/account` | Delete user account | ✅ |
| POST | `/revoke-tokens` | Revoke refresh tokens | ✅ |
| POST | `/verify-token` | Verify token validity | ❌ |

### OCR Routes (`/api/ocr`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | Process OCR on uploaded image | ✅ |
| GET | `/status` | Get OCR engine status | ✅ |
| POST | `/reprocess` | Reprocess existing image | ✅ |

### Notes Routes (`/api/notes`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get user's notes (paginated) | ✅ |
| POST | `/` | Create new note | ✅ |
| GET | `/:id` | Get single note | ✅ |
| PUT | `/:id` | Update note | ✅ |
| DELETE | `/:id` | Delete note (soft/permanent) | ✅ |
| GET | `/stats` | Get user note statistics | ✅ |
| GET | `/search` | Search notes | ✅ |
| GET | `/tags/:tag` | Get notes by tag | ✅ |
| POST | `/bulk-delete` | Bulk delete notes | ✅ |
| POST | `/:id/duplicate` | Duplicate note | ✅ |

## 📝 Usage Examples

### OCR Processing

```bash
# Upload and process image with OCR
curl -X POST http://localhost:3000/api/ocr \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
  -F "image=@path/to/image.jpg" \
  -F "saveAsNote=true" \
  -F "title=My OCR Note" \
  -F "tags=work,important"
```

### Notes Management

```bash
# Get all notes with pagination
curl -X GET "http://localhost:3000/api/notes?page=1&limit=10&sortBy=updatedAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN"

# Create a new note
curl -X POST http://localhost:3000/api/notes \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Note",
    "extractedText": "Some text content",
    "tags": ["personal", "ideas"]
  }'

# Search notes
curl -X GET "http://localhost:3000/api/notes/search?q=important&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN"
```

### Authentication

```bash
# Get current user info
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN"

# Update user profile
curl -X PUT http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "displayName": "John Doe",
    "photoURL": "https://example.com/photo.jpg"
  }'
```

## 🔐 Authentication

The API uses Firebase ID tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
```

Tokens are verified using Firebase Admin SDK and user information is attached to the request object.

## 🖼 OCR Processing

The API supports two OCR engines:

1. **Google Vision API** (Primary, if configured)
   - Higher accuracy
   - Requires Google Cloud credentials
   - Handles various image formats and qualities

2. **Tesseract.js** (Fallback)
   - Open-source, runs locally
   - No external API calls
   - Good for basic text recognition

The system automatically chooses the best available engine or uses the specified engine parameter.

## 📊 Database Schema

### Notes Collection (Firestore)

```javascript
{
  id: "auto-generated-id",
  userId: "firebase-user-uid",
  title: "Note title",
  extractedText: "OCR extracted text",
  imageUrl: "https://storage.googleapis.com/...",
  imageFileName: "original-filename.jpg",
  imageFilePath: "images/user-id/filename.jpg",
  tags: ["tag1", "tag2"],
  ocrEngine: "google" | "tesseract",
  ocrProcessedAt: "2023-12-01T10:00:00Z",
  createdAt: timestamp,
  updatedAt: timestamp,
  isDeleted: false,
  deletedAt: timestamp // only if soft deleted
}
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment | No | development |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes | - |
| `FIREBASE_STORAGE_BUCKET` | Storage bucket name | Yes | - |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to service account key | No | - |
| `ALLOWED_ORIGINS` | CORS allowed origins | No | localhost:3000,3001 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | No | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | No | 100 |

### Firebase Configuration

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Authentication, Firestore, and Storage
3. Generate a service account key
4. Configure security rules for Firestore and Storage

### Google Vision API (Optional)

1. Enable the Vision API in Google Cloud Console
2. Create a service account with Vision API permissions
3. Download the credentials JSON file
4. Set `GOOGLE_APPLICATION_CREDENTIALS` environment variable

## 🚀 Deployment

### Using Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set environment variables in Vercel dashboard.

### Using Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Using Traditional Hosting

1. Upload files to server
2. Install dependencies: `npm ci --only=production`
3. Set environment variables
4. Start with PM2: `pm2 start server.js --name smart-notebook`

## 🧪 Testing

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test OCR engine status
curl -H "Authorization: Bearer TOKEN" http://localhost:3000/api/ocr/status
```

## 🛡 Security Features

- **Rate Limiting**: Prevents API abuse
- **CORS Protection**: Configured allowed origins
- **Helmet**: Security headers
- **Input Validation**: Request data validation
- **Firebase Auth**: Secure token verification
- **File Upload Limits**: 10MB max file size
- **Error Handling**: Consistent error responses

## 📈 Performance

- **Compression**: Response compression enabled
- **Connection Pooling**: Firebase connection reuse
- **Memory Storage**: Efficient file upload handling
- **Async Operations**: Non-blocking I/O operations

## 🐛 Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "timestamp": "2023-12-01T10:00:00Z",
  "path": "/api/endpoint",
  "method": "POST"
}
```

Common error codes:
- `TOKEN_MISSING`: No auth token provided
- `TOKEN_EXPIRED`: Auth token expired
- `ACCESS_DENIED`: Insufficient permissions
- `VALIDATION_ERROR`: Invalid input data
- `OCR_FAILED`: OCR processing failed

## 📞 Support

For issues and questions:
1. Check the error logs
2. Verify Firebase configuration
3. Test with health endpoint
4. Review API documentation

## 📄 License

MIT License - see LICENSE file for details.
