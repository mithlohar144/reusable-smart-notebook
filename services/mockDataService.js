/**
 * Mock Database Service for Demo Mode
 * Simulates Firestore operations with in-memory data
 */

// Sample data storage
let mockUsers = new Map();
let mockNotes = new Map();
let mockImages = new Map();
let nextNoteId = 1;
let nextUserId = 1;

// Sample users data
const sampleUsers = [
  {
    uid: 'demo-user-1',
    email: 'john.doe@example.com',
    name: 'John Doe',
    picture: 'https://via.placeholder.com/150/0096FF/FFFFFF?text=JD',
    createdAt: new Date('2024-01-15T10:00:00Z'),
    lastLoginAt: new Date('2024-12-10T14:30:00Z'),
  },
  {
    uid: 'demo-user-2', 
    email: 'jane.smith@example.com',
    name: 'Jane Smith',
    picture: 'https://via.placeholder.com/150/FF6B6B/FFFFFF?text=JS',
    createdAt: new Date('2024-02-20T09:15:00Z'),
    lastLoginAt: new Date('2024-12-11T16:45:00Z'),
  },
  {
    uid: 'demo-user-3',
    email: 'alex.wilson@example.com', 
    name: 'Alex Wilson',
    picture: 'https://via.placeholder.com/150/4ECDC4/FFFFFF?text=AW',
    createdAt: new Date('2024-03-10T11:20:00Z'),
    lastLoginAt: new Date('2024-12-12T08:10:00Z'),
  }
];

