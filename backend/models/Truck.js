const mongoose = require('mongoose');

const truckSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    truckNumber: {
      type: String,
      required: [true, 'Truck number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Truck capacity in tons is required'],
      min: [0.1, 'Capacity must be greater than 0'],
    },
    truckType: {
      type: String,
      required: [true, 'Truck type is required'],
      enum: ['Open Body', 'Closed Container', 'Refrigerated', 'Trailer', 'Other'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Truck', truckSchema);
