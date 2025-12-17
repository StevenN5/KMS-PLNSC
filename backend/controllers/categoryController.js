// controllers/categoryController.js
const asyncHandler = require('express-async-handler');
const Category = require('../models/categoryModel');
const Document = require('../models/documentModel');

// =========================
// GET ACTIVE CATEGORIES
// =========================
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .select('name description createdAt isActive')
    .sort({ name: 1 })
    .lean();

  res.json({
    success: true,
    data: categories,
    count: categories.length
  });
});


// =========================
// CREATE CATEGORY
// =========================
const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Category name is required'
    });
  }

  const exists = await Category.findOne({
    name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
  });

  if (exists) {
    return res.status(400).json({
      success: false,
      message: 'Category already exists'
    });
  }

  const category = await Category.create({
    name: name.trim(),
    description: description?.trim() || '',
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category
  });
});


// =========================
// GET CATEGORY BY ID (active only)
// =========================
const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    isActive: true
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  res.json({
    success: true,
    data: category
  });
});


// =========================
// SEARCH ACTIVE CATEGORIES
// =========================
const searchCategories = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 1) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 1 character long'
    });
  }

  const categories = await Category.find({
    isActive: true,
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } }
    ]
  })
    .select('name description')
    .sort({ name: 1 })
    .limit(10)
    .lean();

  res.json({
    success: true,
    data: categories,
    count: categories.length
  });
});


// =========================
// UPDATE CATEGORY
// =========================
const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, isActive } = req.body;
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  // Validate uniquess only when renaming
  if (name && name.trim() !== category.name) {
    const exists = await Category.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      _id: { $ne: category._id }
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Category name already exists'
      });
    }

    category.name = name.trim();
  }

  if (description !== undefined) {
    category.description = description.trim();
  }

  if (isActive !== undefined) {
    category.isActive = isActive;
  }

  const updated = await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: updated
  });
});


// =========================
// DELETE CATEGORY (block if documents exist)
// =========================
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  const relatedDocs = await Document.countDocuments({ category: category._id });

  if (relatedDocs > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete category. ${relatedDocs} documents are linked to this category.`
    });
  }

  await Category.findByIdAndDelete(category._id);

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
});


// =========================
// GET CATEGORY COUNTS (admin only)
// =========================
const getCategoriesWithCounts = asyncHandler(async (req, res) => {
  const categories = await Category.find({})
    .select('name description isActive createdAt')
    .sort({ name: 1 })
    .lean();

  const result = await Promise.all(
    categories.map(async cat => {
      const count = await Document.countDocuments({ category: cat._id });

      return {
        ...cat,
        documentCount: count
      };
    })
  );

  res.json({
    success: true,
    data: result,
    count: result.length
  });
});

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoriesWithCounts,
  searchCategories
};