// Sample notes data
const sampleNotes = [
  {
    id: 'note-1',
    userId: 'demo-user-1',
    title: 'Meeting Notes - Project Kickoff',
    extractedText: 'Project Timeline:\n- Phase 1: Requirements gathering (2 weeks)\n- Phase 2: Design and prototyping (3 weeks)\n- Phase 3: Development (8 weeks)\n- Phase 4: Testing and deployment (2 weeks)\n\nKey stakeholders:\n- Product Manager: Sarah Johnson\n- Tech Lead: Mike Chen\n- UI/UX Designer: Emily Davis\n\nNext meeting: Monday 2PM',
    imageUrl: 'https://via.placeholder.com/400x600/E8F4FD/2196F3?text=Meeting+Notes',
    imageFileName: 'meeting-notes-jan15.jpg',
    imageFilePath: 'images/demo-user-1/meeting-notes-jan15.jpg',
    tags: ['meetings', 'project', 'timeline', 'work'],
    ocrEngine: 'tesseract',
    ocrProcessedAt: '2024-12-10T10:30:00Z',
    createdAt: '2024-12-10T10:25:00Z',
    updatedAt: '2024-12-10T10:30:00Z',
    isDeleted: false
  },
  {
    id: 'note-2', 
    userId: 'demo-user-1',
    title: 'Grocery List',
    extractedText: 'Shopping List:\n✓ Milk (2 gallons)\n✓ Bread (whole wheat)\n✓ Eggs (dozen)\n✓ Apples (3 lbs)\n✓ Chicken breast (2 lbs)\n✓ Rice (jasmine)\n✓ Onions (yellow)\n✓ Tomatoes (4 large)\n✓ Yogurt (Greek, vanilla)\n✓ Coffee beans\n\nTotal budget: $75\nStore: Whole Foods\nTime: Saturday 3PM',
    imageUrl: 'https://via.placeholder.com/400x600/F0F8E8/4CAF50?text=Grocery+List',
    imageFileName: 'grocery-list-dec11.jpg',
    imageFilePath: 'images/demo-user-1/grocery-list-dec11.jpg', 
    tags: ['personal', 'shopping', 'food'],
    ocrEngine: 'tesseract',
    ocrProcessedAt: '2024-12-11T14:15:00Z',
    createdAt: '2024-12-11T14:10:00Z',
    updatedAt: '2024-12-11T14:15:00Z',
    isDeleted: false
  },
  {
    id: 'note-3',
    userId: 'demo-user-1', 
    title: 'Recipe - Chocolate Chip Cookies',
    extractedText: 'Ingredients:\n- 2¼ cups all-purpose flour\n- 1 tsp baking soda\n- 1 tsp salt\n- 1 cup butter, softened\n- ¾ cup granulated sugar\n- ¾ cup brown sugar\n- 2 large eggs\n- 2 tsp vanilla extract\n- 2 cups chocolate chips\n\nInstructions:\n1. Preheat oven to 375°F\n2. Mix dry ingredients\n3. Cream butter and sugars\n4. Add eggs and vanilla\n5. Combine wet and dry ingredients\n6. Fold in chocolate chips\n7. Bake 9-11 minutes\n\nMakes: 48 cookies\nPrep time: 15 min\nBake time: 10 min',
    imageUrl: 'https://via.placeholder.com/400x600/FFF3E0/FF9800?text=Cookie+Recipe',
    imageFileName: 'cookie-recipe.jpg',
    imageFilePath: 'images/demo-user-1/cookie-recipe.jpg',
    tags: ['recipes', 'baking', 'desserts', 'personal'],
    ocrEngine: 'google',
    ocrProcessedAt: '2024-12-08T16:45:00Z',
    createdAt: '2024-12-08T16:40:00Z', 
    updatedAt: '2024-12-08T16:45:00Z',
    isDeleted: false
  },
  {
    id: 'note-4',
    userId: 'demo-user-2',
    title: 'Class Schedule - Spring 2024',
    extractedText: 'Monday:\n9:00 AM - Computer Science 301 (Room A102)\n11:00 AM - Database Systems (Room B205)\n2:00 PM - Software Engineering (Room C150)\n\nTuesday:\n10:00 AM - Data Structures Lab (Room D101)\n1:00 PM - Algorithm Analysis (Room A305)\n\nWednesday:\n9:00 AM - Computer Science 301 (Room A102)\n11:00 AM - Database Systems (Room B205) \n3:00 PM - Study Group - Library\n\nThursday:\n10:00 AM - Data Structures Lab (Room D101)\n1:00 PM - Algorithm Analysis (Room A305)\n\nFriday:\n2:00 PM - Software Engineering (Room C150)\n4:00 PM - Office Hours - Prof. Johnson',
    imageUrl: 'https://via.placeholder.com/400x600/E8F5E8/2E7D32?text=Class+Schedule',
    imageFileName: 'spring-schedule-2024.jpg',
    imageFilePath: 'images/demo-user-2/spring-schedule-2024.jpg',
    tags: ['education', 'schedule', 'university', 'important'],
    ocrEngine: 'tesseract',
    ocrProcessedAt: '2024-12-09T09:20:00Z',
    createdAt: '2024-12-09T09:15:00Z',
    updatedAt: '2024-12-09T09:20:00Z',
    isDeleted: false
  },
  {
    id: 'note-5',
    userId: 'demo-user-2',
    title: 'Book Quotes - Inspiration',
    extractedText: '"The only way to do great work is to love what you do." - Steve Jobs\n\n"Innovation distinguishes between a leader and a follower." - Steve Jobs\n\n"Your time is limited, so don\'t waste it living someone else\'s life." - Steve Jobs\n\n"Stay hungry, stay foolish." - Stewart Brand\n\n"The future belongs to those who believe in the beauty of their dreams." - Eleanor Roosevelt\n\n"Success is not final, failure is not fatal: it is the courage to continue that counts." - Winston Churchill',
    imageUrl: 'https://via.placeholder.com/400x600/FFF8E1/FFC107?text=Inspiration',
    imageFileName: 'quotes-inspiration.jpg',
    imageFilePath: 'images/demo-user-2/quotes-inspiration.jpg',
    tags: ['quotes', 'inspiration', 'personal', 'motivation'],
    ocrEngine: 'google',
    ocrProcessedAt: '2024-12-07T20:30:00Z',
    createdAt: '2024-12-07T20:25:00Z',
    updatedAt: '2024-12-07T20:30:00Z',
    isDeleted: false
  },
  {
    id: 'note-6',
    userId: 'demo-user-3',
    title: 'Travel Itinerary - Japan Trip',
    extractedText: 'Japan Trip - March 2024\n\nDay 1-3: Tokyo\n- Shibuya Crossing\n- Tokyo Skytree\n- Senso-ji Temple\n- Tsukiji Fish Market\n- Harajuku District\nHotel: Park Hyatt Tokyo\n\nDay 4-5: Kyoto\n- Fushimi Inari Shrine\n- Bamboo Grove\n- Kiyomizu-dera Temple\n- Gion District\nHotel: The Ritz-Carlton Kyoto\n\nDay 6-7: Osaka\n- Osaka Castle\n- Dotonbori District\n- Universal Studios\n- Kuromon Market\nHotel: Conrad Osaka\n\nFlight: March 15 - March 22\nBudget: $3,500\nJR Pass: 7 days',
    imageUrl: 'https://via.placeholder.com/400x600/E1F5FE/0277BD?text=Japan+Trip',
    imageFileName: 'japan-itinerary-2024.jpg',
    imageFilePath: 'images/demo-user-3/japan-itinerary-2024.jpg',
    tags: ['travel', 'japan', 'vacation', 'itinerary', 'personal'],
    ocrEngine: 'google',
    ocrProcessedAt: '2024-12-05T11:45:00Z',
    createdAt: '2024-12-05T11:40:00Z',
    updatedAt: '2024-12-05T11:45:00Z',
    isDeleted: false
  }
];

