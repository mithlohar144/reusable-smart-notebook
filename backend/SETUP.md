# Setup Instructions

This guide will help you set up the Reusable Smart Notebook Backend from scratch.

## Prerequisites

- Node.js 18+ installed
- Firebase project created
- Git installed (optional)

## Step 1: Project Setup

1. **Navigate to project directory**
   ```bash
   cd D:\resuabele
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## Step 2: Firebase Configuration

### Option A: Using Service Account Key File (Recommended for Development)

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create a new project or select existing one
   - Enable Authentication, Firestore Database, and Storage

2. **Generate Service Account Key**
   - Go to Project Settings → Service Accounts
   - Click "Generate new private key"
   - Save the JSON file as `firebase-service-account.json` in the project root
   - **Important**: Never commit this file to version control

3. **Update Environment Variables**
   ```env
   FIREBASE_PROJECT_ID=your-actual-project-id
   FIREBASE_STORAGE_BUCKET=your-actual-project-id.appspot.com
   GOOGLE_APPLICATION_CREDENTIALS=./firebase-service-account.json
   ```

### Option B: Using Environment Variables (Recommended for Production)

1. **Extract credentials from service account JSON and add to .env**
   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   FIREBASE_PRIVATE_KEY_ID=your-private-key-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key-content\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=your-service-account@your-project-id.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=your-client-id
   ```

## Step 3: Google Vision API (Optional)

If you want to use Google Vision API for better OCR:

1. **Enable Vision API**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Enable the Vision API for your project

2. **Use the same service account or create new one with Vision API permissions**

3. **The system will automatically use Google Vision if configured, otherwise fallback to Tesseract.js**

## Step 4: Firestore Security Rules

Set up Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Notes collection - users can only access their own notes
    match /notes/{noteId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Step 5: Firebase Storage Security Rules

Set up Storage security rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Images - users can only access their own images
    match /images/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Deny all other access
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

## Step 6: Test the Setup

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Test the health endpoint**
   ```bash
   curl http://localhost:3000/health
   ```

3. **Check OCR status (requires authentication)**
   ```bash
   curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" http://localhost:3000/api/ocr/status
   ```

## Step 7: Get Firebase ID Token for Testing

To test authenticated endpoints, you need a Firebase ID token:

### Using Firebase Auth REST API

1. **Enable Email/Password authentication in Firebase Console**

2. **Create a test user**
   ```bash
   curl -X POST \
     "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=YOUR_WEB_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "testpassword123",
       "returnSecureToken": true
     }'
   ```

3. **Sign in to get ID token**
   ```bash
   curl -X POST \
     "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=YOUR_WEB_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "testpassword123",
       "returnSecureToken": true
     }'
   ```

   The response will contain an `idToken` field.

## Step 8: Deployment

### Deploy to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Set environment variables in Vercel dashboard**
   - Go to your project settings
   - Add all environment variables from your `.env` file
   - For `FIREBASE_PRIVATE_KEY`, make sure to include the full key with line breaks

### Deploy to Other Platforms

For other platforms, ensure you:
1. Set all environment variables
2. Use Node.js 18+
3. Build and start commands:
   - Build: `npm install`
   - Start: `npm start`

## Troubleshooting

### Common Issues

1. **Firebase initialization fails**
   - Check that all required environment variables are set
   - Verify service account JSON format
   - Ensure Firebase services are enabled

2. **OCR not working**
   - For Tesseract: Should work out of the box
   - For Google Vision: Check API is enabled and credentials are correct

3. **Upload failures**
   - Check Firebase Storage is enabled
   - Verify storage security rules
   - Ensure proper authentication

4. **CORS issues**
   - Update `ALLOWED_ORIGINS` environment variable
   - Check that your frontend URL is included

### Debug Mode

Enable detailed logging by setting:
```env
NODE_ENV=development
```

### Logs

Check server logs for detailed error information. Common log patterns:
- `✅` - Successful initialization
- `⚠️` - Warning (non-critical)
- `❌` - Error that needs attention
- `ℹ️` - Information

## Security Checklist

Before deploying to production:

- [ ] Environment variables are properly set
- [ ] Service account key is not committed to version control
- [ ] Firestore security rules are configured
- [ ] Firebase Storage security rules are configured
- [ ] CORS origins are properly configured
- [ ] Rate limiting is enabled
- [ ] HTTPS is enforced (handled by hosting platform)

## Performance Optimization

For production deployment:

1. **Enable compression** (already configured)
2. **Set up proper logging** (Morgan configured)
3. **Monitor memory usage** (Node.js built-in)
4. **Set up health checks** (endpoint available at `/health`)
5. **Configure process management** (PM2 recommended for VPS)

## Next Steps

After successful setup:

1. Build your frontend application
2. Integrate with the API using the provided examples
3. Test all functionality thoroughly
4. Set up monitoring and logging
5. Configure backup strategies for Firestore data

## Support

If you encounter issues:

1. Check the logs for detailed error messages
2. Verify all environment variables are set correctly
3. Test the health endpoint first
4. Check Firebase console for any service issues
5. Review the API documentation and examples
