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
  getBookingRequests,
  getMyLoadBookings,
  respondToBookingRequest,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createTrip);
router.get('/my-trips', protect, getMyTrips);
router.get('/available-loads', protect, getAvailableLoads);
router.get('/booking-requests', protect, getBookingRequests);
router.get('/my-load-bookings', protect, getMyLoadBookings);
router.patch('/booking-requests/:bookingId/respond', protect, respondToBookingRequest);
router.post('/:id/book-load', protect, bookLoad);
router.get('/:id', protect, getTripById);
router.patch('/:id/cancel', protect, cancelTrip);
router.patch('/:id/complete', protect, completeTrip);
router.patch('/:id/location', protect, updateTripLocation);
router.get('/:id/location', protect, getTripLocation);

module.exports = router;
