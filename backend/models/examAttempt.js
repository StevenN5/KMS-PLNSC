// models/examAttempt.js
const mongoose = require('mongoose');

const examAttemptSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // Jawaban objektif & essay (data mentah)
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true
        },
        // Untuk objektif: index pilihan (number)
        // Untuk essay: string jawaban
        answer: mongoose.Schema.Types.Mixed,
        isCorrect: {
          // untuk essay: null = belum dinilai otomatis
          type: Boolean,
          default: null
        },
        questionType: String,
        pointsEarned: {
          type: Number,
          default: 0
        }
      }
    ],

    // Detail khusus essay (untuk penilaian manual admin)
    essayAnswers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true
        },
        answerText: {
          type: String,
          default: ''
        },
        maxPoints: {
          type: Number,
          default: 0
        },
        score: {
          // null = belum dinilai
          type: Number,
          default: null
        },
        gradedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        gradedAt: Date
      }
    ],

    // Skor & meta skor
    // skor akhir (gabungan otomatis + manual)
    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    // hanya dari soal non-essay
    autoScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    // hanya dari soal essay
    manualScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    autoScorePoints: {
      type: Number,
      default: 0
    },
    autoMaxPoints: {
      type: Number,
      default: 0
    },

    timeLeft: {
      type: Number,
      default: 0
    },
    timeSpent: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ['in_progress', 'pending_review', 'completed', 'graded', 'expired'],
      default: 'in_progress'
    },
    needsReview: {
      type: Boolean,
      default: false
    },

    startedAt: {
      type: Date,
      default: Date.now
    },
    submittedAt: Date
  },
  {
    timestamps: true
  }
);

// Index untuk performa query attempts
examAttemptSchema.index({ exam: 1, user: 1 });
examAttemptSchema.index({ user: 1, submittedAt: -1 });
examAttemptSchema.index({ status: 1 });

// Virtual untuk menghitung jawaban benar (hanya objektif)
examAttemptSchema.virtual('correctAnswersCount').get(function () {
  return (this.answers || []).filter((answer) => answer.isCorrect === true).length;
});

// Method untuk cek apakah attempt bisa disubmit
examAttemptSchema.methods.canSubmit = function () {
  return this.status === 'in_progress';
};

// Method bantu untuk hitung ulang skor dari auto & essay
examAttemptSchema.methods.recalculateScore = function () {
  const autoPoints = this.autoScorePoints || 0;
  const autoMax = this.autoMaxPoints || 0;

  const essayMax =
    this.essayAnswers?.reduce((sum, ea) => sum + (ea.maxPoints || 0), 0) || 0;
  const essayPoints =
    this.essayAnswers?.reduce(
      (sum, ea) => sum + (typeof ea.score === 'number' ? ea.score : 0),
      0
    ) || 0;

  const totalPoints = autoPoints + essayPoints;
  const totalMax = autoMax + essayMax;

  this.autoScore = autoMax > 0 ? (autoPoints / autoMax) * 100 : 0;
  this.manualScore = essayMax > 0 ? (essayPoints / essayMax) * 100 : 0;
  this.score = totalMax > 0 ? (totalPoints / totalMax) * 100 : 0;

  const hasUnscoredEssay =
    (this.essayAnswers || []).some((ea) => ea.maxPoints > 0 && ea.score == null);
  this.needsReview = hasUnscoredEssay;
};

module.exports = mongoose.model('ExamAttempt', examAttemptSchema);
