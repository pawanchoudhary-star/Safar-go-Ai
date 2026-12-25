const express = require('express');
const router = express.Router();
const {
  getMyMatches,
  rejectMatch,
  confirmBooking,
  refreshMatches,
} = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

router.get('/my-matches', protect, getMyMatches);
router.post('/refresh', protect, refreshMatches);
router.post('/:id/reject', protect, rejectMatch);
router.patch('/:id/confirm', protect, confirmBooking);

module.exports = router;
