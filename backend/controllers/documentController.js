const asyncHandler = require('express-async-handler');
const fs = require('fs');
const path = require('path');

const Document = require('../models/documentModel');
const Category = require('../models/categoryModel');

/* ========================================================================== */
/*                               HELPER UTILS                                */
/* ========================================================================== */

/**
 * Mapping ekstensi → MIME type
 */
const getMimeTypeFromExtension = (ext) => {
  const map = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.bmp': 'image/bmp',
    '.webp': 'image/webp',

    '.txt': 'text/plain',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xls': 'application/vnd.ms-excel',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.ppt': 'application/vnd.ms-powerpoint',
    '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  };
  return map[ext] || 'application/octet-stream';
};

// Allowed image types for inline preview
const ALLOWED_IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];

/**
 * Escape HTML error message for safe preview
 */
const escapeHtml = (unsafe) => {
  if (typeof unsafe !== 'string') return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
};

/**
 * Validate Document + Physical File
 */
const validateDocumentAndFile = async (documentId) => {
  const document = await Document.findById(documentId)
    .populate('uploader', 'username name email')
    .populate('category', 'name');

  if (!document) throw new Error('Document not found');

  const filePath = path.resolve(document.filePath);
  if (!fs.existsSync(filePath)) throw new Error('File not found on server');

  return { document, filePath };
};

/* ========================================================================== */
/*                           GET DOCUMENTS / LISTING                          */
/* ========================================================================== */

/**
 * GET /api/v1/documents
 * Public — Fetch all documents with filter + pagination
 */
const getDocuments = asyncHandler(async (req, res) => {
  try {
    console.log('📂 Fetching documents...');

    const filter = { isActive: true };

    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }

    if (req.query.search) {
      const search = req.query.search.trim();
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      Document.find(filter)
        .populate('uploader', 'username name email')
        .populate('category', 'name description')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Document.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.json({
      success: true,
      data: documents,
      count: documents.length,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('❌ Get documents error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching documents'
    });
  }
});

/* ========================================================================== */
/*                       GET SINGLE DOCUMENT (DETAIL)                         */
/* ========================================================================== */

/**
 * GET /api/v1/documents/:id
 * Public — Fetch single document
 */
const getDocumentById = asyncHandler(async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('uploader', 'username name email')
      .populate('category', 'name description');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    document.viewCount += 1;
    await document.save();

    return res.json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('❌ Get document by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching document'
    });
  }
});

/* ========================================================================== */
/*                            PREVIEW DOCUMENT (PUBLIC)                       */
/* ========================================================================== */

/**
 * GET /api/v1/documents/preview/:id
 * Public — Preview PDF, images, or return error for unsupported
 */
