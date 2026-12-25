const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
      default: '0000',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['shipper', 'owner', 'fleet_owner', 'driver', 'admin'],
      default: 'owner',
    },
    subscriptionPlan: {
      type: String,
      enum: ['free', 'premium', 'business'],
      default: 'free',
    },
    driverProfile: {
      licenseNumber: { type: String, default: '' },
      licenseType: { type: String, default: 'Heavy Commercial Vehicle (HCV)' },
      experience: { type: String, default: '' },
      emergencyContact: { type: String, default: '' },
      assignedTruckNumber: { type: String, default: '' },
      verified: { type: Boolean, default: false },
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
