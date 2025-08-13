import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface User {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  emailVerified: boolean;
  preferences: {
    theme: string;
    language: string;
    ocrEngine: string;
    autoSaveNotes: boolean;
    notificationSettings: {
      email: boolean;
      push: boolean;
    };
  };
  subscription: {
    plan: string;
    status: string;
    expiresAt?: Date;
  };
  usage: {
    ocrProcessed: number;
    storageUsed: number;
    notesCount: number;
    lastActive: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  _id: string;
  userId: string;
  firebaseUid: string;
  title: string;
  extractedText: string;
  originalText?: string;
  summary?: string;
  tags: string[];
  category: string;
  priority: string;
  status: string;
  images?: Array<{
    originalUrl: string;
    thumbnailUrl?: string;
    storageUrl: string;
    fileName: string;
    fileSize: number;
    dimensions?: {
      width: number;
      height: number;
    };
    uploadedAt: Date;
  }>;
  ocr: {
    engine: string;
    confidence: number;
    language: string;
    processedAt: Date;
    processingTime: number;
  };
  metadata: {
    wordCount: number;
    characterCount: number;
    readingTime: number;
    lastEditedAt: Date;
    version: number;
  };
  favorites: {
    isFavorite: boolean;
    favoritedAt?: Date;
  };
  reminders: Array<{
    title: string;
    reminderAt: Date;
    isCompleted: boolean;
    createdAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    current: number;
    pages: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface HealthStatus {
  status: string;
  timestamp: string;
  environment: string;
  firebase: boolean;
  mongodb: {
    connected: boolean;
    readyState: number;
    database: string;
  };
  ocrEngines: string[];
}

export interface DatabaseStats {
  success: boolean;
  message: string;
  database: {
    name: string;
    connected: boolean;
  };
  statistics: {
    users: number;
    notes: number;
  };
  endpoints: {
    allUsers: string;
    allNotes: string;
    userNotes: string;
    userStats: string;
  };
}

export interface UserStats {
  user: {
    notesCount: number;
    ocrProcessed: number;
    storageUsed: number;
    memberSince: Date;
    lastActive: Date;
  };
  notes: {
    totalNotes: number;
    activeNotes: number;
    archivedNotes: number;
    favoriteNotes: number;
    totalWords: number;
    avgConfidence: number;
  };
}

export interface DashboardData {
  recentNotes: Note[];
  favoriteNotes: Note[];
  categoryStats: Array<{ _id: string; count: number }>;
  tagStats: Array<{ _id: string; count: number }>;
  userStats: UserStats;
}

// API Functions
export const apiService = {
  // Health and status
  getHealth: (): Promise<HealthStatus> =>
    api.get('/health').then(response => response.data),

  getDatabaseStats: (): Promise<DatabaseStats> =>
    api.get('/db-data').then(response => response.data),

  // Users
  getUsers: (): Promise<ApiResponse<User[]>> =>
    api.get('/db-data/users').then(response => response.data),

  getUserStats: (firebaseUid: string): Promise<ApiResponse<UserStats>> =>
    api.get(`/db-data/users/${firebaseUid}/stats`).then(response => response.data),

  getUserDashboard: (firebaseUid: string): Promise<ApiResponse<DashboardData>> =>
    api.get(`/db-data/users/${firebaseUid}/dashboard`).then(response => response.data),

  // Notes
  getAllNotes: (params?: {
    limit?: number;
    category?: string;
    priority?: string;
    search?: string;
  }): Promise<ApiResponse<Note[]>> =>
    api.get('/db-data/notes', { params }).then(response => response.data),

  getUserNotes: (
    firebaseUid: string,
    params?: {
      page?: number;
      limit?: number;
      search?: string;
      tags?: string;
      category?: string;
      favorites?: boolean;
    }
  ): Promise<PaginatedResponse<Note>> =>
    api.get(`/db-data/users/${firebaseUid}/notes`, { params }).then(response => response.data),

  getNoteById: (noteId: string): Promise<ApiResponse<Note>> =>
    api.get(`/db-data/notes/${noteId}`).then(response => response.data),

  createNote: (noteData: Partial<Note>): Promise<ApiResponse<Note>> =>
    api.post('/api/notes', noteData).then(response => response.data),

  updateNote: (noteId: string, noteData: Partial<Note>): Promise<ApiResponse<Note>> =>
    api.put(`/api/notes/${noteId}`, noteData).then(response => response.data),

  deleteNote: (noteId: string): Promise<ApiResponse<void>> =>
    api.delete(`/api/notes/${noteId}`).then(response => response.data),

  searchNotes: (query: string, params?: {
    limit?: number;
    category?: string;
  }): Promise<ApiResponse<Note[]>> =>
    api.get('/api/notes/search', { params: { q: query, ...params } }).then(response => response.data),

  // OCR
  processOCR: (formData: FormData): Promise<ApiResponse<any>> =>
    api.post('/api/ocr', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then(response => response.data),

  getOCRStatus: (): Promise<ApiResponse<any>> =>
    api.get('/api/ocr/status').then(response => response.data),
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
