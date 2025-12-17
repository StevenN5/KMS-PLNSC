const mongoose = require('mongoose');

// ==================== QUESTION SCHEMA ====================

const questionSchema = new mongoose.Schema({
  questionText: { 
    type: String, 
    required: [true, 'Teks pertanyaan harus diisi'] 
  },
  questionType: { 
    type: String, 
    enum: ['multiple_choice', 'true_false', 'essay'],
    default: 'multiple_choice'
  },
  options: [{
    type: String
  }],
  correctAnswer: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Jawaban benar harus diisi']
  },
  points: { 
    type: Number, 
    default: 1,
    min: [1, 'Poin minimal 1']
  },
  explanation: {
    type: String,
    default: ''
  },
  maxLength: {
    type: Number,
    default: 500
  }
}, {
  _id: true
});

// ==================== EXAM SCHEMA ====================

const examSchema = mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Judul ujian harus diisi'] 
  },
  description: {
    type: String,
    default: ''
  },
  duration: { 
    type: Number, 
    required: [true, 'Durasi ujian harus diisi'],
    min: [1, 'Durasi minimal 1 menit']
  },
  passingGrade: { 
    type: Number, 
    default: 70,
    min: [1, 'Nilai kelulusan minimal 1%'],
    max: [100, 'Nilai kelulusan maksimal 100%']
  },
  startTime: { 
    type: Date, 
    required: [true, 'Waktu mulai harus diisi'] 
  },
  endTime: { 
    type: Date, 
    required: [true, 'Waktu selesai harus diisi'] 
  },
  maxAttempts: { 
    type: Number, 
    default: 1,
    min: [1, 'Maksimal attempt minimal 1']
  },
  questions: [questionSchema],
  isActive: { 
    type: Boolean, 
    default: true 
  },
  totalQuestions: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  allowedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Middleware untuk auto-update totalQuestions
examSchema.pre('save', function(next) {
  this.totalQuestions = this.questions.length;
  next();
});

// Virtual untuk cek apakah ujian aktif berdasarkan waktu
examSchema.virtual('isCurrentlyActive').get(function() {
  const now = new Date();
  return this.isActive && now >= this.startTime && now <= this.endTime;
});

// Index untuk performa query
examSchema.index({ createdBy: 1, createdAt: -1 });
examSchema.index({ startTime: 1, endTime: 1 });
examSchema.index({ isActive: 1 });

module.exports = mongoose.model('Exam', examSchema);