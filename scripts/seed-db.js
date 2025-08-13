import dotenv from 'dotenv';
import { connectToMongoDB, disconnectFromMongoDB } from '../config/mongodb.js';
import User from '../models/User.js';
import Note from '../models/Note.js';

// Load environment variables
dotenv.config();

const sampleUsers = [
  {
    firebaseUid: 'demo-user-1',
    email: 'john.doe@example.com',
    displayName: 'John Doe',
    photoURL: 'https://randomuser.me/api/portraits/men/1.jpg',
    emailVerified: true,
    preferences: {
      theme: 'light',
      language: 'en',
      ocrEngine: 'tesseract',
      autoSaveNotes: true,
      notificationSettings: {
        email: true,
        push: true
      }
    },
    subscription: {
      plan: 'free',
      status: 'active',
      expiresAt: null
    },
    usage: {
      ocrProcessed: 25,
      storageUsed: 1024000,
      notesCount: 12,
      lastActive: new Date('2025-08-12')
    }
  },
  {
    firebaseUid: 'demo-user-2',
    email: 'jane.smith@example.com',
    displayName: 'Jane Smith',
    photoURL: 'https://randomuser.me/api/portraits/women/2.jpg',
    emailVerified: true,
    preferences: {
      theme: 'dark',
      language: 'en',
      ocrEngine: 'google-vision',
      autoSaveNotes: true,
      notificationSettings: {
        email: false,
        push: true
      }
    },
    subscription: {
      plan: 'premium',
      status: 'active',
      expiresAt: new Date('2026-08-12')
    },
    usage: {
      ocrProcessed: 87,
      storageUsed: 2048000,
      notesCount: 34,
      lastActive: new Date('2025-08-11')
    }
  },
  {
    firebaseUid: 'demo-user-3',
    email: 'alex.johnson@example.com',
    displayName: 'Alex Johnson',
    photoURL: 'https://randomuser.me/api/portraits/men/3.jpg',
    emailVerified: false,
    preferences: {
      theme: 'auto',
      language: 'en',
      ocrEngine: 'tesseract',
      autoSaveNotes: false,
      notificationSettings: {
        email: true,
        push: false
      }
    },
    subscription: {
      plan: 'free',
      status: 'active',
      expiresAt: null
    },
    usage: {
      ocrProcessed: 5,
      storageUsed: 512000,
      notesCount: 3,
      lastActive: new Date('2025-08-10')
    }
  }
];

