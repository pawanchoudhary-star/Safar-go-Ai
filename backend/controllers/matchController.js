const Match = require('../models/Match');
const Trip = require('../models/Trip');
const Company = require('../models/Company');
const { findMatches, scoreTripPair } = require('../services/matchingService');

// @desc    Get all matches involving any trip of the logged in user
// @route   GET /api/matches/my-matches
// @access  Private
const getMyMatches = async (req, res) => {
  try {
    // 1. Get all trip IDs belonging to current user
    const userTrips = await Trip.find({ userId: req.user._id }).select('_id');
    const userTripIds = userTrips.map((t) => t._id);

    if (userTripIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        matches: [],
      });
    }

    // 2. Find matches involving any of user's trips and not rejected
    const rawMatches = await Match.find({
      $or: [{ trip1Id: { $in: userTripIds } }, { trip2Id: { $in: userTripIds } }],
      status: { $ne: 'rejected' },
    })
      .sort({ matchScore: -1 })
      .populate({
        path: 'trip1Id',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'truckId', select: 'truckNumber truckType capacity' },
        ],
      })
      .populate({
        path: 'trip2Id',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'truckId', select: 'truckNumber truckType capacity' },
        ],
      });

    // 3. Format matches and attach company details for the OTHER truck owner
    const formattedMatches = await Promise.all(
      rawMatches.map(async (m) => {
        const t1 = m.trip1Id;
        const t2 = m.trip2Id;

        if (!t1 || !t2) return null;

        // Determine which trip is the user's trip and which is the matched trip
        const isUserTrip1 = String(t1.userId?._id || t1.userId) === String(req.user._id);
        const myTrip = isUserTrip1 ? t1 : t2;
        const matchedTrip = isUserTrip1 ? t2 : t1;

        // Filter out stale/out-of-date-window unconfirmed matches (e.g. months apart or inactive)
        if (m.status !== 'confirmed') {
          if (myTrip.status !== 'active' || matchedTrip.status !== 'active') {
            return null;
          }
          const liveScore = scoreTripPair(myTrip, matchedTrip);
          if (!liveScore || liveScore.matchScore < 50) {
            await Match.findByIdAndDelete(m._id);
            return null;
          }
        }

        // Fetch matched user profile & company details
        const matchedUser = await User.findById(matchedTrip.userId?._id || matchedTrip.userId).select('name phone averageRating totalRatings');
        const matchedUserCompany = await Company.findOne({
          userId: matchedTrip.userId?._id || matchedTrip.userId,
        });

        // Check if user confirmed
        const isParty1 = isUserTrip1;
        const myConfirmation = isParty1 ? m.party1Confirmed : m.party2Confirmed;
        const partnerConfirmation = isParty1 ? m.party2Confirmed : m.party1Confirmed;

        return {
          matchId: m._id,
          matchScore: m.matchScore,
          matchReasons: m.matchReasons,
          matchType: m.matchType,
          status: m.status,
          party1Confirmed: m.party1Confirmed,
          party2Confirmed: m.party2Confirmed,
          myConfirmation,
          partnerConfirmation,
          preBookingDiscountApplied: m.preBookingDiscountApplied,
          createdAt: m.createdAt,
          myTrip: {
            id: myTrip._id,
            fromCity: myTrip.fromCity,
            toCity: myTrip.toCity,
            departureDate: myTrip.departureDate,
            returnTripAvailable: myTrip.returnTripAvailable,
            returnDate: myTrip.returnDate,
            truck: myTrip.truckId,
          },
          matchedTrip: {
            id: matchedTrip._id,
            fromCity: matchedTrip.fromCity,
            toCity: matchedTrip.toCity,
            departureDate: matchedTrip.departureDate,
            returnTripAvailable: matchedTrip.returnTripAvailable,
            returnDate: matchedTrip.returnDate,
            returnCapacity: matchedTrip.returnCapacity,
            preBookingDiscount: matchedTrip.preBookingDiscount,
            notes: matchedTrip.notes,
            truck: matchedTrip.truckId,
            ownerId: matchedTrip.userId?._id || matchedTrip.userId,
            ownerName: matchedTrip.userId?.name || 'Truck Owner',
            ownerPhone: matchedTrip.userId?.phone || '',
            companyName: matchedUserCompany?.companyName || 'Transport Firm',
            companyCity: matchedUserCompany?.city || matchedTrip.fromCity,
            averageRating: matchedUser?.averageRating || 0,
            totalRatings: matchedUser?.totalRatings || 0,
          },
        };
      })
    );

    const validMatches = formattedMatches.filter(Boolean);

    res.status(200).json({
      success: true,
      count: validMatches.length,
      matches: validMatches,
    });
  } catch (error) {
    console.error('Get my matches error:', error);
    res.status(500).json({ message: 'Server error fetching matches: ' + error.message });
  }
};

