const express = require('express');
const router = express.Router();
const { getMessages, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:matchId', protect, getMessages);
router.post('/:matchId', protect, sendMessage);

module.exports = router;
