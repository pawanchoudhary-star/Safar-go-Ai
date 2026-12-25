const express = require('express');
const router = express.Router();
const {
  createTrip,
  getMyTrips,
  getTripById,
  cancelTrip,
  completeTrip,
  updateTripLocation,
  getTripLocation,
  getAvailableLoads,
  bookLoad,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createTrip);
router.get('/my-trips', protect, getMyTrips);
router.get('/available-loads', protect, getAvailableLoads);
router.post('/:id/book-load', protect, bookLoad);
router.get('/:id', protect, getTripById);
router.patch('/:id/cancel', protect, cancelTrip);
router.patch('/:id/complete', protect, completeTrip);
router.patch('/:id/location', protect, updateTripLocation);
router.get('/:id/location', protect, getTripLocation);

module.exports = router;
