import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  displayName: {
    type: String,
    required: true,
    trim: true
  },
  photoURL: {
    type: String,
    default: null
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'auto'
    },
    language: {
      type: String,
      default: 'en'
    },
    ocrEngine: {
      type: String,
      enum: ['tesseract', 'google-vision'],
      default: 'tesseract'
    },
    autoSaveNotes: {
      type: Boolean,
      default: true
    },
    notificationSettings: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      }
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'premium', 'pro'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'cancelled', 'expired'],
      default: 'active'
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },
  usage: {
    ocrProcessed: {
      type: Number,
      default: 0
    },
    storageUsed: {
      type: Number,
      default: 0
    },
    notesCount: {
      type: Number,
      default: 0
    },
    lastActive: {
      type: Date,
      default: Date.now
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLoginAt: {
    type: Date,
    default: Date.now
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
userSchema.index({ email: 1 });
userSchema.index({ firebaseUid: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'usage.lastActive': -1 });

// Virtual for full user stats
userSchema.virtual('stats').get(function() {
  return {
    notesCount: this.usage.notesCount,
    ocrProcessed: this.usage.ocrProcessed,
    storageUsed: this.usage.storageUsed,
    memberSince: this.createdAt,
    lastActive: this.usage.lastActive
  };
});

// Pre-save middleware to update timestamps
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance methods
userSchema.methods.updateLastActive = function() {
  this.usage.lastActive = new Date();
  this.lastLoginAt = new Date();
  return this.save();
};

userSchema.methods.incrementOcrUsage = function() {
  this.usage.ocrProcessed += 1;
  return this.save();
};

userSchema.methods.incrementNotesCount = function() {
  this.usage.notesCount += 1;
  return this.save();
};

userSchema.methods.decrementNotesCount = function() {
  if (this.usage.notesCount > 0) {
    this.usage.notesCount -= 1;
  }
  return this.save();
};

// Static methods
userSchema.statics.findByFirebaseUid = function(uid) {
  return this.findOne({ firebaseUid: uid });
};

userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

const User = mongoose.model('User', userSchema);

export default User;
