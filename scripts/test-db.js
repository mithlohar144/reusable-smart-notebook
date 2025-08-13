import dotenv from 'dotenv';
import { connectToMongoDB, getConnectionStatus, disconnectFromMongoDB } from '../config/mongodb.js';
import User from '../models/User.js';
import Note from '../models/Note.js';

// Load environment variables
dotenv.config();

const testConnection = async () => {
  console.log('🧪 Testing MongoDB connection...\n');

  try {
    // Test connection
    await connectToMongoDB();
    const status = getConnectionStatus();
    
    console.log('📊 Connection Status:');
    console.log(`  - Connected: ${status.isConnected}`);
    console.log(`  - Database: ${status.name}`);
    console.log(`  - Host: ${status.host}`);
    console.log(`  - Port: ${status.port}`);
    console.log(`  - Ready State: ${status.readyState}\n`);

    // Test basic operations
    console.log('🔬 Testing basic operations...\n');

    // Test creating a user
    const testUser = new User({
      firebaseUid: 'test-uid-123',
      email: 'test@example.com',
      displayName: 'Test User',
      emailVerified: true
    });

    console.log('👤 Creating test user...');
    await testUser.save();
    console.log('✅ User created successfully');

    // Test creating a note
    const testNote = new Note({
      userId: testUser._id.toString(),
      firebaseUid: testUser.firebaseUid,
      title: 'Test Note',
      extractedText: 'This is a test note created to verify database connectivity.',
      tags: ['test', 'database'],
      category: 'other'
    });

    console.log('📝 Creating test note...');
    await testNote.save();
    console.log('✅ Note created successfully');

    // Test reading data
    console.log('📖 Reading data...');
    const userCount = await User.countDocuments();
    const noteCount = await Note.countDocuments();
    
    console.log(`✅ Found ${userCount} user(s) and ${noteCount} note(s)`);

    // Clean up test data
    console.log('🧹 Cleaning up test data...');
    await User.deleteOne({ firebaseUid: 'test-uid-123' });
    await Note.deleteOne({ title: 'Test Note' });
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 All tests passed! MongoDB is working correctly.\n');

  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.error('Full error:', error);
  } finally {
    console.log('🔌 Disconnecting from MongoDB...');
    await disconnectFromMongoDB();
    console.log('👋 Disconnected successfully');
    process.exit(0);
  }
};

// Run the test
testConnection();
