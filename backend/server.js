import dotenv from 'dotenv';
import app from './app.js';
import { connectToMongoDB } from './config/mongodb.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

// Initialize MongoDB connection
const startServer = async () => {
  try {
    await connectToMongoDB();
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed, running in demo mode:', error.message);
  }

  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`📊 Database: ${process.env.MONGODB_URI ? 'MongoDB configured' : 'Demo mode'}`);
  });
};

// Start the application
startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
