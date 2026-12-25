const Trip = require('../models/Trip');
const Truck = require('../models/Truck');
const Company = require('../models/Company');
const LoadBooking = require('../models/LoadBooking');
const Notification = require('../models/Notification');
const { findMatches, scoreTripPair } = require('../services/matchingService');

// @desc    Create a new trip
// @route   POST /api/trips
// @access  Private
const createTrip = async (req, res) => {
  try {
    const {
      truckId,
      fromCity,
      fromLocation,
      toCity,
      toLocation,
      departureDate,
      intermediateStops,
      returnTripAvailable,
      returnDate,
      returnCapacity,
      preBookingDiscount,
      notes,
    } = req.body;

    // Validation
    if (!truckId || !fromCity || !toCity || !departureDate) {
      return res.status(400).json({
        message: 'Truck, Origin City, Destination City, and Departure Date are required',
      });
    }

    // Check truck ownership
    const truck = await Truck.findOne({ _id: truckId, userId: req.user._id });
    if (!truck) {
      return res.status(404).json({ message: 'Selected truck not found in your registered fleet' });
    }

    // Departure Date validation (compare YYYY-MM-DD in server local date to avoid UTC/IST midnight mismatch)
    const depDate = new Date(departureDate);
    if (isNaN(depDate.getTime())) {
      return res.status(400).json({ message: 'Invalid departure date provided' });
    }

    const depDateStr = String(departureDate).slice(0, 10);
    const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

    if (/^\d{4}-\d{2}-\d{2}$/.test(depDateStr) && depDateStr < todayStr) {
      return res.status(400).json({ message: `Departure date cannot be in the past (today is ${todayStr})` });
    }

    // Return trip validation if enabled
    let parsedReturnDate = null;
    let parsedReturnCap = null;

    if (returnTripAvailable) {
      if (!returnDate) {
        return res.status(400).json({ message: 'Return date is required when return trip is available' });
      }

      parsedReturnDate = new Date(returnDate);
      if (isNaN(parsedReturnDate.getTime()) || parsedReturnDate <= depDate) {
        return res.status(400).json({ message: 'Return date must be after departure date' });
      }

      if (returnCapacity && Number(returnCapacity) <= 0) {
        return res.status(400).json({ message: 'Return capacity must be a positive number in tons' });
      }

      parsedReturnCap = returnCapacity ? Number(returnCapacity) : truck.capacity;
    }

    const trip = await Trip.create({
      userId: req.user._id,
      truckId,
      fromCity: fromCity.trim(),
      fromLocation: fromLocation && typeof fromLocation.lat === 'number' ? fromLocation : { lat: 0, lng: 0 },
      toCity: toCity.trim(),
      toLocation: toLocation && typeof toLocation.lat === 'number' ? toLocation : { lat: 0, lng: 0 },
      departureDate: depDate,
      intermediateStops: Array.isArray(intermediateStops)
        ? intermediateStops.map((s) => String(s).trim()).filter(Boolean)
        : [],
      returnTripAvailable: !!returnTripAvailable,
      returnDate: parsedReturnDate,
      returnCapacity: parsedReturnCap,
      preBookingDiscount: preBookingDiscount ? Number(preBookingDiscount) : 0,
      notes: notes ? notes.trim() : '',
      currentLocation: fromLocation && typeof fromLocation.lat === 'number' ? fromLocation : { lat: 0, lng: 0 },
      status: 'active',
    });

    const populatedTrip = await Trip.findById(trip._id).populate('truckId', 'truckNumber truckType capacity');

    // Trigger AI Matching Engine automatically with populated truck capacity
    try {
      await findMatches(populatedTrip);
    } catch (matchErr) {
      console.error('Match engine background error:', matchErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Trip posted successfully!',
      trip: populatedTrip,
    });
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({ message: 'Server error creating trip: ' + error.message });
  }
};

// @desc    Get all trips of logged in user
// @route   GET /api/trips/my-trips
// @access  Private
const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user._id })
      .populate('truckId', 'truckNumber truckType capacity')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      trips,
    });
  } catch (error) {
    console.error('Get my trips error:', error);
    res.status(500).json({ message: 'Server error fetching your trips: ' + error.message });
  }
};

