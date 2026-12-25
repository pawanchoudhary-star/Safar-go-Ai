const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to generate JWT
const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    // Validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields (Name, Email, Phone, Password) are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check existing user
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { phone: phone.trim() }],
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase().trim()) {
        return res.status(400).json({ message: 'Email is already registered' });
      }
      if (existingUser.phone === phone.trim()) {
        return res.status(400).json({ message: 'Phone number is already registered' });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with fixed demo OTP "0000"
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password: hashedPassword,
      role: ['shipper', 'owner', 'driver'].includes(role) ? role : 'owner',
      otp: '0000',
      isVerified: false,
      profileCompleted: false,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please verify OTP.',
      userId: user._id,
      email: user.email,
      phone: user.phone,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration: ' + error.message });
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  try {
    const { identifier, otp } = req.body;

    if (!identifier || !otp) {
      return res.status(400).json({ message: 'User identifier and OTP are required' });
    }

    // Find user by email, phone or ID
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase().trim() },
        { phone: identifier.trim() },
        ...(identifier.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: identifier }] : []),
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: 'Account is already verified. You can proceed to log in.',
        isVerified: true,
      });
    }

    // Verify fixed OTP "0000" or stored user OTP
    if (otp !== '0000' && otp !== user.otp) {
      return res.status(400).json({ message: 'Invalid OTP. For demo, please enter 0000.' });
    }

    // Update user state
    user.isVerified = true;
    user.otp = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully! Your account is active.',
      isVerified: true,
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server error during OTP verification: ' + error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/Phone and Password are required' });
    }

    const cleanIdentifier = identifier.trim();
    const digitsOnly = cleanIdentifier.replace(/\D/g, '');
    const last10Digits = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : null;

    // Find user by email OR phone (flexible formatting for +91 / spaces)
    const orConditions = [
      { email: cleanIdentifier.toLowerCase() },
      { phone: cleanIdentifier },
    ];
    if (last10Digits) {
      orConditions.push({ phone: { $regex: `${last10Digits}$` } });
    }

    const user = await User.findOne({ $or: orConditions });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Password incorrect.' });
    }

    // Check verification state
    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Account not verified. Please verify your OTP to continue.',
        requiresVerification: true,
        identifier: user.email,
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan || 'free',
        driverProfile: user.driverProfile || {},
        isVerified: user.isVerified,
        profileCompleted: user.profileCompleted,
        averageRating: user.averageRating || 0,
        totalRatings: user.totalRatings || 0,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login: ' + error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Server error fetching user profile: ' + error.message });
  }
};

// @desc    Switch user account role
// @route   PATCH /api/auth/role
// @access  Private
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['shipper', 'owner', 'driver'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be shipper, owner, or driver.' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { role },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: `Account role switched to ${role}`,
      user,
    });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ message: 'Server error switching role: ' + error.message });
  }
};

// @desc    Update subscription tier
// @route   PATCH /api/auth/subscription
// @access  Private
const updateSubscriptionPlan = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!['free', 'premium', 'business'].includes(plan)) {
      return res.status(400).json({ message: 'Invalid subscription plan' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { subscriptionPlan: plan },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: `Subscribed to ${plan.toUpperCase()} tier!`,
      user,
    });
  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({ message: 'Server error updating subscription: ' + error.message });
  }
};

module.exports = {
  registerUser,
  verifyOTP,
  loginUser,
  getMe,
  updateUserRole,
  updateSubscriptionPlan,
};