const sampleNotes = [
  // Notes for John Doe (demo-user-1)
  {
    title: 'Project Meeting Notes',
    extractedText: 'Discussed the new mobile app features:\n- OCR functionality\n- User authentication\n- Cloud storage integration\n- Performance optimization\n\nNext steps:\n1. Finalize UI mockups\n2. Set up development environment\n3. Create project timeline',
    summary: 'Meeting about mobile app development covering OCR, auth, storage, and performance.',
    tags: ['meeting', 'project', 'mobile-app', 'development'],
    category: 'work',
    priority: 'high',
    ocr: {
      engine: 'tesseract',
      confidence: 89,
      language: 'eng',
      processingTime: 2340
    },
    favorites: {
      isFavorite: true,
      favoritedAt: new Date('2025-08-11')
    }
  },
  {
    title: 'Shopping List',
    extractedText: 'Grocery Shopping:\n- Milk (2 gallons)\n- Bread (whole wheat)\n- Eggs (dozen)\n- Chicken breast\n- Vegetables: broccoli, carrots, spinach\n- Fruits: apples, bananas, oranges\n- Rice (brown)\n- Yogurt\n- Cheese',
    summary: 'Weekly grocery shopping list with dairy, meat, vegetables, and fruits.',
    tags: ['shopping', 'groceries', 'personal'],
    category: 'personal',
    priority: 'medium',
    ocr: {
      engine: 'tesseract',
      confidence: 94,
      language: 'eng',
      processingTime: 1567
    }
  },
  {
    title: 'Book Summary: The Lean Startup',
    extractedText: 'Key concepts from The Lean Startup:\n\n1. Build-Measure-Learn cycle\n2. Minimum Viable Product (MVP)\n3. Validated learning\n4. Innovation accounting\n5. Pivot vs persevere decisions\n\nImportant quotes:\n"The only way to win is to learn faster than anyone else."\n\nApplication to our project:\n- Start with basic OCR features\n- Get user feedback quickly\n- Iterate based on real usage data',
    summary: 'Summary of The Lean Startup book focusing on MVP, learning cycles, and application to current project.',
    tags: ['book', 'startup', 'business', 'learning'],
    category: 'education',
    priority: 'medium',
    ocr: {
      engine: 'tesseract',
      confidence: 91,
      language: 'eng',
      processingTime: 3210
    }
  },
  {
    title: 'Conference Call Notes - Q4 Planning',
    extractedText: 'Q4 Planning Call - August 12, 2025\n\nAttendees: Marketing team, Product team, Engineering\n\nKey Points:\n- Launch new features by October\n- Marketing campaign starts September 1st\n- Budget allocation: 40% engineering, 35% marketing, 25% operations\n- User acquisition target: 10,000 new users\n- Revenue goal: $50,000 MRR\n\nAction Items:\n- Sarah: Finalize feature specs (Due: Aug 20)\n- Mike: Create marketing materials (Due: Aug 25)\n- Team: Begin development sprint (Start: Aug 15)',
    summary: 'Q4 planning call covering feature launch, marketing campaign, budget, and team action items.',
    tags: ['conference', 'planning', 'q4', 'business', 'strategy'],
    category: 'work',
    priority: 'urgent',
    ocr: {
      engine: 'tesseract',
      confidence: 87,
      language: 'eng',
      processingTime: 2890
    },
    reminders: [
      {
        title: 'Follow up on action items',
        reminderAt: new Date('2025-08-20T09:00:00Z'),
        isCompleted: false
      }
    ]
  },

  // Notes for Jane Smith (demo-user-2)
  {
    title: 'Research Notes: AI in Healthcare',
    extractedText: 'AI Applications in Healthcare:\n\n1. Medical Imaging\n   - X-ray analysis\n   - MRI interpretation\n   - Early cancer detection\n\n2. Drug Discovery\n   - Molecular analysis\n   - Clinical trial optimization\n   - Personalized medicine\n\n3. Patient Care\n   - Symptom checking\n   - Treatment recommendations\n   - Remote monitoring\n\nChallenges:\n- Data privacy concerns\n- Regulatory compliance\n- Integration with existing systems\n- Training healthcare professionals\n\nSources:\n- Nature Medicine journal\n- Healthcare AI Conference 2025\n- FDA guidelines on AI medical devices',
    summary: 'Comprehensive research on AI applications in healthcare covering imaging, drug discovery, and patient care.',
    tags: ['research', 'ai', 'healthcare', 'technology', 'medicine'],
    category: 'research',
    priority: 'high',
    ocr: {
      engine: 'google-vision',
      confidence: 96,
      language: 'eng',
      processingTime: 1890
    },
    favorites: {
      isFavorite: true,
      favoritedAt: new Date('2025-08-10')
    }
  },
  {
    title: 'Recipe: Homemade Pizza',
    extractedText: 'Homemade Pizza Recipe\n\nIngredients:\nDough:\n- 3 cups all-purpose flour\n- 1 cup warm water\n- 2 tbsp olive oil\n- 1 tsp salt\n- 1 tsp sugar\n- 1 packet active dry yeast\n\nToppings:\n- 1 cup pizza sauce\n- 2 cups mozzarella cheese\n- Pepperoni\n- Bell peppers\n- Mushrooms\n- Italian herbs\n\nInstructions:\n1. Mix yeast, sugar, and warm water. Let sit 5 minutes.\n2. Combine flour and salt. Add yeast mixture and olive oil.\n3. Knead dough for 8-10 minutes until smooth.\n4. Let rise for 1 hour.\n5. Roll out dough, add toppings.\n6. Bake at 450°F for 12-15 minutes.',
    summary: 'Complete homemade pizza recipe with dough preparation and topping instructions.',
    tags: ['recipe', 'cooking', 'pizza', 'homemade', 'food'],
    category: 'personal',
    priority: 'low',
    ocr: {
      engine: 'google-vision',
      confidence: 92,
      language: 'eng',
      processingTime: 2156
    }
  },
  {
    title: 'Workout Plan - Week 3',
    extractedText: 'Week 3 Workout Schedule:\n\nMonday - Upper Body:\n- Bench press: 3x8\n- Pull-ups: 3x10\n- Shoulder press: 3x10\n- Bicep curls: 3x12\n- Tricep dips: 3x12\n\nTuesday - Cardio:\n- 30 min treadmill\n- 15 min elliptical\n- 10 min cool down\n\nWednesday - Lower Body:\n- Squats: 3x10\n- Deadlifts: 3x8\n- Lunges: 3x12 each leg\n- Calf raises: 3x15\n\nThursday - Rest\n\nFriday - Full Body:\n- Burpees: 3x10\n- Mountain climbers: 3x30 sec\n- Planks: 3x60 sec\n- Jump rope: 10 min\n\nWeekend - Outdoor activity (hiking, cycling)',
    summary: 'Weekly workout plan with upper body, cardio, lower body, and full body exercises.',
    tags: ['workout', 'fitness', 'exercise', 'health', 'weekly-plan'],
    category: 'personal',
    priority: 'medium',
    ocr: {
      engine: 'google-vision',
      confidence: 88,
      language: 'eng',
      processingTime: 2456
    }
  },

  // Notes for Alex Johnson (demo-user-3)
  {
    title: 'Travel Itinerary - Tokyo Trip',
    extractedText: 'Tokyo Travel Itinerary - September 2025\n\nDay 1: Arrival\n- Land at Narita Airport (2:30 PM)\n- Take express train to hotel\n- Check-in at Shibuya hotel\n- Dinner at local ramen shop\n\nDay 2: Traditional Tokyo\n- Morning: Senso-ji Temple (Asakusa)\n- Afternoon: Imperial Palace Gardens\n- Evening: Kabuki performance\n\nDay 3: Modern Tokyo\n- Morning: Tokyo Skytree\n- Afternoon: Harajuku and Omotesando\n- Evening: Robot Restaurant show\n\nDay 4: Day trip to Mount Fuji\n- Early morning departure\n- Lake Kawaguchi\n- Return to Tokyo evening\n\nDay 5: Departure\n- Last-minute shopping in Ginza\n- Flight at 6 PM',
    summary: '5-day Tokyo travel itinerary covering traditional sites, modern attractions, and Mount Fuji day trip.',
    tags: ['travel', 'tokyo', 'japan', 'itinerary', 'vacation'],
    category: 'personal',
    priority: 'high',
    ocr: {
      engine: 'tesseract',
      confidence: 85,
      language: 'eng',
      processingTime: 2678
    },
    favorites: {
      isFavorite: true,
      favoritedAt: new Date('2025-08-09')
    },
    reminders: [
      {
        title: 'Book flights to Tokyo',
        reminderAt: new Date('2025-08-15T10:00:00Z'),
        isCompleted: false
      },
      {
        title: 'Apply for Japan visa',
        reminderAt: new Date('2025-08-18T14:00:00Z'),
        isCompleted: false
      }
    ]
  },
  {
    title: 'Quick Ideas',
    extractedText: 'Random Ideas:\n\n1. App for plant care reminders\n2. Voice-to-text grocery list\n3. AR furniture placement tool\n4. Local event discovery platform\n5. Study group matching system\n6. Meal planning with dietary restrictions\n7. Digital business card with QR codes\n8. Weather-based clothing suggestions\n9. Parking spot finder app\n10. Language exchange video chat',
    summary: 'Collection of 10 creative app and service ideas for future projects.',
    tags: ['ideas', 'brainstorming', 'apps', 'innovation', 'startup'],
    category: 'idea',
    priority: 'low',
    ocr: {
      engine: 'tesseract',
      confidence: 93,
      language: 'eng',
      processingTime: 1234
    }
  }
];

