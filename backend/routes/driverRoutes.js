const express = require('express');
const router = express.Router();
const {
  getDriverStats,
  getDriverProfile,
  updateDriverProfile,
} = require('../controllers/driverController');
const { protect } = require('../middleware/authMiddleware');

router.get('/me/stats', protect, getDriverStats);
router.get('/profile', protect, getDriverProfile);
router.put('/profile', protect, updateDriverProfile);

module.exports = router;