// @desc    Get single trip details
// @route   GET /api/trips/:id
// @access  Private
const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('truckId', 'truckNumber truckType capacity')
      .populate('userId', 'name email phone');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.status(200).json({
      success: true,
      trip,
    });
  } catch (error) {
    console.error('Get trip by id error:', error);
    res.status(500).json({ message: 'Server error fetching trip details: ' + error.message });
  }
};

// @desc    Cancel a trip
// @route   PATCH /api/trips/:id/cancel
// @access  Private
const cancelTrip = async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or unauthorized' });
    }

    if (trip.status === 'cancelled') {
      return res.status(400).json({ message: 'Trip is already cancelled' });
    }

    trip.status = 'cancelled';
    await trip.save();

    const updatedTrip = await Trip.findById(trip._id).populate('truckId', 'truckNumber truckType capacity');

    res.status(200).json({
      success: true,
      message: 'Trip cancelled successfully!',
      trip: updatedTrip,
    });
  } catch (error) {
    console.error('Cancel trip error:', error);
    res.status(500).json({ message: 'Server error cancelling trip: ' + error.message });
  }
};

// @desc    Update trip live GPS location
// @route   PATCH /api/trips/:id/location
// @access  Private
const updateTripLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ message: 'Valid latitude (lat) and longitude (lng) numbers are required' });
    }

    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (String(trip.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized: only the trip owner can update live location' });
    }

    trip.currentLocation = {
      lat,
      lng,
      lastUpdated: new Date(),
    };

    await trip.save();

    res.status(200).json({
      success: true,
      message: 'Trip location updated successfully!',
      currentLocation: trip.currentLocation,
    });
  } catch (error) {
    console.error('Update trip location error:', error);
    res.status(500).json({ message: 'Server error updating location: ' + error.message });
  }
};

// @desc    Get trip live GPS location details for tracking
// @route   GET /api/trips/:id/location
// @access  Private
const getTripLocation = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('truckId', 'truckNumber truckType capacity')
      .populate('userId', 'name phone email');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.status(200).json({
      success: true,
      tripId: trip._id,
      fromCity: trip.fromCity,
      fromLocation: trip.fromLocation,
      toCity: trip.toCity,
      toLocation: trip.toLocation,
      currentLocation: trip.currentLocation,
      truck: trip.truckId,
      owner: trip.userId,
      status: trip.status,
      lastUpdated: trip.currentLocation?.lastUpdated || trip.updatedAt,
    });
  } catch (error) {
    console.error('Get trip location error:', error);
    res.status(500).json({ message: 'Server error fetching location: ' + error.message });
  }
};

// @desc    Mark trip as completed
// @route   PATCH /api/trips/:id/complete
// @access  Private
const completeTrip = async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or unauthorized' });
    }
    trip.status = 'completed';
    await trip.save();

    const updatedTrip = await Trip.findById(trip._id).populate('truckId', 'truckNumber truckType capacity');
    res.status(200).json({
      success: true,
      message: 'Trip marked as completed!',
      trip: updatedTrip,
    });
  } catch (error) {
    console.error('Complete trip error:', error);
    res.status(500).json({ message: 'Server error completing trip: ' + error.message });
  }
};

