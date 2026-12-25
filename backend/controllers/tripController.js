const Trip = require('../models/Trip');
const Truck = require('../models/Truck');
const { findMatches } = require('../services/matchingService');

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

    // Departure Date validation
    const depDate = new Date(departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(depDate.getTime())) {
      return res.status(400).json({ message: 'Invalid departure date provided' });
    }

    if (depDate < today) {
      return res.status(400).json({ message: 'Departure date cannot be in the past' });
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

    // Trigger AI Matching Engine automatically
    try {
      await findMatches(trip);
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

// @desc    Get available marketplace return loads across corridors
// @route   GET /api/trips/available-loads
// @access  Private
const Company = require('../models/Company');
const getAvailableLoads = async (req, res) => {
  try {
    const activeTrips = await Trip.find({
      userId: { $ne: req.user._id },
      status: 'active',
      returnTripAvailable: true,
    })
      .populate('truckId', 'truckNumber truckType capacity')
      .populate('userId', 'name averageRating totalRatings')
      .sort({ departureDate: 1 })
      .limit(20);

    const loads = await Promise.all(
      activeTrips.map(async (t) => {
        const company = await Company.findOne({ userId: t.userId?._id }).select('companyName city');
        const weightTons = t.returnCapacity || t.truckId?.capacity || 12;
        const estRate = Math.round(weightTons * 1450 + 2500);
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
          matchScore: 86 + (weightTons % 12),
          rating: t.userId?.averageRating || 4.8,
          discount: t.preBookingDiscount || 0,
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

module.exports = {
  createTrip,
  getMyTrips,
  getTripById,
  cancelTrip,
  completeTrip,
  updateTripLocation,
  getTripLocation,
  getAvailableLoads,
};
