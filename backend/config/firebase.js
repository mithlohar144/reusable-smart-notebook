import admin from 'firebase-admin';

let firebaseApp = null;

export const initializeFirebase = () => {
  if (!firebaseApp) {
    try {
      // Check if Firebase is properly configured
      if (!process.env.FIREBASE_PROJECT_ID) {
        console.log('⚠️ Firebase not configured - running in demo mode');
        console.log('   Set FIREBASE_PROJECT_ID and credentials to enable Firebase features');
        return null;
      }

      // Initialize Firebase Admin SDK
      if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        // Using service account key file
        firebaseApp = admin.initializeApp({
          credential: admin.credential.applicationDefault(),
          projectId: process.env.FIREBASE_PROJECT_ID,
          storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        });
      } else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
        // Using environment variables (for production deployment)
        const serviceAccount = {
          type: "service_account",
          project_id: process.env.FIREBASE_PROJECT_ID,
          private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
          private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          client_email: process.env.FIREBASE_CLIENT_EMAIL,
          client_id: process.env.FIREBASE_CLIENT_ID,
          auth_uri: "https://accounts.google.com/o/oauth2/auth",
          token_uri: "https://oauth2.googleapis.com/token",
          auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs"
        };

        firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: process.env.FIREBASE_PROJECT_ID,
          storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        });
      } else {
        console.log('⚠️ Firebase credentials not found - running in demo mode');
        console.log('   Configure service account key file or environment variables to enable Firebase');
        return null;
      }
      
      console.log('✅ Firebase Admin initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing Firebase:', error.message);
      console.log('⚠️ Continuing without Firebase - some features will be disabled');
      return null;
    }
  }
  return firebaseApp;
};

// Get Firestore instance
export const getFirestore = () => {
  if (!firebaseApp) {
    throw new Error('Firebase not initialized. Call initializeFirebase() first.');
  }
  return admin.firestore();
};

// Get Firebase Storage instance
export const getStorage = () => {
  if (!firebaseApp) {
    throw new Error('Firebase not initialized. Call initializeFirebase() first.');
  }
  return admin.storage();
};

// Get Firebase Auth instance
export const getAuth = () => {
  if (!firebaseApp) {
    throw new Error('Firebase not initialized. Call initializeFirebase() first.');
  }
  return admin.auth();
};

export default {
  initializeFirebase,
  getFirestore,
  getStorage,
  getAuth,
};