const previewDocument = asyncHandler(async (req, res) => {
  try {
    const { document, filePath } = await validateDocumentAndFile(req.params.id);

    const ext = path.extname(document.originalFilename).toLowerCase();
    const mimeType = getMimeTypeFromExtension(ext);

    // Image preview
    if (ALLOWED_IMAGE_TYPES.includes(ext)) {
      const stat = fs.statSync(filePath);
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Length', stat.size);
      res.setHeader('Content-Disposition', `inline; filename="${document.originalFilename}"`);
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      return fs.createReadStream(filePath).pipe(res);
    }

    // PDF preview
    if (ext === '.pdf') {
      const stat = fs.statSync(filePath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', stat.size);
      res.setHeader('Content-Disposition', `inline; filename="${document.originalFilename}"`);
      return fs.createReadStream(filePath).pipe(res);
    }

    // Others → no preview
    return res.status(400).json({
      success: false,
      message: `Preview tidak tersedia untuk tipe file ${ext}. Silakan download file.`
    });
  } catch (error) {
    return res.status(error.message.includes('not found') ? 404 : 500).json({
      success: false,
      message: error.message || 'Error generating preview'
    });
  }
});

/* ========================================================================== */
/*                        PDF SAFE PREVIEW (IFRAME SAFE)                      */
/* ========================================================================== */

/**
 * GET /api/v1/documents/safe-preview/:id
 * Public — PDF-only safe preview for iframe
 */
const safePreview = asyncHandler(async (req, res) => {
  try {
    const { document, filePath } = await validateDocumentAndFile(req.params.id);
    const fileExtension = path.extname(document.filename).toLowerCase();

    if (fileExtension !== '.pdf') {
      return res.status(400).json({
        success: false,
        message: 'Safe preview hanya tersedia untuk file PDF'
      });
    }

    const stat = fs.statSync(filePath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `inline; filename="${document.originalFilename}"`);

    return fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    return res.status(error.message.includes('not found') ? 404 : 500).json({
      success: false,
      message: error.message || 'Error generating safe preview'
    });
  }
});

/* ========================================================================== */
/*                      DEBUG — TEST PREVIEW INFORMATION                      */
/* ========================================================================== */

const testPreview = asyncHandler(async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    return res.json({
      success: true,
      data: {
        id: document._id,
        title: document.title,
        filename: document.filename,
        originalFilename: document.originalFilename,
        fileType: document.fileType,
        fileSize: document.fileSize,
        filePath: document.filePath,
        isActive: document.isActive,
        existsOnDisk: fs.existsSync(document.filePath)
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/* ========================================================================== */
/*                               UPLOAD DOCUMENT                              */
/* ========================================================================== */

/**
 * POST /api/v1/documents/upload
 * Admin — Upload with multer
 */
const uploadDocument = asyncHandler(async (req, res) => {
  try {
    const { title, description, categoryId } = req.body;

    if (!title?.trim()) return res.status(400).json({ success: false, message: 'Title is required' });
    if (!description?.trim()) return res.status(400).json({ success: false, message: 'Description is required' });
    if (!categoryId) return res.status(400).json({ success: false, message: 'Category ID is required' });
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const category = await Category.findOne({ _id: categoryId, isActive: true });
    if (!category) {
      return res.status(400).json({ success: false, message: 'Category is not valid or inactive' });
    }

    const duplicate = await Document.findOne({
      title: { $regex: new RegExp(`^${title.trim()}$`, 'i') },
      isActive: true
    });
    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: 'Document with this title already exists'
      });
    }

    const { filename, path: filePath, mimetype: fileType, size: fileSize, originalname: originalFilename } = req.file;
    if (!fs.existsSync(filePath)) {
      return res.status(500).json({
        success: false,
        message: 'File upload failed on server'
      });
    }

    const documentData = {
      title: title.trim(),
      description: description.trim(),
      filename,
      originalFilename,
      filePath,
      fileType,
      fileSize,
      uploader: req.user._id,
      category: categoryId,
      tags: [],
      downloadCount: 0,
      viewCount: 0,
      isActive: true,
      textContent: '',
      embedding: undefined,
      processingStatus: 'pending',
      wordCount: 0
    };

    const document = new Document(documentData);
    const created = await document.save();

    await created.populate('category', 'name description');
    await created.populate('uploader', 'username email');

    return res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: created
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    const message =
      error.name === 'ValidationError'
        ? Object.values(error.errors).map((e) => e.message).join(', ')
        : 'Server error while saving document';

    return res.status(error.name === 'ValidationError' ? 400 : 500).json({
      success: false,
      message
    });
  }
});

/* ========================================================================== */
/*                             DOWNLOAD DOCUMENT                               */
/* ========================================================================== */

const downloadDocument = asyncHandler(async (req, res) => {
  try {
    const { document, filePath } = await validateDocumentAndFile(req.params.id);

    await Document.findByIdAndUpdate(document._id, { $inc: { downloadCount: 1 } });

    const ext = path.extname(document.originalFilename).toLowerCase();
    const mimeType = getMimeTypeFromExtension(ext);

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${document.originalFilename}"`);
    return res.download(filePath, document.originalFilename);
  } catch (error) {
    return res.status(error.message.includes('not found') ? 404 : 500).json({
      success: false,
      message: error.message || 'Server error during download'
    });
  }
});

/* ========================================================================== */
/*                              DELETE DOCUMENT                               */
/* ========================================================================== */

const deleteDocument = asyncHandler(async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (document.filePath && fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    await Document.findByIdAndDelete(req.params.id);

    return res.json({
      success: true,
      message: 'Document removed successfully',
      data: { deletedId: req.params.id }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting document'
    });
  }
});

/* ========================================================================== */
/*                            UPDATE DOCUMENT META                             */
/* ========================================================================== */

const updateDocument = asyncHandler(async (req, res) => {
  try {
    const { title, description, categoryId, tags, isActive } = req.body;

    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (title) document.title = title.trim();
    if (description !== undefined) document.description = description.trim();
    if (Array.isArray(tags)) document.tags = tags;
    if (typeof isActive === 'boolean') document.isActive = isActive;

    if (categoryId) {
      const category = await Category.findOne({ _id: categoryId, isActive: true });
      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Category is not valid or inactive'
        });
      }
      document.category = categoryId;
    }

    const updated = await document.save();

    return res.json({
      success: true,
      message: 'Document updated successfully',
      data: updated
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating document'
    });
  }
});

/* ========================================================================== */
/*                          DOCUMENT STATISTICS (ADMIN)                        */
/* ========================================================================== */

const getDocumentStats = asyncHandler(async (req, res) => {
  try {
    const stats = await Document.aggregate([
      {
        $group: {
          _id: null,
          totalDocuments: { $sum: 1 },
          totalViews: { $sum: '$viewCount' },
          totalDownloads: { $sum: '$downloadCount' },
          totalFileSize: { $sum: '$fileSize' },
          averageFileSize: { $avg: '$fileSize' }
        }
      }
    ]);

    const categoryStats = await Document.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalViews: { $sum: '$viewCount' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      {
        $project: {
          categoryName: '$categoryInfo.name',
          count: 1,
          totalViews: 1
        }
      },
      { $sort: { count: -1 } }
    ]);

    return res.json({
      success: true,
      data: {
        overall: stats[0] || {
          totalDocuments: 0,
          totalViews: 0,
          totalDownloads: 0,
          totalFileSize: 0,
          averageFileSize: 0
        },
        byCategory: categoryStats
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching document statistics'
    });
  }
});

/* ========================================================================== */
/*                                EXPORT MODULE                                */
/* ========================================================================== */

module.exports = {
  getDocuments,
  getDocumentById,
  uploadDocument,
  deleteDocument,
  downloadDocument,
  previewDocument,
  safePreview,
  testPreview,
  updateDocument,
  getDocumentStats
};
