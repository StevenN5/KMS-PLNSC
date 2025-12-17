// models/Activity.js
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  action: {
    type: String,
    required: true,
    enum: ['Viewed', 'Downloaded', 'Uploaded', 'Completed', 'Created', 'Deleted'],
    index: true
  },
  document: {
    type: String,
    required: true,
    trim: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    index: true
  },
  type: {
    type: String,
    enum: ['document', 'exam', 'category', 'user', 'system'],
    default: 'document'
  },
  category: {
    type: String,
    trim: true
  },
  icon: {
    type: String,
    default: '📄'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ createdAt: -1 });
activitySchema.index({ action: 1, createdAt: -1 });
activitySchema.index({ documentId: 1, createdAt: -1 });
activitySchema.index({ type: 1, createdAt: -1 });

// Virtual for formatted date
activitySchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

// Virtual for time ago
activitySchema.virtual('timeAgo').get(function() {
  const seconds = Math.floor((new Date() - this.createdAt) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' tahun lalu';
  
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' bulan lalu';
  
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' hari lalu';
  
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' jam lalu';
  
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' menit lalu';
  
  return Math.floor(seconds) + ' detik lalu';
});

// Static method to get recent activities
activitySchema.statics.getRecentActivities = function(userId, limit = 10) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate({
      path: 'documentId',
      select: 'title category fileType description',
      populate: {
        path: 'category',
        select: 'name description'
      }
    })
    .lean();
};

// Static method to get user document views
activitySchema.statics.getUserDocumentViews = function(userId, limit = 20) {
  return this.find({ 
    user: userId, 
    action: 'Viewed',
    documentId: { $exists: true }
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate({
      path: 'documentId',
      select: 'title category fileType fileSize description uploader viewCount',
      populate: [
        {
          path: 'category',
          select: 'name description'
        },
        {
          path: 'uploader',
          select: 'username name'
        }
      ]
    })
    .lean();
};

// Static method to get document view stats
activitySchema.statics.getDocumentViewStats = function(documentId, days = 30) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        documentId: new mongoose.Types.ObjectId(documentId),
        action: 'Viewed',
        createdAt: { $gte: date }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
        },
        views: { $sum: 1 },
        uniqueUsers: { $addToSet: "$user" }
      }
    },
    {
      $project: {
        date: "$_id",
        views: 1,
        uniqueUsers: { $size: "$uniqueUsers" },
        _id: 0
      }
    },
    {
      $sort: { date: 1 }
    }
  ]);
};

// Instance method to format for response
activitySchema.methods.toResponse = function() {
  return {
    id: this._id,
    user: this.user,
    action: this.action,
    document: this.document,
    documentId: this.documentId,
    type: this.type,
    category: this.category,
    icon: this.icon,
    metadata: this.metadata,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    formattedDate: this.formattedDate,
    timeAgo: this.timeAgo
  };
};

// Middleware to update related document view count
activitySchema.post('save', async function(doc) {
  if (doc.action === 'Viewed' && doc.documentId) {
    try {
      await mongoose.model('Document').findByIdAndUpdate(
        doc.documentId,
        { 
          $inc: { viewCount: 1 },
          $set: { lastViewedAt: new Date() }
        }
      );
    } catch (error) {
      console.error('Error updating document view count:', error);
    }
  }
});

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;