// Initialize sample data
function initializeSampleData() {
  // Clear existing data
  mockUsers.clear();
  mockNotes.clear();
  mockImages.clear();
  
  // Load sample users
  sampleUsers.forEach(user => {
    mockUsers.set(user.uid, user);
  });
  
  // Load sample notes
  sampleNotes.forEach(note => {
    mockNotes.set(note.id, note);
  });
  
  console.log(`📊 Sample data loaded: ${mockUsers.size} users, ${mockNotes.size} notes`);
}

// Mock Notes Service
export class MockNotesService {
  async getUserNotes(userId, options = {}) {
    const { page = 1, limit = 10, sortBy = 'updatedAt', sortOrder = 'desc', tags, search } = options;
    
    let userNotes = Array.from(mockNotes.values())
      .filter(note => note.userId === userId && !note.isDeleted);
    
    // Apply tag filter
    if (tags && tags.length > 0) {
      userNotes = userNotes.filter(note => 
        note.tags.some(tag => tags.includes(tag))
      );
    }
    
    // Apply search filter
    if (search) {
      const searchTerm = search.toLowerCase();
      userNotes = userNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm) ||
        note.extractedText.toLowerCase().includes(searchTerm) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }
    
    // Sort notes
    userNotes.sort((a, b) => {
      const aValue = new Date(a[sortBy]);
      const bValue = new Date(b[sortBy]);
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
    
    // Pagination
    const total = userNotes.length;
    const startIndex = (page - 1) * limit;
    const paginatedNotes = userNotes.slice(startIndex, startIndex + limit);
    
    return {
      notes: paginatedNotes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      }
    };
  }
  
  async getNoteById(noteId, userId) {
    const note = mockNotes.get(noteId);
    if (!note || note.isDeleted) {
      throw new Error('Note not found');
    }
    if (note.userId !== userId) {
      throw new Error('Access denied');
    }
    return note;
  }
  
  async createNote(noteData, userId) {
    const noteId = `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();
    
    const note = {
      id: noteId,
      ...noteData,
      userId,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };
    
    mockNotes.set(noteId, note);
    return note;
  }
  
  async updateNote(noteId, updateData, userId) {
    const note = await this.getNoteById(noteId, userId);
    
    const updatedNote = {
      ...note,
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    
    mockNotes.set(noteId, updatedNote);
    return updatedNote;
  }
  
  async deleteNote(noteId, userId) {
    const note = await this.getNoteById(noteId, userId);
    
    const updatedNote = {
      ...note,
      isDeleted: true,
      deletedAt: new Date().toISOString(),
    };
    
    mockNotes.set(noteId, updatedNote);
    return true;
  }
  
  async getUserNoteStats(userId) {
    const userNotes = Array.from(mockNotes.values())
      .filter(note => note.userId === userId);
    
    const activeNotes = userNotes.filter(note => !note.isDeleted).length;
    const deletedNotes = userNotes.filter(note => note.isDeleted).length;
    const notesWithImages = userNotes.filter(note => note.imageUrl && !note.isDeleted).length;
    
    // Count tags
    const tagCounts = {};
    userNotes.forEach(note => {
      if (!note.isDeleted && note.tags) {
        note.tags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });
    
    return {
      totalNotes: userNotes.length,
      activeNotes,
      deletedNotes,
      notesWithImages,
      tagStats: {
        uniqueTags: Object.keys(tagCounts).length,
        tagCounts,
      }
    };
  }
}

// Mock Auth Service  
export class MockAuthService {
  async getUser(uid) {
    const user = mockUsers.get(uid);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
  
  async updateUser(uid, updateData) {
    const user = mockUsers.get(uid);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = { ...user, ...updateData };
    mockUsers.set(uid, updatedUser);
    return updatedUser;
  }
}

// Export sample data getters
export const getSampleUsers = () => Array.from(mockUsers.values());
export const getSampleNotes = () => Array.from(mockNotes.values());
export const getAllSampleData = () => ({
  users: getSampleUsers(),
  notes: getSampleNotes(),
  stats: {
    totalUsers: mockUsers.size,
    totalNotes: mockNotes.size,
    activeNotes: Array.from(mockNotes.values()).filter(note => !note.isDeleted).length
  }
});

// Initialize sample data on module load
initializeSampleData();

export default {
  MockNotesService,
  MockAuthService,
  getSampleUsers,
  getSampleNotes, 
  getAllSampleData,
  initializeSampleData
};
