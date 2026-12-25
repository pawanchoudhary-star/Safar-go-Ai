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
 * Build ordered unique city sequence [from, ...stops, to] and index map
 */
const buildRouteOrder = (trip) => {
  const raw = [
    cleanCity(trip.fromCity),
    ...(trip.intermediateStops || []).map(cleanCity),
    cleanCity(trip.toCity),
  ].filter(Boolean);

  const ordered = [];
  const posMap = new Map();
  for (const city of raw) {
    if (!posMap.has(city)) {
      posMap.set(city, ordered.length);
      ordered.push(city);
    }
  }
  return { ordered, posMap };
};

/**
 * Score a pair of trips for return-backhaul compatibility.
 * Rejects exact same-direction trips and partial matches moving in the same direction
 * based on the ordered sequence of cities (origin -> stops -> destination).
 */
const scoreTripPair = (tripA, tripB) => {
  const fromA = cleanCity(tripA.fromCity);
  const toA = cleanCity(tripA.toCity);
  const fromB = cleanCity(tripB.fromCity);
  const toB = cleanCity(tripB.toCity);

  if (!fromA || !toA || !fromB || !toB) return null;

  // Exclude exact same-direction trips (A -> B paired with A -> B)
  if (fromA === fromB && toA === toB) {
    return null;
  }

  const routeA = buildRouteOrder(tripA);
  const routeB = buildRouteOrder(tripB);

  const sharedCities = routeA.ordered.filter((city) => routeB.posMap.has(city));
  if (sharedCities.length === 0) {
    return null;
  }

  let routeScore = 0;
  let matchType = 'partial_overlap';
  const reasons = [];

  // A) ROUTE OVERLAP MATCHING (50 Points Max)
  // 1. Direct Reverse Return Route (A -> B and B -> A)
  if (fromA === toB && toA === fromB) {
    routeScore = 50;
    matchType = 'exact_return';
    reasons.push(`Direct return route match: ${tripA.fromCity} ➔ ${tripA.toCity}`);
  }
  // 2. Partial Return Route Overlap — verify direction using ordered city positions
  else {
    if (sharedCities.length >= 2) {
      let sameOrderPairs = 0;
      let reverseOrderPairs = 0;

      for (let i = 0; i < sharedCities.length; i++) {
        for (let j = i + 1; j < sharedCities.length; j++) {
          const c1 = sharedCities[i];
          const c2 = sharedCities[j];
          // routeA already has posA(c1) < posA(c2)
          if (routeB.posMap.get(c1) < routeB.posMap.get(c2)) {
            sameOrderPairs += 1;
          } else if (routeB.posMap.get(c1) > routeB.posMap.get(c2)) {
            reverseOrderPairs += 1;
          }
        }
      }

      // Reject if both trips travel in the same direction along their shared cities
      if (sameOrderPairs >= reverseOrderPairs) {
        return null;
      }
    } else {
      // Single shared city: reject if both start at the same origin or both end at the same destination
      if (fromA === fromB || toA === toB) {
        return null;
      }
    }

    routeScore = 30;
    matchType = 'partial_overlap';
    reasons.push(
      `Return corridor overlap: ${tripA.fromCity} ➔ ${tripA.toCity} with ${tripB.fromCity} ➔ ${tripB.toCity}`
    );
  }

  // B) DATE PROXIMITY MATCHING (30 Points Max — Reject if > 7 days apart)
  const date1 = tripA.returnDate ? new Date(tripA.returnDate) : new Date(tripA.departureDate);
  const date2 = tripB.departureDate ? new Date(tripB.departureDate) : new Date(tripB.createdAt || Date.now());

  if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
    return null;
  }

  const diffMs = Math.abs(date1.getTime() - date2.getTime());
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays > 7) {
    return null;
  }

  let dateScore = 0;
  if (diffDays <= 0.5) {
    dateScore = 30;
    reasons.push('Exact date match: Departure/Return on same day');
  } else if (diffDays <= 1.5) {
    dateScore = 25;
    reasons.push('High date proximity: Within 1 day of schedule');
  } else if (diffDays <= 3.0) {
    dateScore = 18;
    reasons.push('Good date proximity: Within 3 days of schedule');
  } else if (diffDays <= 5.0) {
    dateScore = 10;
    reasons.push('Schedule proximity: Within 5 days');
  } else {
    dateScore = 4;
    reasons.push('Schedule proximity: Within 7 days');
  }

  // C) CAPACITY COMPATIBILITY MATCHING (20 Points Max)
  const capA = tripA.returnCapacity || tripA.truckId?.capacity || 10;
  const capB = tripB.returnCapacity || tripB.truckId?.capacity || 10;
  const capRatio = Math.min(capA, capB) / Math.max(capA, capB);

  let capacityScore = 0;
  if (capRatio >= 0.7) {
    capacityScore = 20;
    reasons.push(`Optimal capacity match (${capA} Tons vs ${capB} Tons)`);
  } else if (capRatio >= 0.4) {
    capacityScore = 10;
    reasons.push(`Acceptable capacity fit (${capA} Tons vs ${capB} Tons)`);
  }

  const totalScore = Math.min(100, routeScore + dateScore + capacityScore);

  return {
    matchScore: totalScore,
    matchReasons: reasons,
    matchType,
  };
};

