const express = require('express');
const router = express.Router();

const {
  getDocuments,
  getDocumentById,
  uploadDocument,
  deleteDocument,
  downloadDocument,
  previewDocument,
  safePreview,
  testPreview,
  updateDocument,
  getDocumentStats,
} = require('../controllers/documentController');

const { protect, admin } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

// ===================== PUBLIC ROUTES =====================
router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.get('/preview/:id', previewDocument);           // ✅ PUBLIC - preview untuk semua file
router.get('/safe-preview/:id', safePreview);          // ✅ PUBLIC - khusus PDF untuk iframe
router.get('/test-preview/:id', testPreview);          // ✅ PUBLIC - debug endpoint

// ===================== PROTECTED ROUTES =====================
router.get('/download/:id', protect, downloadDocument); // ✅ Tetap protected untuk download

// ===================== ADMIN ROUTES =====================
router.get('/stats/overview', protect, admin, getDocumentStats);
router.post('/upload', protect, admin, uploadSingle('document'), uploadDocument);
router.put('/:id', protect, admin, updateDocument);
router.delete('/:id', protect, admin, deleteDocument);

module.exports = router;