const Trip = require('../models/Trip');
const Match = require('../models/Match');
const Notification = require('../models/Notification');

/**
 * Clean & Normalize City Strings
 */
const cleanCity = (city) => {
  if (!city) return '';
  return String(city).toLowerCase().trim().replace(/[^a-z0-9]/g, '');
};

/**
 * Core Algorithmic AI Matching Engine
 * 
 * Evaluates route overlap, date proximity, and load capacity to generate
 * high-probability return-load matches between truck owners.
 */
const findMatches = async (newTrip) => {
  try {
    console.log(`[AI Matching Engine] Executing match check for Trip ${newTrip._id}...`);

    // Fetch candidate trips (excluding trips by the same user and non-active status)
    const candidates = await Trip.find({
      userId: { $ne: newTrip.userId },
      status: 'active',
    }).populate('truckId');

    const generatedMatches = [];

    for (const otherTrip of candidates) {
      let routeScore = 0;
      let matchType = 'partial_overlap';
      const reasons = [];

      const newFrom = cleanCity(newTrip.fromCity);
      const newTo = cleanCity(newTrip.toCity);
      const otherFrom = cleanCity(otherTrip.fromCity);
      const otherTo = cleanCity(otherTrip.toCity);

      const newStops = (newTrip.intermediateStops || []).map(cleanCity);
      const otherStops = (otherTrip.intermediateStops || []).map(cleanCity);

      // A) ROUTE OVERLAP MATCHING (50 Points Max)
      // 1. Direct Reverse Return Route (A -> B and B -> A)
      if (newFrom === otherTo && newTo === otherFrom) {
        routeScore = 50;
        matchType = 'exact_return';
        reasons.push(`Direct return route match: ${newTrip.fromCity} ➔ ${newTrip.toCity}`);
      }
      // 2. Same Direction Route Match (A -> B and A -> B)
      else if (newFrom === otherFrom && newTo === otherTo) {
        routeScore = 40;
        matchType = 'exact_return';
        reasons.push(`Direct corridor match: Both trips on ${newTrip.fromCity} ➔ ${newTrip.toCity}`);
      }
      // 3. Partial Route Overlap via Intermediate Stops
      else {
        const hasStartOverlap = newFrom === otherFrom || newStops.includes(otherFrom) || otherStops.includes(newFrom);
        const hasEndOverlap = newTo === otherTo || newStops.includes(otherTo) || otherStops.includes(newTo);

        if (hasStartOverlap || hasEndOverlap) {
          routeScore = 30;
          matchType = 'partial_overlap';
          reasons.push(`Route corridor overlap between ${newTrip.fromCity} and ${otherTrip.fromCity}`);
        } else {
          continue; // No route compatibility
        }
      }

      // B) DATE PROXIMITY MATCHING (30 Points Max)
      const date1 = newTrip.returnDate ? new Date(newTrip.returnDate) : new Date(newTrip.departureDate);
      const date2 = otherTrip.departureDate ? new Date(otherTrip.departureDate) : new Date(otherTrip.createdAt);

      const diffMs = Math.abs(date1.getTime() - date2.getTime());
      const diffDays = diffMs / (1000 * 60 * 60 * 24);

      let dateScore = 0;
      if (diffDays <= 0.5) {
        dateScore = 30;
        reasons.push(`Exact date match: Departure/Return on same day`);
      } else if (diffDays <= 1.5) {
        dateScore = 25;
        reasons.push(`High date proximity: Within 1 day of schedule`);
      } else if (diffDays <= 2.5) {
        dateScore = 15;
        reasons.push(`Good date proximity: Within 2 days of schedule`);
      } else if (diffDays <= 3.5) {
        dateScore = 5;
        reasons.push(`Fair date proximity: Within 3 days of schedule`);
      } else {
        dateScore = 0;
      }

      // C) CAPACITY COMPATIBILITY MATCHING (20 Points Max)
      let capacityScore = 20;
      const newCap = newTrip.returnCapacity || newTrip.truckId?.capacity || 10;
      const otherCap = otherTrip.returnCapacity || otherTrip.truckId?.capacity || 10;

      const capRatio = Math.min(newCap, otherCap) / Math.max(newCap, otherCap);
      if (capRatio >= 0.7) {
        capacityScore = 20;
        reasons.push(`Optimal capacity match (${newCap} Tons vs ${otherCap} Tons)`);
      } else {
        capacityScore = 10;
        reasons.push(`Acceptable capacity fit (${newCap} Tons vs ${otherCap} Tons)`);
      }

      // D) TOTAL SCORE COMPUTATION
      const totalScore = Math.min(100, routeScore + dateScore + capacityScore);

      // Save match if total score >= 40
      if (totalScore >= 40) {
        const [t1, t2] = String(newTrip._id) < String(otherTrip._id)
          ? [newTrip._id, otherTrip._id]
          : [otherTrip._id, newTrip._id];

        const matchDoc = await Match.findOneAndUpdate(
          { trip1Id: t1, trip2Id: t2 },
          {
            trip1Id: t1,
            trip2Id: t2,
            matchScore: totalScore,
            matchReasons: reasons,
            matchType,
          },
          { upsert: true, new: true }
        );

        // Create 'new_match' notification for both owners if new
        try {
          await Notification.create({
            userId: newTrip.userId,
            type: 'new_match',
            message: `New match found: ${totalScore}% match with ${otherTrip.fromCity} ➔ ${otherTrip.toCity} route`,
            relatedId: matchDoc._id,
          });

          await Notification.create({
            userId: otherTrip.userId,
            type: 'new_match',
            message: `New match found: ${totalScore}% match with ${newTrip.fromCity} ➔ ${newTrip.toCity} route`,
            relatedId: matchDoc._id,
          });
        } catch (nErr) {
          // Notification duplicate ignore
        }

        generatedMatches.push(matchDoc);
      }
    }

    console.log(`[AI Matching Engine] Evaluated ${candidates.length} candidate trips. Generated ${generatedMatches.length} matches.`);
    return generatedMatches;
  } catch (error) {
    console.error('Matching Engine execution error:', error);
    return [];
  }
};

module.exports = {
  findMatches,
};
