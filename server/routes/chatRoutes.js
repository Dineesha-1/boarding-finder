const express = require('express');
const router = express.Router();
const { getMessages, getConversations } = require('../controllers/chatController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Only students and owners can chat
router.use(protect, authorize('student', 'owner'));

router.get('/conversations', getConversations);
router.get('/:boardingId/:studentId', getMessages);

module.exports = router;