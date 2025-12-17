// routes/categoryRoutes.js
const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoriesWithCounts,
  searchCategories
} = require('../controllers/categoryController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public
router.get('/', getCategories);
router.get('/search', searchCategories);
router.get('/:id', getCategoryById);

// Admin
router.post('/', protect, admin, createCategory);
router.put('/:id', protect, admin, updateCategory);
router.delete('/:id', protect, admin, deleteCategory);
router.get('/stats/counts', protect, admin, getCategoriesWithCounts);

module.exports = router;
