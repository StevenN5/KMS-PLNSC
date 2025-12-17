// controllers/activityController.js
const Activity = require("../models/Activity");
const ExamAttempt = require("../models/examAttempt");
const Document = require("../models/documentModel");
const mongoose = require("mongoose");

// ========================================================================
// Helper: Icon berdasarkan action
// ========================================================================
const getIconByAction = (action) => {
  const icons = {
    Viewed: "👀",
    Downloaded: "📥",
    Uploaded: "📤",
    Completed: "✅",
    Created: "🆕",
    Deleted: "🗑️",
  };
  return icons[action] || "📄";
};

// ========================================================================
// TRACK GENERAL ACTIVITY
// ========================================================================
const trackActivity = async (req, res) => {
  try {
    const { action, document, documentId, type, category, icon, metadata } =
      req.body;

    if (!action || !document) {
      return res.status(400).json({
        success: false,
        message: "Action and document are required",
      });
    }

    const activity = new Activity({
      user: req.user.id,
      action,
      document,
      documentId: documentId || null,
      type: type || null,
      category: category || null,
      icon: icon || getIconByAction(action),
      metadata: metadata || {},
    });

    await activity.save();

    // Populate jika ada documentId
    if (documentId) {
      await activity.populate({
        path: "documentId",
        select: "title category",
        populate: { path: "category", select: "name description" },
      });
    }

    res.status(201).json({
      success: true,
      data: activity,
      message: "Activity tracked successfully",
    });
  } catch (error) {
    console.error("Error tracking activity:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// ========================================================================
// USER ACTIVITY HISTORY
// ========================================================================
const getUserActivity = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const activities = await Activity.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate({
        path: "documentId",
        select: "title category fileType fileSize description",
        populate: { path: "category", select: "name description" },
      })
      .lean();

    const total = await Activity.countDocuments({ user: req.user.id });

    res.json({
      success: true,
      data: activities,
      pagination: {
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching user activity:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ========================================================================
// USER EXAM HISTORY (FIXED FOR NON-ADMIN USERS)
// ========================================================================
const getExamHistory = async (req, res) => {
  try {
    const requestedUserId = req.query.userId || req.user.id;
    const isAdmin = req.user.role === "admin";

    // User non-admin → hanya bisa akses miliknya sendiri
    if (!isAdmin && requestedUserId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own exam history.",
      });
    }

    // Admin → bisa lihat semua atau filter by userId
    const query = isAdmin
      ? req.query.userId
        ? { user: requestedUserId }
        : {}
      : { user: requestedUserId };

    const attempts = await ExamAttempt.find(query)
      .sort({ submittedAt: -1 })
      .populate("exam", "title passingGrade duration")
      .populate("user", "username name email")
      .lean();

    const formatted = attempts.map((attempt) => ({
      _id: attempt._id,
      score: attempt.score || 0,
      timeSpent: attempt.timeSpent || 0,
      submittedAt: attempt.submittedAt || attempt.createdAt,
      status: attempt.status || "completed",
      exam: attempt.exam || {
        title: "Exam Not Available",
        passingGrade: 70,
      },
      user: attempt.user || null,
    }));

    res.json({ success: true, data: formatted, count: formatted.length });
  } catch (err) {
    console.error("Error fetching exam history:", err);
    res.json({ success: true, data: [], count: 0 });
  }
};

// ========================================================================
// VIEWED DOCUMENTS (FIXED FOR NON-ADMIN USERS)
// ========================================================================
const getViewedDocuments = async (req, res) => {
  try {
    const requestedUserId = req.query.userId || req.user.id;
    const isAdmin = req.user.role === "admin";

    // User non-admin → hanya miliknya sendiri
    if (!isAdmin && requestedUserId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own viewed documents.",
      });
    }

    const query = isAdmin
      ? req.query.userId
        ? { user: requestedUserId }
        : {}
      : { user: requestedUserId };

    const activities = await Activity.find({
      action: "Viewed",
      ...query,
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "documentId",
        select: "title category fileType fileSize description",
        populate: { path: "category", select: "name description" },
      })
      .populate("user", "username name email")
      .lean();

    const formatted = activities.map((a) => ({
      _id: a._id,
      createdAt: a.createdAt,
      document:
        a.documentId || { title: a.document || "Document Not Available" },
      user: a.user,
    }));

    res.json({ success: true, data: formatted, count: formatted.length });
  } catch (error) {
    console.error("Error fetching viewed documents:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ========================================================================
// TRACK DOCUMENT VIEW
// ========================================================================
const trackDocumentView = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res
        .status(400)
        .json({ success: false, message: "Document ID is required" });
    }

    const document = await Document.findById(documentId).populate(
      "category",
      "name"
    );
    if (!document) {
      return res
        .status(404)
        .json({ success: false, message: "Document not found" });
    }

    const activity = new Activity({
      user: req.user.id,
      action: "Viewed",
      document: document.title,
      documentId: document._id,
      type: "document",
      category: document.category,
      icon: "📄",
      metadata: {
        documentTitle: document.title,
        category: document.category,
        fileType: document.fileType,
      },
    });

    await activity.save();
    await Document.findByIdAndUpdate(documentId, { $inc: { viewCount: 1 } });

    res.status(201).json({
      success: true,
      message: "Document view tracked successfully",
      data: activity,
    });
  } catch (error) {
    console.error("Error tracking document view:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ========================================================================
// USER STATS (LAST 30 DAYS)
// ========================================================================
const getUserStats = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

    const stats = await Activity.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      { $group: { _id: "$action", count: { $sum: 1 } } },
    ]);

    const formatted = {
      viewed: stats.find((s) => s._id === "Viewed")?.count || 0,
      downloaded: stats.find((s) => s._id === "Downloaded")?.count || 0,
      uploaded: stats.find((s) => s._id === "Uploaded")?.count || 0,
      completed: stats.find((s) => s._id === "Completed")?.count || 0,
      created: stats.find((s) => s._id === "Created")?.count || 0,
      deleted: stats.find((s) => s._id === "Deleted")?.count || 0,
      activeDays: 0,
    };

    const activeDays = await Activity.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        },
      },
      { $count: "activeDays" },
    ]);

    formatted.activeDays = activeDays[0]?.activeDays || 0;

    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ========================================================================
// ADMIN STATS SUMMARY
// ========================================================================
const getAdminStats = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);

    const [
      totalActivities,
      recentActivities,
      userActivityCount,
      popularActions,
    ] = await Promise.all([
      Activity.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Activity.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Activity.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: "$user", count: { $sum: 1 } } },
        { $count: "uniqueUsers" },
      ]),
      Activity.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: "$action", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalActivities,
        recentActivities,
        activeUsers: userActivityCount[0]?.uniqueUsers || 0,
        popularActions,
        timeframe: "last_30_days",
      },
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ========================================================================
// ADMIN — LIST ALL ACTIVITIES
// ========================================================================
const getAllActivities = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate("user", "username email name")
      .populate({
        path: "documentId",
        select: "title category fileType",
        populate: { path: "category", select: "name description" },
      })
      .lean();

    const total = await Activity.countDocuments();

    res.json({
      success: true,
      data: activities,
      pagination: {
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching all activities:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  trackActivity,
  getUserActivity,
  getExamHistory,
  getViewedDocuments,
  trackDocumentView,
  getUserStats,
  getAdminStats,
  getAllActivities,
};
