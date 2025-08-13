import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  firebaseUid: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  extractedText: {
    type: String,
    required: true,
    maxlength: 10000
  },
  originalText: {
    type: String,
    default: '',
    maxlength: 10000
  },
  summary: {
    type: String,
    default: '',
    maxlength: 500
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 50
  }],
  category: {
    type: String,
    enum: ['work', 'personal', 'education', 'research', 'meeting', 'idea', 'other'],
    default: 'other'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'archived', 'deleted'],
    default: 'active'
  },
  images: [{
    originalUrl: String,
    thumbnailUrl: String,
    storageUrl: String,
    fileName: String,
    fileSize: Number,
    dimensions: {
      width: Number,
      height: Number
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  ocr: {
    engine: {
      type: String,
      enum: ['tesseract', 'google-vision', 'manual'],
      default: 'tesseract'
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    language: {
      type: String,
      default: 'eng'
    },
    processedAt: {
      type: Date,
      default: Date.now
    },
    processingTime: {
      type: Number,
      default: 0
    }
  },
  metadata: {
    wordCount: {
      type: Number,
      default: 0
    },
    characterCount: {
      type: Number,
      default: 0
    },
    readingTime: {
      type: Number,
      default: 0
    },
    lastEditedAt: {
      type: Date,
      default: Date.now
    },
    version: {
      type: Number,
      default: 1
    }
  },
  sharing: {
    isPublic: {
      type: Boolean,
      default: false
    },
    shareToken: {
      type: String,
      default: null
    },
    sharedWith: [{
      email: String,
      permission: {
        type: String,
        enum: ['read', 'edit'],
        default: 'read'
      },
      sharedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  reminders: [{
    title: String,
    reminderAt: Date,
    isCompleted: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  favorites: {
    isFavorite: {
      type: Boolean,
      default: false
    },
    favoritedAt: {
      type: Date,
      default: null
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
noteSchema.index({ userId: 1, createdAt: -1 });
noteSchema.index({ firebaseUid: 1, createdAt: -1 });
noteSchema.index({ status: 1 });
noteSchema.index({ tags: 1 });
noteSchema.index({ category: 1 });
noteSchema.index({ 'favorites.isFavorite': 1 });
noteSchema.index({ title: 'text', extractedText: 'text' }); // Text search index

// Virtual for formatted creation date
noteSchema.virtual('createdAtFormatted').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Virtual for reading time calculation
noteSchema.virtual('estimatedReadingTime').get(function() {
  const wordsPerMinute = 200;
  const words = this.extractedText.split(' ').length;
  return Math.ceil(words / wordsPerMinute);
});

// Pre-save middleware
noteSchema.pre('save', function(next) {
  // Update metadata
  this.metadata.wordCount = this.extractedText.split(' ').length;
  this.metadata.characterCount = this.extractedText.length;
  this.metadata.readingTime = Math.ceil(this.metadata.wordCount / 200);
  this.metadata.lastEditedAt = new Date();
  this.updatedAt = new Date();
  
  // Increment version if text changed
  if (this.isModified('extractedText') && !this.isNew) {
    this.metadata.version += 1;
  }
  
  next();
});

// Instance methods
noteSchema.methods.addTag = function(tag) {
  const normalizedTag = tag.toLowerCase().trim();
  if (!this.tags.includes(normalizedTag)) {
    this.tags.push(normalizedTag);
  }
  return this.save();
};

noteSchema.methods.removeTag = function(tag) {
  const normalizedTag = tag.toLowerCase().trim();
  this.tags = this.tags.filter(t => t !== normalizedTag);
  return this.save();
};

noteSchema.methods.toggleFavorite = function() {
  this.favorites.isFavorite = !this.favorites.isFavorite;
  this.favorites.favoritedAt = this.favorites.isFavorite ? new Date() : null;
  return this.save();
};

noteSchema.methods.archive = function() {
  this.status = 'archived';
  return this.save();
};

noteSchema.methods.restore = function() {
  this.status = 'active';
  return this.save();
};

noteSchema.methods.softDelete = function() {
  this.status = 'deleted';
  return this.save();
};

// Static methods
noteSchema.statics.findByUser = function(userId, options = {}) {
  const query = this.find({ 
    userId,
    status: options.includeArchived ? { $in: ['active', 'archived'] } : 'active'
  });
  
  if (options.tags && options.tags.length > 0) {
    query.where('tags').in(options.tags);
  }
  
  if (options.category) {
    query.where('category').equals(options.category);
  }
  
  if (options.favorites) {
    query.where('favorites.isFavorite').equals(true);
  }
  
  return query.sort({ createdAt: -1 });
};

noteSchema.statics.searchNotes = function(userId, searchTerm, options = {}) {
  const query = this.find({
    userId,
    status: 'active',
    $or: [
      { title: new RegExp(searchTerm, 'i') },
      { extractedText: new RegExp(searchTerm, 'i') },
      { tags: new RegExp(searchTerm, 'i') }
    ]
  });
  
  if (options.limit) {
    query.limit(options.limit);
  }
  
  return query.sort({ createdAt: -1 });
};

noteSchema.statics.getUserStats = function(userId) {
  return this.aggregate([
    { $match: { userId, status: { $ne: 'deleted' } } },
    {
      $group: {
        _id: null,
        totalNotes: { $sum: 1 },
        activeNotes: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        archivedNotes: {
          $sum: { $cond: [{ $eq: ['$status', 'archived'] }, 1, 0] }
        },
        favoriteNotes: {
          $sum: { $cond: ['$favorites.isFavorite', 1, 0] }
        },
        totalWords: { $sum: '$metadata.wordCount' },
        avgConfidence: { $avg: '$ocr.confidence' }
      }
    }
  ]);
};

const Note = mongoose.model('Note', noteSchema);

export default Note;