// Helper to compute Haversine distance in km
const calcDistanceKm = (loc1, loc2) => {
  if (!loc1?.lat || !loc1?.lng || !loc2?.lat || !loc2?.lng) return 300;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(loc2.lat - loc1.lat);
  const dLng = toRad(loc2.lng - loc1.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(loc1.lat)) * Math.cos(toRad(loc2.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.max(50, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
};

// @desc    Get available marketplace return loads across corridors
// @route   GET /api/trips/available-loads
// @access  Private
const getAvailableLoads = async (req, res) => {
  try {
    const [activeTrips, myActiveTrips, myBookings] = await Promise.all([
      Trip.find({
        userId: { $ne: req.user._id },
        status: 'active',
        returnTripAvailable: true,
      })
        .populate('truckId', 'truckNumber truckType capacity')
        .populate('userId', 'name averageRating totalRatings')
        .sort({ departureDate: 1 })
        .limit(30),
      Trip.find({
        userId: req.user._id,
        status: 'active',
      }).populate('truckId'),
      LoadBooking.find({
        requesterId: req.user._id,
      })
        .sort({ createdAt: -1 })
        .select('tripId status offeredRate'),
    ]);

    const bookingByTripId = new Map();
    for (const b of myBookings) {
      const key = String(b.tripId);
      if (!bookingByTripId.has(key)) {
        bookingByTripId.set(key, b);
      }
    }

    const loads = await Promise.all(
      activeTrips.map(async (t) => {
        const company = await Company.findOne({ userId: t.userId?._id }).select('companyName city');
        const weightTons = t.returnCapacity || t.truckId?.capacity || 12;
        const estRate = Math.round(weightTons * 1450 + 2500);
        const distanceKm = calcDistanceKm(t.toLocation, t.fromLocation);
        const existingBooking = bookingByTripId.get(String(t._id));

        // Compute real matchScore using matchingService.scoreTripPair
        const returnLegCandidate = {
          _id: t._id,
          fromCity: t.toCity,
          toCity: t.fromCity,
          departureDate: t.returnDate || t.departureDate,
          returnDate: t.returnDate,
          returnCapacity: t.returnCapacity,
          intermediateStops: t.intermediateStops || [],
          truckId: t.truckId,
          createdAt: t.createdAt,
        };

        let bestMatchScore = 0;
        for (const myTrip of myActiveTrips) {
          const scored = scoreTripPair(myTrip, returnLegCandidate);
          if (scored && scored.matchScore > bestMatchScore) {
            bestMatchScore = scored.matchScore;
          }
        }

        return {
          id: t._id,
          shipperName: company?.companyName || t.userId?.name || 'Verified Transport Partner',
          fromCity: t.toCity,
          toCity: t.fromCity,
          cargoType: t.notes || 'Palletized Return Freight',
          weightTons,
          freightRate: `₹${estRate.toLocaleString('en-IN')}`,
          numericRate: estRate,
          pickupDate: t.returnDate || t.departureDate,
          truckType: t.truckId?.truckType || 'Open Body',
          truckNumber: t.truckId?.truckNumber || '',
          matchScore: bestMatchScore,
          rating: t.userId?.averageRating || 0,
          discount: t.preBookingDiscount || 0,
          distanceKm,
          alreadyBooked: !!existingBooking && existingBooking.status !== 'rejected',
          bookingStatus: existingBooking?.status || null,
          myOfferedRate: existingBooking?.offeredRate || null,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: loads.length,
      loads,
    });
  } catch (error) {
    console.error('Get available loads error:', error);
    res.status(500).json({ message: 'Server error fetching available loads: ' + error.message });
  }
};

// @desc    Submit a booking quote request for an available return load
// @route   POST /api/trips/:id/book-load
// @access  Private
const bookLoad = async (req, res) => {
  try {
    const { offeredRate, message } = req.body;
    const trip = await Trip.findById(req.params.id).populate('userId', 'name');

    if (!trip || trip.status !== 'active') {
      return res.status(404).json({ message: 'Load trip not found or no longer active' });
    }

    const truckOwnerId = trip.userId?._id || trip.userId;
    if (String(truckOwnerId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot book your own posted load' });
    }

    const numericRate = Number(offeredRate);
    if (!numericRate || numericRate <= 0) {
      return res.status(400).json({ message: 'Please provide a valid positive freight quote' });
    }

    const existingBooking = await LoadBooking.findOne({
      tripId: trip._id,
      requesterId: req.user._id,
      status: { $in: ['pending', 'accepted'] },
    });

    if (existingBooking) {
      return res.status(400).json({
        message:
          existingBooking.status === 'accepted'
            ? 'Your booking request for this load has already been accepted'
            : 'You have already sent a pending booking quote for this load',
      });
    }

    const booking = await LoadBooking.create({
      tripId: trip._id,
      truckOwnerId,
      requesterId: req.user._id,
      offeredRate: numericRate,
      message: message ? String(message).trim() : '',
    });

    await Notification.create({
      userId: truckOwnerId,
      type: 'load_booking_request',
      message: `${req.user.name} sent a ₹${numericRate.toLocaleString('en-IN')} booking quote for ${trip.toCity} ➔ ${trip.fromCity}`,
      relatedId: booking._id,
    });

    res.status(201).json({
      success: true,
      message: 'Booking quote saved and truck owner notified!',
      booking,
    });
  } catch (error) {
    console.error('Book load error:', error);
    res.status(500).json({ message: 'Server error submitting booking request: ' + error.message });
  }
};

// @desc    Get incoming load booking requests for the logged-in truck owner
// @route   GET /api/trips/booking-requests
// @access  Private
const getBookingRequests = async (req, res) => {
  try {
    const requests = await LoadBooking.find({ truckOwnerId: req.user._id })
      .populate({
        path: 'tripId',
        select: 'fromCity toCity departureDate returnDate returnCapacity truckId status',
        populate: { path: 'truckId', select: 'truckNumber truckType capacity' },
      })
      .populate('requesterId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error('Get booking requests error:', error);
    res.status(500).json({ message: 'Server error fetching booking requests: ' + error.message });
  }
};

// @desc    Get outgoing load booking requests submitted by the logged-in requester
// @route   GET /api/trips/my-load-bookings
// @access  Private
const getMyLoadBookings = async (req, res) => {
  try {
    const bookings = await LoadBooking.find({ requesterId: req.user._id })
      .populate({
        path: 'tripId',
        select: 'fromCity toCity departureDate returnDate returnCapacity truckId status',
        populate: { path: 'truckId', select: 'truckNumber truckType capacity' },
      })
      .populate('truckOwnerId', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error('Get my load bookings error:', error);
    res.status(500).json({ message: 'Server error fetching your load bookings: ' + error.message });
  }
};

// @desc    Accept or Reject an incoming load booking request (truck owner only)
// @route   PATCH /api/trips/booking-requests/:bookingId/respond
// @access  Private
const respondToBookingRequest = async (req, res) => {
  try {
    const { action, status } = req.body;
    const rawDecision = String(action || status || '').toLowerCase().trim();

    let nextStatus = null;
    if (rawDecision === 'accept' || rawDecision === 'accepted') nextStatus = 'accepted';
    if (rawDecision === 'reject' || rawDecision === 'rejected') nextStatus = 'rejected';

    if (!nextStatus) {
      return res.status(400).json({ message: 'Action must be "accept" or "reject"' });
    }

    const booking = await LoadBooking.findById(req.params.bookingId)
      .populate('tripId', 'fromCity toCity userId')
      .populate('requesterId', 'name email phone');

    if (!booking) {
      return res.status(404).json({ message: 'Booking request not found' });
    }

    const ownerId = String(booking.tripId?.userId || booking.truckOwnerId);
    if (String(booking.truckOwnerId) !== String(req.user._id) || ownerId !== String(req.user._id)) {
      return res.status(403).json({
        message: 'Unauthorized: only the truck owner can accept or reject this booking request',
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: `This booking request has already been ${booking.status}` });
    }

    booking.status = nextStatus;
    await booking.save();

    const routeText = booking.tripId
      ? `${booking.tripId.toCity} ➔ ${booking.tripId.fromCity}`
      : 'your requested corridor';

    await Notification.create({
      userId: booking.requesterId?._id || booking.requesterId,
      type: 'load_booking_status',
      message: `Your ₹${booking.offeredRate.toLocaleString('en-IN')} quote for ${routeText} was ${nextStatus} by ${req.user.name}.`,
      relatedId: booking._id,
    });

    res.status(200).json({
      success: true,
      message: `Booking request ${nextStatus}!`,
      booking,
    });
  } catch (error) {
    console.error('Respond to booking request error:', error);
    res.status(500).json({ message: 'Server error updating booking request: ' + error.message });
  }
};

module.exports = {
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
};
