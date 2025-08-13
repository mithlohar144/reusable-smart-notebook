import User from '../models/User.js';
import Note from '../models/Note.js';

export class MongoDBService {
  // User operations
  async createUser(userData) {
    try {
      const user = new User(userData);
      await user.save();
      return user;
    } catch (error) {
      if (error.code === 11000) {
        // Duplicate key error
        const field = Object.keys(error.keyPattern)[0];
        throw new Error(`User with this ${field} already exists`);
      }
      throw error;
    }
  }

  async findUserByFirebaseUid(firebaseUid) {
    return await User.findByFirebaseUid(firebaseUid);
  }

  async findUserByEmail(email) {
    return await User.findByEmail(email);
  }

  async updateUser(firebaseUid, updateData) {
    return await User.findOneAndUpdate(
      { firebaseUid },
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  async getUserStats(firebaseUid) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');
    
    const noteStats = await Note.getUserStats(user._id.toString());
    return {
      user: user.stats,
      notes: noteStats[0] || {
        totalNotes: 0,
        activeNotes: 0,
        archivedNotes: 0,
        favoriteNotes: 0,
        totalWords: 0,
        avgConfidence: 0
      }
    };
  }

  async deleteUser(firebaseUid) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');
    
    // Delete all user's notes first
    await Note.deleteMany({ userId: user._id.toString() });
    
    // Delete the user
    return await User.deleteOne({ firebaseUid });
  }

  // Note operations
  async createNote(noteData) {
    try {
      // Find user to get their ObjectId
      const user = await User.findByFirebaseUid(noteData.firebaseUid);
      if (!user) {
        throw new Error('User not found');
      }

      const note = new Note({
        ...noteData,
        userId: user._id.toString()
      });
      
      await note.save();
      
      // Update user's notes count
      await user.incrementNotesCount();
      
      return note;
    } catch (error) {
      throw error;
    }
  }

  async findNoteById(noteId, firebaseUid) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    return await Note.findOne({
      _id: noteId,
      userId: user._id.toString(),
      status: { $ne: 'deleted' }
    });
  }

  async getUserNotes(firebaseUid, options = {}) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const {
      page = 1,
      limit = 10,
      search,
      tags,
      category,
      favorites,
      includeArchived = false
    } = options;

    let query = Note.find({
      userId: user._id.toString(),
      status: includeArchived ? { $in: ['active', 'archived'] } : 'active'
    });

    // Apply filters
    if (search) {
      query = query.find({
        $or: [
          { title: new RegExp(search, 'i') },
          { extractedText: new RegExp(search, 'i') },
          { tags: new RegExp(search, 'i') }
        ]
      });
    }

    if (tags && tags.length > 0) {
      query = query.where('tags').in(tags);
    }

    if (category) {
      query = query.where('category').equals(category);
    }

    if (favorites) {
      query = query.where('favorites.isFavorite').equals(true);
    }

    // Get total count for pagination
    const total = await Note.countDocuments(query.getQuery());
    
    // Apply pagination and sorting
    const notes = await query
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .exec();

    return {
      notes,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    };
  }

  async updateNote(noteId, firebaseUid, updateData) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const note = await Note.findOneAndUpdate(
      {
        _id: noteId,
        userId: user._id.toString(),
        status: { $ne: 'deleted' }
      },
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!note) throw new Error('Note not found');
    return note;
  }

  async deleteNote(noteId, firebaseUid, permanent = false) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    if (permanent) {
      const note = await Note.findOneAndDelete({
        _id: noteId,
        userId: user._id.toString()
      });
      
      if (note) {
        await user.decrementNotesCount();
      }
      
      return note;
    } else {
      // Soft delete
      const note = await Note.findOneAndUpdate(
        {
          _id: noteId,
          userId: user._id.toString(),
          status: { $ne: 'deleted' }
        },
        { status: 'deleted', updatedAt: new Date() },
        { new: true }
      );

      if (!note) throw new Error('Note not found');
      return note;
    }
  }

  async bulkDeleteNotes(noteIds, firebaseUid, permanent = false) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const query = {
      _id: { $in: noteIds },
      userId: user._id.toString()
    };

    if (permanent) {
      const result = await Note.deleteMany(query);
      if (result.deletedCount > 0) {
        // Update user's notes count
        user.usage.notesCount = Math.max(0, user.usage.notesCount - result.deletedCount);
        await user.save();
      }
      return result;
    } else {
      // Soft delete
      const result = await Note.updateMany(
        { ...query, status: { $ne: 'deleted' } },
        { status: 'deleted', updatedAt: new Date() }
      );
      return result;
    }
  }

  async searchNotes(firebaseUid, searchTerm, options = {}) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    return await Note.searchNotes(user._id.toString(), searchTerm, options);
  }

  async toggleNoteFavorite(noteId, firebaseUid) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const note = await Note.findOne({
      _id: noteId,
      userId: user._id.toString(),
      status: { $ne: 'deleted' }
    });

    if (!note) throw new Error('Note not found');
    
    return await note.toggleFavorite();
  }

  async addTagToNote(noteId, firebaseUid, tag) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const note = await Note.findOne({
      _id: noteId,
      userId: user._id.toString(),
      status: { $ne: 'deleted' }
    });

    if (!note) throw new Error('Note not found');
    
    return await note.addTag(tag);
  }

  async removeTagFromNote(noteId, firebaseUid, tag) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const note = await Note.findOne({
      _id: noteId,
      userId: user._id.toString(),
      status: { $ne: 'deleted' }
    });

    if (!note) throw new Error('Note not found');
    
    return await note.removeTag(tag);
  }

  // Analytics and statistics
  async getDashboardData(firebaseUid) {
    const user = await User.findByFirebaseUid(firebaseUid);
    if (!user) throw new Error('User not found');

    const userId = user._id.toString();
    
    // Get recent notes
    const recentNotes = await Note.find({
      userId,
      status: 'active'
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('title createdAt category tags');

    // Get favorite notes
    const favoriteNotes = await Note.find({
      userId,
      status: 'active',
      'favorites.isFavorite': true
    })
    .sort({ 'favorites.favoritedAt': -1 })
    .limit(5)
    .select('title createdAt category');

    // Get notes by category
    const categoryStats = await Note.aggregate([
      { $match: { userId, status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get popular tags
    const tagStats = await Note.aggregate([
      { $match: { userId, status: 'active' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    return {
      recentNotes,
      favoriteNotes,
      categoryStats,
      tagStats,
      userStats: await this.getUserStats(firebaseUid)
    };
  }
}

export default new MongoDBService();
