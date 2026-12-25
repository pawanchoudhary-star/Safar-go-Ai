const Rating = require('../models/Rating');
const User = require('../models/User');
const Match = require('../models/Match');
const Notification = require('../models/Notification');

// @desc    Submit a partner rating for a match
// @route   POST /api/ratings
// @access  Private
const submitRating = async (req, res) => {
  try {
    const { matchId, toUserId, stars, comment } = req.body;
    const fromUserId = req.user._id;

    if (!matchId || !toUserId || !stars) {
      return res.status(400).json({ message: 'matchId, toUserId, and 1-5 star rating are required' });
    }

    if (String(fromUserId) === String(toUserId)) {
      return res.status(400).json({ message: 'Self-rating is not allowed' });
    }

    if (stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Stars rating must be between 1 and 5' });
    }

    const match = await Match.findById(matchId).populate('trip1Id trip2Id');
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const trip1Owner = String(match.trip1Id?.userId || '');
    const trip2Owner = String(match.trip2Id?.userId || '');
    const participants = [trip1Owner, trip2Owner];

    if (!participants.includes(String(fromUserId)) || !participants.includes(String(toUserId))) {
      return res.status(403).json({ message: 'Both users must belong to this match to submit a rating' });
    }

    // Check duplicate rating
    const existing = await Rating.findOne({ matchId, fromUserId });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted a rating for this match' });
    }

    // Save rating
    const rating = await Rating.create({
      matchId,
      fromUserId,
      toUserId,
      stars: Number(stars),
      comment: comment ? comment.trim() : '',
    });

    // Recalculate target user's rating metrics
    const userRatings = await Rating.find({ toUserId });
    const count = userRatings.length;
    const sum = userRatings.reduce((acc, r) => acc + r.stars, 0);
    const avg = Number((sum / count).toFixed(1));

    await User.findByIdAndUpdate(toUserId, {
      averageRating: avg,
      totalRatings: count,
    });

    // Send notification to rated user
    await Notification.create({
      userId: toUserId,
      type: 'rating_received',
      message: `You received a ${stars}-star rating from ${req.user.name}`,
      relatedId: matchId,
    });

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully!',
      rating,
      userMetrics: { averageRating: avg, totalRatings: count },
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Server error submitting rating: ' + error.message });
  }
};

// @desc    Get user's rating summary and feedback
// @route   GET /api/ratings/:userId
// @access  Private
const getUserRatings = async (req, res) => {
  try {
    const { userId } = req.params;
    const targetUser = await User.findById(userId).select('name averageRating totalRatings');

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const ratings = await Rating.find({ toUserId: userId })
      .populate('fromUserId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user: targetUser,
      averageRating: targetUser.averageRating,
      totalRatings: targetUser.totalRatings,
      ratings,
    });
  } catch (error) {
    console.error('Get user ratings error:', error);
    res.status(500).json({ message: 'Server error fetching ratings: ' + error.message });
  }
};

module.exports = {
  submitRating,
  getUserRatings,
};
