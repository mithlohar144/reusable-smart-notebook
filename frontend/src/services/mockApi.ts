import { Note, PaginatedResponse, ApiResponse, User, UserStats, DashboardData, HealthStatus, DatabaseStats } from './api';

// Mock data generators
const generateMockNote = (id: string, overrides: Partial<Note> = {}): Note => {
  const titles = [
    'Weekly Team Meeting Notes',
    'Project Requirements Document',
    'Market Research Findings',
    'Technical Architecture Overview',
    'Client Feedback Summary',
    'Product Roadmap Q1 2024',
    'Budget Planning Discussion',
    'User Experience Research',
    'Security Assessment Report',
    'Performance Optimization Plan',
    'Database Migration Strategy',
    'API Documentation Update',
    'Code Review Guidelines',
    'Testing Strategy Document',
    'Deployment Checklist'
  ];

  const content = [
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
    'Detailed analysis of market trends and competitor landscape. Key findings include increased demand for mobile solutions and growing emphasis on user experience design.',
    'Technical requirements for the new platform include scalable architecture, real-time data processing, and comprehensive security measures. Implementation timeline spans 6 months.',
    'Client provided positive feedback on the initial prototype. Requested additional features including dark mode, advanced search functionality, and integration with third-party services.',
    'Q1 roadmap focuses on core feature development, user onboarding improvements, and performance optimizations. Key milestones include beta release and user feedback integration.',
    'Budget allocation covers development resources, infrastructure costs, and marketing initiatives. Total estimated cost is within approved limits with 15% contingency buffer.',
    'User research revealed preferences for intuitive navigation, quick access to frequently used features, and customizable dashboard layouts. Recommendations include design system updates.',
    'Security audit identified several areas for improvement including authentication mechanisms, data encryption standards, and access control policies. Immediate action items prioritized.',
    'Performance analysis shows opportunities for optimization in database queries, caching strategies, and frontend loading times. Expected improvement of 40% in response times.',
    'Migration plan includes data backup procedures, rollback strategies, and testing protocols. Scheduled for low-traffic hours with minimal user impact expected.'
  ];

  const categories = ['work', 'personal', 'education', 'research', 'idea'];
  const priorities = ['urgent', 'high', 'medium', 'low'];
  const statuses = ['active', 'archived', 'draft'];
  const tags = ['important', 'meeting', 'project', 'research', 'planning', 'review', 'urgent', 'followup', 'idea', 'documentation'];

  const baseDate = new Date();
  const createdAt = new Date(baseDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000); // Within last 30 days

  return {
    _id: id,
    userId: 'demo-user-1',
    firebaseUid: 'demo-firebase-uid',
    title: titles[Math.floor(Math.random() * titles.length)],
    extractedText: content[Math.floor(Math.random() * content.length)],
    originalText: content[Math.floor(Math.random() * content.length)],
    summary: 'Summary of the key points and action items from the document.',
    tags: tags.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 4) + 1),
    category: categories[Math.floor(Math.random() * categories.length)],
    priority: priorities[Math.floor(Math.random() * priorities.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    images: [],
    ocr: {
      engine: 'tesseract',
      confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
      language: 'en',
      processedAt: createdAt,
      processingTime: Math.floor(Math.random() * 5000) + 1000 // 1-6 seconds
    },
    metadata: {
      wordCount: Math.floor(Math.random() * 500) + 50,
      characterCount: Math.floor(Math.random() * 3000) + 300,
      readingTime: Math.floor(Math.random() * 10) + 1,
      lastEditedAt: new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000),
      version: 1
    },
    favorites: {
      isFavorite: Math.random() > 0.7, // 30% chance of being favorite
      favoritedAt: Math.random() > 0.7 ? new Date() : undefined
    },
    reminders: [],
    createdAt,
    updatedAt: new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000),
    ...overrides
  };
};

// Generate mock notes
const mockNotes: Note[] = Array.from({ length: 25 }, (_, index) => 
  generateMockNote(`mock-note-${index + 1}`)
);

