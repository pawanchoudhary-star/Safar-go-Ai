const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    truckId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Truck',
      required: [true, 'Truck selection is required'],
    },
    fromCity: {
      type: String,
      required: [true, 'Origin city (From) is required'],
      trim: true,
    },
    fromLocation: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    toCity: {
      type: String,
      required: [true, 'Destination city (To) is required'],
      trim: true,
    },
    toLocation: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    departureDate: {
      type: Date,
      required: [true, 'Departure date is required'],
    },
    intermediateStops: {
      type: [String],
      default: [],
    },
    returnTripAvailable: {
      type: Boolean,
      default: false,
    },
    returnDate: {
      type: Date,
      default: null,
    },
    returnCapacity: {
      type: Number,
      default: null,
    },
    preBookingDiscount: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    currentLocation: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
      lastUpdated: { type: Date, default: Date.now },
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Trip', tripSchema);
