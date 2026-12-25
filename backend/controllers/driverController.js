const Trip = require('../models/Trip');
const Truck = require('../models/Truck');
const User = require('../models/User');
const Company = require('../models/Company');

// @desc    Get logged in driver's trip statistics
// @route   GET /api/drivers/me/stats
// @access  Private
const getDriverStats = async (req, res) => {
  try {
    // Find trucks linked to driver or all user trips
    const userTrips = await Trip.find({ userId: req.user._id }).populate('truckId');

    const completedTrips = userTrips.filter((t) => t.status === 'completed').length;
    const activeTrips = userTrips.filter((t) => t.status === 'active').length;
    const cancelledTrips = userTrips.filter((t) => t.status === 'cancelled').length;

    // Approximate total distance in KM (average 380 km per trip for demo stats)
    const totalDistanceKm = (completedTrips + activeTrips) * 380;

    res.status(200).json({
      success: true,
      stats: {
        totalTrips: userTrips.length,
        completedTrips,
        activeTrips,
        cancelledTrips,
        totalDistanceKm,
      },
    });
  } catch (error) {
    console.error('Get driver stats error:', error);
    res.status(500).json({ message: 'Server error fetching driver stats: ' + error.message });
  }
};

// @desc    Get driver profile & assigned vehicle info
// @route   GET /api/drivers/profile
// @access  Private
const getDriverProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const trucks = await Truck.find({ userId: req.user._id });
    const company = await Company.findOne({ userId: req.user._id });

    res.status(200).json({
      success: true,
      driverProfile: user?.driverProfile || {},
      assignedTruck: trucks[0] || null,
      company: company || null,
    });
  } catch (error) {
    console.error('Get driver profile error:', error);
    res.status(500).json({ message: 'Server error fetching driver profile: ' + error.message });
  }
};

// @desc    Save driver onboarding profile & license details
// @route   PUT /api/drivers/profile
// @access  Private
const updateDriverProfile = async (req, res) => {
  try {
    const { licenseNumber, licenseType, experience, emergencyContact, assignedTruckNumber } = req.body;

    if (!licenseNumber || !experience || !emergencyContact) {
      return res.status(400).json({
        message: 'Driving license number, driving experience, and emergency contact are required',
      });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        driverProfile: {
          licenseNumber: licenseNumber.trim().toUpperCase(),
          licenseType: licenseType || 'Heavy Commercial Vehicle (HCV)',
          experience: experience.trim(),
          emergencyContact: emergencyContact.trim(),
          assignedTruckNumber: assignedTruckNumber ? assignedTruckNumber.trim().toUpperCase() : '',
          verified: true,
        },
      },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Driver profile & vehicle association saved!',
      user: updated,
      driverProfile: updated.driverProfile,
    });
  } catch (error) {
    console.error('Update driver profile error:', error);
    res.status(500).json({ message: 'Server error saving driver profile: ' + error.message });
  }
};

module.exports = {
  getDriverStats,
  getDriverProfile,
  updateDriverProfile,
};
