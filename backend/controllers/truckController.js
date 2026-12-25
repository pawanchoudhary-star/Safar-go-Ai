const Truck = require('../models/Truck');
const { updateProfileCompletion } = require('./companyController');

// @desc    Add a new truck
// @route   POST /api/trucks
// @access  Private
const addTruck = async (req, res) => {
  try {
    const { truckNumber, capacity, truckType } = req.body;

    if (!truckNumber || !capacity || !truckType) {
      return res.status(400).json({ message: 'Truck Number, Capacity (tons), and Truck Type are required' });
    }

    const cleanTruckNumber = truckNumber.trim().toUpperCase();

    // Check if truck number already registered
    const existingTruck = await Truck.findOne({ truckNumber: cleanTruckNumber });
    if (existingTruck) {
      return res.status(400).json({ message: `Truck number ${cleanTruckNumber} is already registered.` });
    }

    const truck = await Truck.create({
      userId: req.user._id,
      truckNumber: cleanTruckNumber,
      capacity: Number(capacity),
      truckType,
    });

    const isProfileCompleted = await updateProfileCompletion(req.user._id);

    res.status(201).json({
      success: true,
      message: 'Truck added successfully!',
      truck,
      profileCompleted: isProfileCompleted,
    });
  } catch (error) {
    console.error('Add truck error:', error);
    res.status(500).json({ message: 'Server error adding truck: ' + error.message });
  }
};

// @desc    Get all trucks of logged in user
// @route   GET /api/trucks
// @access  Private
const getTrucks = async (req, res) => {
  try {
    const trucks = await Truck.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: trucks.length,
      trucks,
    });
  } catch (error) {
    console.error('Get trucks error:', error);
    res.status(500).json({ message: 'Server error fetching trucks: ' + error.message });
  }
};

// @desc    Delete a truck by ID
// @route   DELETE /api/trucks/:id
// @access  Private
const deleteTruck = async (req, res) => {
  try {
    const truckId = req.params.id;

    const truck = await Truck.findOne({ _id: truckId, userId: req.user._id });
    if (!truck) {
      return res.status(404).json({ message: 'Truck not found or unauthorized' });
    }

    await truck.deleteOne();

    const isProfileCompleted = await updateProfileCompletion(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Truck deleted successfully!',
      profileCompleted: isProfileCompleted,
    });
  } catch (error) {
    console.error('Delete truck error:', error);
    res.status(500).json({ message: 'Server error deleting truck: ' + error.message });
  }
};

module.exports = {
  addTruck,
  getTrucks,
  deleteTruck,
};
