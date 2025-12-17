// models/categoryModel.js
const mongoose = require('mongoose');

const categorySchema = mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
    minlength: [1, 'Category name must be at least 1 character long'],
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    default: '',
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes
categorySchema.index({ isActive: 1 });
categorySchema.index({ name: 1 });

// Static: get active categories only
categorySchema.statics.getActiveCategories = function () {
  return this.find({ isActive: true }).sort({ name: 1 });
};

// Instance: soft delete
categorySchema.methods.softDelete = function () {
  this.isActive = false;
  return this.save();
};

// Middleware: cleanup whitespace
categorySchema.pre('save', function (next) {
  if (this.name) this.name = this.name.trim();
  if (this.description) this.description = this.description.trim();
  next();
});

module.exports = mongoose.model('Category', categorySchema);
