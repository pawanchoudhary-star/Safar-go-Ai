const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    trip1Id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    trip2Id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    matchReasons: [
      {
        type: String,
      },
    ],
    matchType: {
      type: String,
      enum: ['exact_return', 'partial_overlap'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'contacted', 'confirmed', 'rejected'],
      default: 'pending',
    },
    party1Confirmed: {
      type: Boolean,
      default: false,
    },
    party2Confirmed: {
      type: Boolean,
      default: false,
    },
    preBookingDiscountApplied: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Match', matchSchema);
