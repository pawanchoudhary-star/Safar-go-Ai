const Company = require('../models/Company');
const Truck = require('../models/Truck');
const User = require('../models/User');

// Helper to calculate and sync user profileCompleted state
const updateProfileCompletion = async (userId) => {
  const company = await Company.findOne({ userId });
  const truckCount = await Truck.countDocuments({ userId });

  const isComplete = !!company && truckCount > 0;
  
  await User.findByIdAndUpdate(userId, { profileCompleted: isComplete });
  return isComplete;
};

// @desc    Create or Update Company Details
// @route   POST /api/company
// @access  Private
const saveCompany = async (req, res) => {
  try {
    const { companyName, gstNumber, address, city, location } = req.body;

    if (!companyName || !address || !city) {
      return res.status(400).json({ message: 'Company Name, Address, and City are required' });
    }

    const companyData = {
      userId: req.user._id,
      companyName: companyName.trim(),
      gstNumber: gstNumber ? gstNumber.trim() : '',
      address: address.trim(),
      city: city.trim(),
      location: location && typeof location.lat === 'number' && typeof location.lng === 'number'
        ? location
        : { lat: 0, lng: 0 },
    };

    // Upsert company for logged in user
    const company = await Company.findOneAndUpdate(
      { userId: req.user._id },
      companyData,
      { new: true, upsert: true, runValidators: true }
    );

    const isProfileCompleted = await updateProfileCompletion(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Company details saved successfully!',
      company,
      profileCompleted: isProfileCompleted,
    });
  } catch (error) {
    console.error('Save company error:', error);
    res.status(500).json({ message: 'Server error saving company details: ' + error.message });
  }
};

// @desc    Get logged in user company details
// @route   GET /api/company
// @access  Private
const getCompany = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    res.status(200).json({
      success: true,
      company: company || null,
    });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ message: 'Server error fetching company details: ' + error.message });
  }
};

module.exports = {
  saveCompany,
  getCompany,
  updateProfileCompletion,
};
