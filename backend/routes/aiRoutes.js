const express = require('express');
const router = express.Router();
const { handleChatQuery } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/chat', protect, handleChatQuery);

module.exports = router;