// @desc    Reject a match (Mark as not interested)
// @route   POST /api/matches/:id/reject
// @access  Private
const rejectMatch = async (req, res) => {
  try {
    const matchId = req.params.id;

    const match = await Match.findById(matchId).populate('trip1Id trip2Id');
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const userIdStr = String(req.user._id);
    const trip1Owner = String(match.trip1Id?.userId || '');
    const trip2Owner = String(match.trip2Id?.userId || '');

    if (userIdStr !== trip1Owner && userIdStr !== trip2Owner) {
      return res.status(403).json({ message: 'Unauthorized to reject this match' });
    }

    match.status = 'rejected';
    await match.save();

    res.status(200).json({
      success: true,
      message: 'Match marked as rejected.',
    });
  } catch (error) {
    console.error('Reject match error:', error);
    res.status(500).json({ message: 'Server error rejecting match: ' + error.message });
  }
};

// @desc    Confirm booking for a match (Dual confirmation)
// @route   PATCH /api/matches/:id/confirm
// @access  Private
const Notification = require('../models/Notification');
const User = require('../models/User');

const confirmBooking = async (req, res) => {
  try {
    const matchId = req.params.id;

    const match = await Match.findById(matchId).populate('trip1Id trip2Id');
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const userIdStr = String(req.user._id);
    const trip1UserStr = String(match.trip1Id.userId);
    const trip2UserStr = String(match.trip2Id.userId);

    if (userIdStr !== trip1UserStr && userIdStr !== trip2UserStr) {
      return res.status(403).json({ message: 'Unauthorized to confirm this booking match' });
    }

    // Set confirmation flag for current user
    if (userIdStr === trip1UserStr) {
      match.party1Confirmed = true;
    }
    if (userIdStr === trip2UserStr) {
      match.party2Confirmed = true;
    }

    // Check pre-booking discount
    if (match.trip1Id.preBookingDiscount > 0 || match.trip2Id.preBookingDiscount > 0) {
      match.preBookingDiscountApplied = true;
    }

    // If both confirmed, update match status to 'confirmed'
    let isFullyConfirmed = false;
    if (match.party1Confirmed && match.party2Confirmed) {
      match.status = 'confirmed';
      isFullyConfirmed = true;
    }

    await match.save();

    // Trigger notification if fully confirmed
    if (isFullyConfirmed) {
      await Notification.create({
        userId: match.trip1Id.userId,
        type: 'booking_confirmed',
        message: `Booking confirmed for return route ${match.trip1Id.fromCity} ➔ ${match.trip1Id.toCity}!`,
        relatedId: match._id,
      });

      await Notification.create({
        userId: match.trip2Id.userId,
        type: 'booking_confirmed',
        message: `Booking confirmed for return route ${match.trip2Id.fromCity} ➔ ${match.trip2Id.toCity}!`,
        relatedId: match._id,
      });
    }

    res.status(200).json({
      success: true,
      message: isFullyConfirmed ? 'Booking fully confirmed by both parties!' : 'Your confirmation recorded. Waiting for partner to confirm.',
      match,
    });
  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({ message: 'Server error confirming booking: ' + error.message });
  }
};

// @desc    On-demand refresh AI matches for logged in user's active trips
// @route   POST /api/matches/refresh
// @access  Private
const refreshMatches = async (req, res) => {
  try {
    const userTrips = await Trip.find({ userId: req.user._id, status: 'active' }).populate('truckId');
    const userTripIds = userTrips.map((t) => t._id);

    // Clean up stale unconfirmed matches whose trips no longer satisfy route/date/capacity rules
    if (userTripIds.length > 0) {
      const existingMatches = await Match.find({
        $or: [{ trip1Id: { $in: userTripIds } }, { trip2Id: { $in: userTripIds } }],
        status: { $nin: ['confirmed', 'rejected'] },
      }).populate({
        path: 'trip1Id trip2Id',
        populate: { path: 'truckId', select: 'truckNumber truckType capacity' },
      });

      for (const m of existingMatches) {
        if (!m.trip1Id || !m.trip2Id || m.trip1Id.status !== 'active' || m.trip2Id.status !== 'active') {
          await Match.findByIdAndDelete(m._id);
          continue;
        }
        const liveScore = scoreTripPair(m.trip1Id, m.trip2Id);
        if (!liveScore || liveScore.matchScore < 50) {
          await Match.findByIdAndDelete(m._id);
        }
      }
    }

    let totalGenerated = 0;
    for (const trip of userTrips) {
      const newMatches = await findMatches(trip);
      totalGenerated += newMatches.length;
    }

    res.status(200).json({
      success: true,
      message: `Matches refreshed successfully. Found ${totalGenerated} matches.`,
      evaluatedTrips: userTrips.length,
    });
  } catch (error) {
    console.error('Refresh matches error:', error);
    res.status(500).json({ message: 'Server error refreshing matches: ' + error.message });
  }
};

module.exports = {
  getMyMatches,
  rejectMatch,
  confirmBooking,
  refreshMatches,
};
