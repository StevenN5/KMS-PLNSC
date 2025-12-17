// routes/examRoutes.js
const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');

const {
  createExam,
  getExams,
  getExam,
  updateExam,
  deleteExam,
  startExamAttempt,
  submitExamAttempt,
  gradeExamAttempt,
  getExamAttempt,
  getUserResults,
  getAllAttempts
} = require('../controllers/examController');

// =============== USER ROUTES ===============

// List all exams available for user
router.get('/', protect, getExams);

// Fetch user’s exam results
router.get('/results', protect, getUserResults);

// Fetch attempt detail (REVIEW PAGE)
router.get('/attempts/:id', protect, getExamAttempt);

// Submit exam answers
router.post('/attempts/:attemptId/submit', protect, submitExamAttempt);

// Start exam
router.post('/:id/start', protect, startExamAttempt);

// =============== ADMIN ROUTES ===============

// Create exam
router.post('/admin/create', protect, admin, createExam);

// Update exam
router.put('/admin/:id', protect, admin, updateExam);

// Delete exam
router.delete('/admin/:id', protect, admin, deleteExam);

// Get all attempts (admin dashboard)
router.get('/admin/attempts/all', protect, admin, getAllAttempts);

// Grade essay answers
router.post('/admin/attempts/:attemptId/grade', protect, admin, gradeExamAttempt);

// =============== EXAM DETAIL (LAST ROUTE) ===============
router.get('/:id', protect, getExam);

module.exports = router;