const seedDatabase = async () => {
  console.log('🌱 Starting database seeding process...\n');

  try {
    // Connect to MongoDB
    await connectToMongoDB();
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Note.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create users
    console.log('👥 Creating sample users...');
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`  ✅ Created user: ${user.displayName} (${user.email})`);
    }
    console.log(`✅ Created ${createdUsers.length} users\n`);

    // Create notes
    console.log('📝 Creating sample notes...');
    let noteIndex = 0;
    const notesPerUser = [4, 3, 2]; // Distribution of notes per user
    
    for (let userIndex = 0; userIndex < createdUsers.length; userIndex++) {
      const user = createdUsers[userIndex];
      const noteCount = notesPerUser[userIndex];
      
      console.log(`  Creating ${noteCount} notes for ${user.displayName}...`);
      
      for (let i = 0; i < noteCount; i++) {
        const noteData = {
          ...sampleNotes[noteIndex],
          userId: user._id.toString(),
          firebaseUid: user.firebaseUid
        };
        
        const note = new Note(noteData);
        await note.save();
        
        // Update user's note count
        await user.incrementNotesCount();
        
        console.log(`    ✅ Created note: "${note.title}"`);
        noteIndex++;
      }
    }
    
    console.log(`✅ Created ${noteIndex} notes\n`);

    // Display summary
    const totalUsers = await User.countDocuments();
    const totalNotes = await Note.countDocuments();
    
    console.log('📊 Database Seeding Summary:');
    console.log(`  📧 Users created: ${totalUsers}`);
    console.log(`  📝 Notes created: ${totalNotes}`);
    console.log(`  🏷️  Categories: ${[...new Set(sampleNotes.map(n => n.category))].join(', ')}`);
    console.log(`  🎯 Priorities: ${[...new Set(sampleNotes.map(n => n.priority))].join(', ')}`);
    
    // Show user details
    console.log('\n👥 Created Users:');
    for (const user of createdUsers) {
      const userNotes = await Note.countDocuments({ userId: user._id });
      console.log(`  • ${user.displayName} (${user.email})`);
      console.log(`    - Firebase UID: ${user.firebaseUid}`);
      console.log(`    - Plan: ${user.subscription.plan}`);
      console.log(`    - Notes: ${userNotes}`);
      console.log(`    - OCR Processed: ${user.usage.ocrProcessed}`);
    }

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n💡 You can now:');
    console.log('  1. Start your server: npm start');
    console.log('  2. Check health: http://localhost:3000/health');
    console.log('  3. View sample data: http://localhost:3000/sample-data');
    console.log('  4. Test API endpoints with the seeded data');
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    console.error('Full error:', error.stack);
  } finally {
    console.log('\n🔌 Disconnecting from MongoDB...');
    await disconnectFromMongoDB();
    console.log('👋 Disconnected successfully');
    process.exit(0);
  }
};

// Run the seeding
seedDatabase();