/**
 * Core Algorithmic AI Matching Engine
 */
const findMatches = async (newTrip) => {
  try {
    console.log(`[AI Matching Engine] Executing match check for Trip ${newTrip._id}...`);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const candidates = await Trip.find({
      userId: { $ne: newTrip.userId },
      status: 'active',
      departureDate: { $gte: todayStart },
    }).populate('truckId');

    const generatedMatches = [];

    for (const otherTrip of candidates) {
      const [t1, t2] =
        String(newTrip._id) < String(otherTrip._id)
          ? [newTrip._id, otherTrip._id]
          : [otherTrip._id, newTrip._id];

      const existingMatch = await Match.findOne({ trip1Id: t1, trip2Id: t2 });
      const scored = scoreTripPair(newTrip, otherTrip);

      if (!scored || scored.matchScore < 50) {
        if (existingMatch && existingMatch.status !== 'confirmed') {
          await existingMatch.deleteOne();
        }
        continue;
      }

      if (existingMatch) {
        existingMatch.matchScore = scored.matchScore;
        existingMatch.matchReasons = scored.matchReasons;
        existingMatch.matchType = scored.matchType;
        await existingMatch.save();
        generatedMatches.push(existingMatch);
      } else {
        const matchDoc = await Match.create({
          trip1Id: t1,
          trip2Id: t2,
          matchScore: scored.matchScore,
          matchReasons: scored.matchReasons,
          matchType: scored.matchType,
        });

        try {
          await Notification.create({
            userId: newTrip.userId,
            type: 'new_match',
            message: `New match found: ${scored.matchScore}% match with ${otherTrip.fromCity} ➔ ${otherTrip.toCity} route`,
            relatedId: matchDoc._id,
          });

          await Notification.create({
            userId: otherTrip.userId,
            type: 'new_match',
            message: `New match found: ${scored.matchScore}% match with ${newTrip.fromCity} ➔ ${newTrip.toCity} route`,
            relatedId: matchDoc._id,
          });
        } catch (nErr) {
          console.error('Notification creation error:', nErr.message);
        }

        generatedMatches.push(matchDoc);
      }
    }

    console.log(
      `[AI Matching Engine] Evaluated ${candidates.length} candidate trips. Generated ${generatedMatches.length} matches.`
    );
    return generatedMatches;
  } catch (error) {
    console.error('Matching Engine execution error:', error);
    return [];
  }
};

module.exports = {
  findMatches,
  scoreTripPair,
}
;
