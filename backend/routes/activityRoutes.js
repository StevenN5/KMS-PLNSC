// routes/activityRoutes.js
const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  trackActivity,
  getUserActivity,
  getExamHistory,
  getViewedDocuments,
  trackDocumentView,
  getUserStats,
  getAdminStats,
  getAllActivities
} = require('../controllers/activityController');

// ==================== PUBLIC ROUTES ====================
// None - all activity routes require authentication

// ==================== USER ROUTES ====================
// Track general activity
router.post('/track', protect, trackActivity);

// Get user's activity history
router.get('/history', protect, getUserActivity);

// Get user's exam history
router.get('/exam-history', protect, getExamHistory);

// Get user's viewed documents
router.get('/viewed-documents', protect, getViewedDocuments);

// Track document view specifically
router.post('/track-view', protect, trackDocumentView);

// Get user stats
router.get('/stats', protect, getUserStats);

// ==================== ADMIN ROUTES ====================
// Get admin dashboard stats
router.get('/admin/stats', protect, admin, getAdminStats);

// Get all activities (admin only)
router.get('/admin/all', protect, admin, getAllActivities);

// Admin: Get specific user's viewed documents
router.get('/admin/documents/:userId', protect, admin, (req, res) => {
  req.query.userId = req.params.userId;
  return getViewedDocuments(req, res);
});

// Admin: Get specific user's exam history
router.get('/admin/exams/:userId', protect, admin, (req, res) => {
  req.query.userId = req.params.userId;
  return getExamHistory(req, res);
});

// Admin: Get specific user's activities
router.get('/admin/activities/:userId', protect, admin, async (req, res) => {
  try {
    const userId = req.params.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const activities = await Activity.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'documentId',
        select: 'title category fileType'
      })
      .lean();

    const total = await Activity.countDocuments({ user: userId });

    res.json({
      success: true,
      data: activities,
      pagination: {
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching user activities:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;