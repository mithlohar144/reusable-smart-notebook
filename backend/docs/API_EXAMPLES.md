# API Examples and Testing Guide

This document provides practical examples for testing the Reusable Smart Notebook API.

## Prerequisites

1. Firebase project set up with Authentication, Firestore, and Storage enabled
2. Firebase ID token for authentication
3. Server running locally or deployed

## Getting Started

### 1. Test Server Health

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2023-12-01T10:00:00.000Z",
  "environment": "development"
}
```

### 2. Check OCR Engine Status

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/api/ocr/status
```

Expected response:
```json
{
  "success": true,
  "engines": {
    "googleVision": {
      "available": false,
      "configured": false
    },
    "tesseract": {
      "available": true,
      "configured": true
    },
    "defaultEngine": "tesseract",
    "availableEngines": ["tesseract"]
  }
}
```

## Authentication Examples

### Get Current User Info

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/api/auth/me
```

### Get Detailed User Profile

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/api/auth/profile
```

### Update User Profile

```bash
curl -X PUT \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"displayName": "John Doe", "photoURL": "https://example.com/photo.jpg"}' \
     http://localhost:3000/api/auth/profile
```

## OCR Processing Examples

### Upload and Process Image

```bash
curl -X POST \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -F "image=@/path/to/image.jpg" \
     -F "engine=auto" \
     -F "saveAsNote=true" \
     -F "title=My OCR Note" \
     -F "tags=work,important" \
     http://localhost:3000/api/ocr
```

### Process Image Without Saving as Note

```bash
curl -X POST \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -F "image=@/path/to/image.jpg" \
     -F "engine=tesseract" \
     http://localhost:3000/api/ocr
```

## Notes Management Examples

### Create a New Note

```bash
curl -X POST \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Meeting Notes",
       "extractedText": "Important discussion about project timeline",
       "tags": ["meetings", "project"]
     }' \
     http://localhost:3000/api/notes
```

### Get All Notes with Pagination

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     "http://localhost:3000/api/notes?page=1&limit=10&sortBy=updatedAt&sortOrder=desc"
```

### Get Single Note by ID

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/api/notes/NOTE_ID
```

### Update Note

```bash
curl -X PUT \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Updated Meeting Notes",
       "tags": ["meetings", "project", "urgent"]
     }' \
     http://localhost:3000/api/notes/NOTE_ID
```

### Delete Note (Soft Delete)

```bash
curl -X DELETE \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/api/notes/NOTE_ID
```

### Delete Note Permanently

```bash
curl -X DELETE \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     "http://localhost:3000/api/notes/NOTE_ID?permanent=true"
```

### Search Notes

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     "http://localhost:3000/api/notes/search?q=meeting&page=1&limit=10"
```

### Get Notes by Tag

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     "http://localhost:3000/api/notes/tags/work?page=1&limit=10"
```

### Get Note Statistics

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/api/notes/stats
```

### Bulk Delete Notes

```bash
curl -X POST \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "noteIds": ["note1", "note2", "note3"],
       "permanent": false
     }' \
     http://localhost:3000/api/notes/bulk-delete
```

### Duplicate Note

```bash
curl -X POST \
     -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"title": "Copy of Meeting Notes"}' \
     http://localhost:3000/api/notes/NOTE_ID/duplicate
```

## Response Examples

### Successful OCR Response

```json
{
  "success": true,
  "ocr": {
    "text": "This is the extracted text from the image",
    "engine": "tesseract",
    "extractedAt": "2023-12-01T10:00:00.000Z"
  },
  "image": {
    "fileName": "1699876543-abc123.jpg",
    "publicUrl": "https://storage.googleapis.com/bucket/images/user-id/filename.jpg",
    "downloadUrl": "https://storage.googleapis.com/bucket/images/user-id/filename.jpg?signed-url",
    "uploadedAt": "2023-12-01T10:00:00.000Z"
  },
  "note": {
    "id": "note-id-12345",
    "title": "My OCR Note",
    "createdAt": "2023-12-01T10:00:00.000Z"
  }
}
```

### Notes List Response

```json
{
  "success": true,
  "data": [
    {
      "id": "note-id-12345",
      "title": "Meeting Notes",
      "extractedText": "Important discussion...",
      "tags": ["meetings", "project"],
      "createdAt": "2023-12-01T10:00:00.000Z",
      "updatedAt": "2023-12-01T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Error Response

```json
{
  "error": "Note not found",
  "code": "NOTE_NOT_FOUND",
  "timestamp": "2023-12-01T10:00:00.000Z",
  "path": "/api/notes/invalid-id",
  "method": "GET"
}
```

## Testing with Postman

You can also import these examples into Postman:

1. Create a new collection
2. Set up environment variables:
   - `baseUrl`: `http://localhost:3000` or your deployed URL
   - `authToken`: Your Firebase ID token
3. Add requests using the examples above
4. Use `{{baseUrl}}` and `Bearer {{authToken}}` in your requests

## Common Issues and Troubleshooting

### 1. Authentication Errors

If you get `TOKEN_MISSING` or `TOKEN_EXPIRED` errors:
- Ensure you're including the Authorization header
- Check that your Firebase ID token is valid and not expired
- Verify your Firebase project configuration

### 2. Upload Errors

For file upload issues:
- Check file size (max 10MB)
- Ensure you're using `multipart/form-data` content type
- Verify supported image formats (JPEG, PNG, WebP, BMP, TIFF)

### 3. OCR Processing Issues

If OCR fails:
- Check image quality and text visibility
- Try different OCR engines
- Verify Google Vision API configuration (if using)

### 4. Firebase Configuration Issues

For Firebase-related errors:
- Verify your project ID and storage bucket
- Check service account permissions
- Ensure Firestore and Storage are enabled in Firebase Console
