const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['exam_taken', 'document_viewed', 'exam_created', 'document_uploaded'],
    required: true
  },
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam'
  },
  examAttempt: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ExamAttempt'
  },
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  },
  score: {
    type: Number
  },
  duration: {
    type: Number // dalam detik
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index untuk performa query
userActivitySchema.index({ user: 1, createdAt: -1 });
userActivitySchema.index({ user: 1, activityType: 1 });

const UserActivity = mongoose.model('UserActivity', userActivitySchema);
module.exports = UserActivity;