// Mock API implementation
export const mockApiService = {
  // Health and status
  getHealth: (): Promise<HealthStatus> => {
    return Promise.resolve({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: 'development',
      firebase: true,
      mongodb: {
        connected: true,
        readyState: 1,
        database: 'smart-notebook-dev'
      },
      ocrEngines: ['tesseract', 'google-vision']
    });
  },

  getDatabaseStats: (): Promise<DatabaseStats> => {
    return Promise.resolve({
      success: true,
      message: 'Database statistics retrieved successfully',
      database: {
        name: 'smart-notebook-dev',
        connected: true
      },
      statistics: {
        users: 5,
        notes: mockNotes.length
      },
      endpoints: {
        allUsers: '/db-data/users',
        allNotes: '/db-data/notes',
        userNotes: '/db-data/users/:firebaseUid/notes',
        userStats: '/db-data/users/:firebaseUid/stats'
      }
    });
  },

  // Users
  getUsers: (): Promise<ApiResponse<User[]>> => {
    return Promise.resolve({
      success: true,
      data: [] // Mock users data could be added here
    });
  },

  getUserStats: (firebaseUid: string): Promise<ApiResponse<UserStats>> => {
    return Promise.resolve({
      success: true,
      data: {
        user: {
          notesCount: mockNotes.length,
          ocrProcessed: 150,
          storageUsed: 1024 * 1024 * 50, // 50MB
          memberSince: new Date('2024-01-01'),
          lastActive: new Date()
        },
        notes: {
          totalNotes: mockNotes.length,
          activeNotes: mockNotes.filter(n => n.status === 'active').length,
          archivedNotes: mockNotes.filter(n => n.status === 'archived').length,
          favoriteNotes: mockNotes.filter(n => n.favorites.isFavorite).length,
          totalWords: mockNotes.reduce((sum, note) => sum + note.metadata.wordCount, 0),
          avgConfidence: mockNotes.reduce((sum, note) => sum + note.ocr.confidence, 0) / mockNotes.length
        }
      }
    });
  },

  getUserDashboard: (firebaseUid: string): Promise<ApiResponse<DashboardData>> => {
    const recentNotes = mockNotes.slice(0, 5);
    const favoriteNotes = mockNotes.filter(n => n.favorites.isFavorite).slice(0, 5);
    
    return Promise.resolve({
      success: true,
      data: {
        recentNotes,
        favoriteNotes,
        categoryStats: [
          { _id: 'work', count: 10 },
          { _id: 'personal', count: 7 },
          { _id: 'education', count: 5 },
          { _id: 'research', count: 3 }
        ],
        tagStats: [
          { _id: 'important', count: 8 },
          { _id: 'meeting', count: 6 },
          { _id: 'project', count: 5 },
          { _id: 'urgent', count: 4 }
        ],
        userStats: {
          user: {
            notesCount: mockNotes.length,
            ocrProcessed: 150,
            storageUsed: 1024 * 1024 * 50,
            memberSince: new Date('2024-01-01'),
            lastActive: new Date()
          },
          notes: {
            totalNotes: mockNotes.length,
            activeNotes: mockNotes.filter(n => n.status === 'active').length,
            archivedNotes: mockNotes.filter(n => n.status === 'archived').length,
            favoriteNotes: mockNotes.filter(n => n.favorites.isFavorite).length,
            totalWords: mockNotes.reduce((sum, note) => sum + note.metadata.wordCount, 0),
            avgConfidence: mockNotes.reduce((sum, note) => sum + note.ocr.confidence, 0) / mockNotes.length
          }
        }
      }
    });
  },

  // Notes
  getAllNotes: (params?: {
    limit?: number;
    category?: string;
    priority?: string;
    search?: string;
  }): Promise<ApiResponse<Note[]>> => {
    let filteredNotes = [...mockNotes];

    if (params?.category) {
      filteredNotes = filteredNotes.filter(note => note.category === params.category);
    }

    if (params?.priority) {
      filteredNotes = filteredNotes.filter(note => note.priority === params.priority);
    }

    if (params?.search) {
      const searchTerm = params.search.toLowerCase();
      filteredNotes = filteredNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm) ||
        note.extractedText.toLowerCase().includes(searchTerm)
      );
    }

    if (params?.limit) {
      filteredNotes = filteredNotes.slice(0, params.limit);
    }

    return Promise.resolve({
      success: true,
      data: filteredNotes
    });
  },

  getUserNotes: (
    firebaseUid: string,
    params?: {
      page?: number;
      limit?: number;
      search?: string;
      tags?: string;
      category?: string;
      priority?: string;
      favorites?: boolean;
    }
  ): Promise<PaginatedResponse<Note>> => {
    let filteredNotes = [...mockNotes];

    // Apply filters
    if (params?.category) {
      filteredNotes = filteredNotes.filter(note => note.category === params.category);
    }

    if (params?.priority) {
      filteredNotes = filteredNotes.filter(note => note.priority === params.priority);
    }

    if (params?.favorites) {
      filteredNotes = filteredNotes.filter(note => note.favorites.isFavorite);
    }

    if (params?.search) {
      const searchTerm = params.search.toLowerCase();
      filteredNotes = filteredNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm) ||
        note.extractedText.toLowerCase().includes(searchTerm) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    // Pagination
    const page = params?.page || 1;
    const limit = params?.limit || 12;
    const total = filteredNotes.length;
    const pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedNotes = filteredNotes.slice(start, end);

    return new Promise((resolve) => {
      // Simulate network delay
      setTimeout(() => {
        resolve({
          success: true,
          data: paginatedNotes,
          pagination: {
            current: page,
            pages,
            total,
            hasNext: page < pages,
            hasPrev: page > 1
          }
        });
      }, 300); // 300ms delay
    });
  },

  getNoteById: (noteId: string): Promise<ApiResponse<Note>> => {
    const note = mockNotes.find(n => n._id === noteId);
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (note) {
          resolve({
            success: true,
            data: note
          });
        } else {
          reject({
            success: false,
            error: 'Note not found'
          });
        }
      }, 200);
    });
  },

  createNote: (noteData: Partial<Note>): Promise<ApiResponse<Note>> => {
    const newNote = generateMockNote(`mock-note-${mockNotes.length + 1}`, {
      ...noteData,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    mockNotes.unshift(newNote);

    return Promise.resolve({
      success: true,
      data: newNote,
      message: 'Note created successfully'
    });
  },

  updateNote: (noteId: string, noteData: Partial<Note>): Promise<ApiResponse<Note>> => {
    const noteIndex = mockNotes.findIndex(n => n._id === noteId);
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (noteIndex !== -1) {
          mockNotes[noteIndex] = {
            ...mockNotes[noteIndex],
            ...noteData,
            updatedAt: new Date()
          };
          
          resolve({
            success: true,
            data: mockNotes[noteIndex],
            message: 'Note updated successfully'
          });
        } else {
          reject({
            success: false,
            error: 'Note not found'
          });
        }
      }, 200);
    });
  },

  deleteNote: (noteId: string): Promise<ApiResponse<void>> => {
    const noteIndex = mockNotes.findIndex(n => n._id === noteId);
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (noteIndex !== -1) {
          mockNotes.splice(noteIndex, 1);
          resolve({
            success: true,
            data: undefined,
            message: 'Note deleted successfully'
          });
        } else {
          reject({
            success: false,
            error: 'Note not found'
          });
        }
      }, 200);
    });
  },

  searchNotes: (query: string, params?: {
    limit?: number;
    category?: string;
  }): Promise<ApiResponse<Note[]>> => {
    const searchTerm = query.toLowerCase();
    let results = mockNotes.filter(note => 
      note.title.toLowerCase().includes(searchTerm) ||
      note.extractedText.toLowerCase().includes(searchTerm) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchTerm))
    );

    if (params?.category) {
      results = results.filter(note => note.category === params.category);
    }

    if (params?.limit) {
      results = results.slice(0, params.limit);
    }

    return Promise.resolve({
      success: true,
      data: results
    });
  },

  // OCR
  processOCR: (formData: FormData): Promise<ApiResponse<any>> => {
    return new Promise((resolve) => {
      // Simulate OCR processing time
      setTimeout(() => {
        const mockResults = [
          "This is extracted text from your uploaded image. The OCR engine has successfully identified and converted the visual text content into editable digital text.",
          "Invoice #INV-2024-001\n\nDate: January 15, 2024\nDue: February 15, 2024\n\nBill To:\nJohn Smith\n123 Main Street\nAnytown, ST 12345\n\nAmount Due: $1,250.00",
          "Meeting Notes:\n\n• Project deadline: March 15th\n• Budget approved: $50,000\n• Team members assigned\n• Next review: Weekly standup",
          "Recipe: Chocolate Chip Cookies\n\nIngredients:\n- 2¼ cups all-purpose flour\n- 1 tsp baking soda\n- 1 tsp salt\n- 1 cup butter, softened"
        ];

        const randomText = mockResults[Math.floor(Math.random() * mockResults.length)];
        
        resolve({
          success: true,
          data: {
            extractedText: randomText,
            confidence: Math.floor(Math.random() * 20) + 80,
            language: 'en',
            processingTime: Math.floor(Math.random() * 3000) + 2000
          },
          message: 'OCR processing completed successfully'
        });
      }, 2500);
    });
  },

  getOCRStatus: (): Promise<ApiResponse<any>> => {
    return Promise.resolve({
      success: true,
      data: {
        engine: 'tesseract',
        version: '4.1.1',
        supportedLanguages: ['en', 'es', 'fr', 'de'],
        status: 'ready'
      }
    });
  }
};
