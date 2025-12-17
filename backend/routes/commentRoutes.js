const express = require('express');
const { protect } = require('../middleware/authMiddleware.js');
const { 
    getCommentsForDocument, 
    addComment, 
    deleteComment 
} = require('../controllers/commentController.js');

const router = express.Router();

// PERBAIKAN: Sesuaikan route dengan yang dipanggil frontend
router.get('/document/:documentId', getCommentsForDocument);
router.post('/', protect, addComment);
router.delete('/:commentId', protect, deleteComment);

module.exports = router;