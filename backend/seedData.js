const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import Mongoose Models
const User = require('./models/User');
const Company = require('./models/Company');
const Truck = require('./models/Truck');
const Trip = require('./models/Trip');
const Match = require('./models/Match');
const Message = require('./models/Message');
const Notification = require('./models/Notification');
const Rating = require('./models/Rating');

// Import Matching Engine
const { findMatches } = require('./services/matchingService');

require('dotenv').config();

// MongoDB Connection
const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/backload_ai';

// City GPS Coordinates Map (Real-world Indian Lat/Lngs)
const CITY_COORDS = {
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Delhi: { lat: 28.6139, lng: 77.2090 },
  Kotputli: { lat: 27.7024, lng: 76.2008 },
  Shahjahanpur: { lat: 27.8804, lng: 79.9050 },
  Gurugram: { lat: 28.4595, lng: 77.0266 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Udaipur: { lat: 24.5854, lng: 73.7125 },
  Himmatnagar: { lat: 23.5979, lng: 72.9698 },
  Sikar: { lat: 27.6094, lng: 75.1398 },
  Ringas: { lat: 27.3563, lng: 75.5661 },
  Mumbai: { lat: 19.0760, lng: 72.8777 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Lonavala: { lat: 18.7557, lng: 73.4091 },
  Khandala: { lat: 18.7500, lng: 73.3667 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Vellore: { lat: 12.9165, lng: 79.1325 },
  Krishnagiri: { lat: 12.5186, lng: 78.2138 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Agra: { lat: 27.1767, lng: 78.0081 },
  Kanpur: { lat: 26.4499, lng: 80.3319 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Varanasi: { lat: 25.3176, lng: 82.9739 },
  Ajmer: { lat: 26.4499, lng: 74.6399 },
  Kishangarh: { lat: 26.5744, lng: 74.8690 },
  Surat: { lat: 21.1702, lng: 72.8311 },
  Ludhiana: { lat: 30.9010, lng: 75.8573 },
  Hyderabad: { lat: 17.3850, lng: 78.4867 },
};

async function seedDatabase() {
  console.log('=== STARTING BACKLOAD AI COMPREHENSIVE SEEDING SCRIPT ===\n');

  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB:', MONGO_URI);

    // 1. CLEAR EXISTING DATA
    console.log('\n1. Clearing existing demo data from database...');
    await User.deleteMany({});
    await Company.deleteMany({});
    await Truck.deleteMany({});
    await Trip.deleteMany({});
    await Match.deleteMany({});
    await Message.deleteMany({});
    await Notification.deleteMany({});
    await Rating.deleteMany({});
    console.log('Database successfully cleared.');

    // Common Password Hash from .env
    const seedPassword = process.env.SEED_DEMO_PASSWORD;
    if (!seedPassword) {
      throw new Error('SEED_DEMO_PASSWORD must be set in backend/.env before seeding');
    }
    const hashedPassword = await bcrypt.hash(seedPassword, 10);

    // 2. SEED 12 OWNER ACCOUNTS & COMPANIES
    console.log('\n2. Seeding 12 Transport Owner Accounts & Firm Profiles...');
    const ownersData = [
      { name: 'Rahul Sharma', email: 'rahul.jaipur@choudharyroadlines.com', phone: '9829011111', companyName: 'Choudhary Roadlines', city: 'Jaipur', address: 'Plot 14, VKIA Transport Nagar' },
      { name: 'Vikram Singh', email: 'vikram.delhi@singhtransport.com', phone: '9811022222', companyName: 'Singh Transport Co.', city: 'Delhi', address: 'Sanjay Gandhi Transport Nagar, GT Road' },
      { name: 'Priya Patel', email: 'priya.ahmedabad@patelcargo.com', phone: '9898033333', companyName: 'Patel Cargo Movers', city: 'Ahmedabad', address: 'Opp. Aslali Transport Hub' },
      { name: 'Amit Sharma', email: 'sharma.logistics@gmail.com', phone: '9414044444', companyName: 'Sharma Logistics', city: 'Jaipur', address: 'Road No 9, Vishwakarma Industrial Area' },
      { name: 'Rajesh Saini', email: 'rajesh.sikar@rajasthanfreight.com', phone: '9413055555', companyName: 'Rajasthan Freight Carriers', city: 'Sikar', address: 'Jaipur Road, Near Bypass' },
      { name: 'Suresh Patil', email: 'suresh.patil@konkantransport.in', phone: '9820066666', companyName: 'Konkan Transport', city: 'Mumbai', address: 'Cotton Green, Kalamboli Warehousing' },
      { name: 'Ganesh Deshmukh', email: 'ganesh.pune@deccanroadways.com', phone: '9822077777', companyName: 'Deccan Roadways', city: 'Pune', address: 'Nigdi Pradhikaran Transport Hub' },
      { name: 'Kamesh Reddy', email: 'kamesh.reddy@southstarlogistics.com', phone: '9845088888', companyName: 'South Star Logistics', city: 'Bengaluru', address: 'Peenya Industrial Area 2nd Stage' },
      { name: 'Anjali Iyer', email: 'anjali.iyer@tncarriers.com', phone: '9840099999', companyName: 'Tamil Nadu Carriers', city: 'Chennai', address: 'Madhavaram Freight Hub' },
      { name: 'Alok Verma', email: 'alok.verma@awadhtransport.com', phone: '9415100000', companyName: 'Awadh Transport', city: 'Lucknow', address: 'Transport Nagar, Kanpur Road' },
      { name: 'Debashis Banerjee', email: 'debashis.b@bengalfreight.in', phone: '9830111111', companyName: 'Bengal Freight Lines', city: 'Kolkata', address: 'Dankuni Freight Hub, Hooghly' },
      { name: 'Mohan Lal', email: 'mohan.lal@ajmerroadlines.com', phone: '9414122222', companyName: 'Ajmer Roadlines', city: 'Ajmer', address: 'Parbatpura Industrial Area' },
    ];

    const seededOwners = [];
    for (const o of ownersData) {
      const user = await User.create({
        name: o.name,
        email: o.email,
        phone: o.phone,
        password: hashedPassword,
        isVerified: true,
        profileCompleted: true,
      });

      const coords = CITY_COORDS[o.city] || { lat: 26.9124, lng: 75.7873 };

      const company = await Company.create({
        userId: user._id,
        companyName: o.companyName,
        gstNumber: `08AAAAA${Math.floor(1000 + Math.random() * 9000)}A1Z${Math.floor(Math.random() * 9)}`,
        address: o.address,
        city: o.city,
        location: coords,
      });

      seededOwners.push({ user, company });
    }
    console.log(`Created ${seededOwners.length} Owner Accounts & Companies.`);

    // 3. SEED FLEET TRUCKS FOR OWNERS
    console.log('\n3. Seeding Fleet Trucks for Owners...');
    const trucksData = [
      { ownerIdx: 0, truckNumber: 'RJ14GA1234', capacity: 12, truckType: 'Open Body' },
      { ownerIdx: 1, truckNumber: 'DL1LAB5678', capacity: 12, truckType: 'Closed Container' },
      { ownerIdx: 1, truckNumber: 'DL01CD9900', capacity: 18, truckType: 'Trailer' },
      { ownerIdx: 2, truckNumber: 'GJ01AB4321', capacity: 10, truckType: 'Open Body' },
      { ownerIdx: 3, truckNumber: 'RJ14CD9876', capacity: 8, truckType: 'Closed Container' },
      { ownerIdx: 4, truckNumber: 'RJ23EF1122', capacity: 6, truckType: 'Open Body' },
      { ownerIdx: 5, truckNumber: 'MH02GH3344', capacity: 15, truckType: 'Closed Container' },
      { ownerIdx: 5, truckNumber: 'MH04JK8899', capacity: 12, truckType: 'Open Body' },
      { ownerIdx: 6, truckNumber: 'MH12IJ5566', capacity: 10, truckType: 'Closed Container' },
      { ownerIdx: 7, truckNumber: 'KA05KL7788', capacity: 12, truckType: 'Refrigerated' },
      { ownerIdx: 8, truckNumber: 'TN09MN9900', capacity: 10, truckType: 'Open Body' },
      { ownerIdx: 9, truckNumber: 'UP32OP1234', capacity: 8, truckType: 'Closed Container' },
      { ownerIdx: 10, truckNumber: 'WB06QR5678', capacity: 12, truckType: 'Closed Container' },
      { ownerIdx: 11, truckNumber: 'RJ01ST9012', capacity: 10, truckType: 'Open Body' },
    ];

    const seededTrucks = [];
    for (const t of trucksData) {
      const owner = seededOwners[t.ownerIdx];
      const truck = await Truck.create({
        userId: owner.user._id,
        truckNumber: t.truckNumber,
        capacity: t.capacity,
        truckType: t.truckType,
      });
      seededTrucks.push(truck);
    }
    console.log(`Created ${seededTrucks.length} Fleet Vehicle Documents.`);

    // 4. SEED ROUTE CORRIDOR TRIPS
    console.log('\n4. Seeding Outbound & Return Trip Corridors across India...');
    const now = Date.now();
    const dayMs = 86400000;

    const tripsToSeed = [
      // Corridor A: Jaipur <-> Delhi
      { ownerIdx: 0, truckIdx: 0, from: 'Jaipur', to: 'Delhi', stops: ['Kotputli', 'Gurugram'], depDays: 1, returnDays: 3, returnCap: 12, discount: 10 },
      { ownerIdx: 1, truckIdx: 1, from: 'Delhi', to: 'Jaipur', stops: ['Shahjahanpur', 'Kotputli'], depDays: 2, returnDays: 4, returnCap: 10, discount: 15 },

      // Corridor B: Jaipur <-> Ahmedabad
      { ownerIdx: 0, truckIdx: 0, from: 'Jaipur', to: 'Ahmedabad', stops: ['Udaipur', 'Himmatnagar'], depDays: 3, returnDays: 6, returnCap: 12, discount: 10 },
      { ownerIdx: 2, truckIdx: 3, from: 'Ahmedabad', to: 'Jaipur', stops: ['Himmatnagar', 'Udaipur'], depDays: 4, returnDays: 7, returnCap: 10, discount: 5 },

      // Corridor C: Jaipur <-> Sikar
      { ownerIdx: 3, truckIdx: 4, from: 'Jaipur', to: 'Sikar', stops: ['Ringas'], depDays: 2, returnDays: 4, returnCap: 8, discount: 10 },
      { ownerIdx: 4, truckIdx: 5, from: 'Sikar', to: 'Jaipur', stops: ['Ringas'], depDays: 2, returnDays: 5, returnCap: 6, discount: 12 },

      // Corridor D: Mumbai <-> Pune
      { ownerIdx: 5, truckIdx: 6, from: 'Mumbai', to: 'Pune', stops: ['Lonavala', 'Khandala'], depDays: 1, returnDays: 3, returnCap: 15, discount: 20 },
      { ownerIdx: 6, truckIdx: 8, from: 'Pune', to: 'Mumbai', stops: ['Lonavala'], depDays: 2, returnDays: 4, returnCap: 10, discount: 10 },

      // Corridor E: Bengaluru <-> Chennai
      { ownerIdx: 7, truckIdx: 9, from: 'Bengaluru', to: 'Chennai', stops: ['Krishnagiri', 'Vellore'], depDays: 2, returnDays: 5, returnCap: 12, discount: 15 },
      { ownerIdx: 8, truckIdx: 10, from: 'Chennai', to: 'Bengaluru', stops: ['Vellore', 'Krishnagiri'], depDays: 3, returnDays: 6, returnCap: 10, discount: 10 },

      // Corridor F: Delhi <-> Lucknow
      { ownerIdx: 1, truckIdx: 2, from: 'Delhi', to: 'Lucknow', stops: ['Agra', 'Kanpur'], depDays: 4, returnDays: 7, returnCap: 16, discount: 10 },
      { ownerIdx: 9, truckIdx: 11, from: 'Lucknow', to: 'Delhi', stops: ['Kanpur', 'Agra'], depDays: 5, returnDays: 8, returnCap: 8, discount: 5 },

      // Corridor G: Kolkata <-> Delhi
      { ownerIdx: 10, truckIdx: 12, from: 'Kolkata', to: 'Delhi', stops: ['Varanasi', 'Kanpur'], depDays: 5, returnDays: 10, returnCap: 12, discount: 10 },

      // Corridor H: Jaipur <-> Ajmer
      { ownerIdx: 11, truckIdx: 13, from: 'Ajmer', to: 'Jaipur', stops: ['Kishangarh'], depDays: 1, returnDays: 3, returnCap: 10, discount: 10 },

      // Partial Match Test Trip: Udaipur -> Jaipur
      { ownerIdx: 2, truckIdx: 3, from: 'Udaipur', to: 'Jaipur', stops: [], depDays: 3, returnDays: 5, returnCap: 10, discount: 5 },

      // Sample Marketplace Return Load Corridors (shown in Find Return Loads)
      { ownerIdx: 5, truckIdx: 6, from: 'Surat', to: 'Mumbai', stops: ['Vapi'], depDays: 2, returnDays: 4, returnCap: 16, discount: 10, notes: 'Textiles & Polymer Granules' },
      { ownerIdx: 1, truckIdx: 2, from: 'Ludhiana', to: 'Delhi', stops: ['Ambala'], depDays: 3, returnDays: 5, returnCap: 14, discount: 10, notes: 'Auto Components & Hardware' },
      { ownerIdx: 7, truckIdx: 9, from: 'Bengaluru', to: 'Hyderabad', stops: ['Kurnool'], depDays: 4, returnDays: 6, returnCap: 10, discount: 12, notes: 'Pharmaceutical & Cold-Chain Cargo' },

      // Historical Completed Trip for Rating Demo
      { ownerIdx: 0, truckIdx: 0, from: 'Jaipur', to: 'Delhi', stops: ['Gurugram'], depDays: -10, returnDays: -7, returnCap: 12, discount: 10, isPast: true },
      { ownerIdx: 1, truckIdx: 1, from: 'Delhi', to: 'Jaipur', stops: ['Kotputli'], depDays: -9, returnDays: -6, returnCap: 12, discount: 10, isPast: true },
    ];

    const seededTrips = [];
    for (const t of tripsToSeed) {
      const owner = seededOwners[t.ownerIdx];
      const truck = seededTrucks[t.truckIdx];

      const fromCoord = CITY_COORDS[t.from] || { lat: 26.9124, lng: 75.7873 };
      const toCoord = CITY_COORDS[t.to] || { lat: 28.6139, lng: 77.2090 };

      const depDate = new Date(now + t.depDays * dayMs);
      const retDate = new Date(now + t.returnDays * dayMs);

      const trip = await Trip.create({
        userId: owner.user._id,
        truckId: truck._id,
        fromCity: t.from,
        fromLocation: fromCoord,
        toCity: t.to,
        toLocation: toCoord,
        departureDate: depDate,
        intermediateStops: t.stops,
        returnTripAvailable: true,
        returnDate: retDate,
        returnCapacity: t.returnCap,
        preBookingDiscount: t.discount,
        notes: t.notes || 'Regular return load dispatch. Preferred goods: palletized industrial cargo.',
        status: t.isPast ? 'completed' : 'active',
        currentLocation: {
          lat: fromCoord.lat + (toCoord.lat - fromCoord.lat) * 0.3,
          lng: fromCoord.lng + (toCoord.lng - fromCoord.lng) * 0.3,
          lastUpdated: new Date(),
        },
      });

      seededTrips.push(trip);
    }
    console.log(`Created ${seededTrips.length} Active & Historical Trip Records.`);

    // 5. RUN AI MATCHING ENGINE ON ALL TRIPS
    console.log('\n5. Executing Core AI Matching Engine on all seeded trips...');
    for (const trip of seededTrips) {
      if (trip.status === 'active') {
        await findMatches(trip);
      }
    }

    const allMatches = await Match.find({}).populate('trip1Id trip2Id');
    console.log(`Matching Engine Generated ${allMatches.length} AI Route Matches.`);

    // 6. SEED MATCH LIFECYCLE (Contacted, Confirmed, Rated)
    console.log('\n6. Setting up Match Lifecycles (Pending, Contacted, Confirmed, Rated)...');
    if (allMatches.length >= 2) {
      // Match 1: Contacted + Chat Messages
      const contactedMatch = allMatches[0];
      contactedMatch.status = 'contacted';
      await contactedMatch.save();

      const user1 = contactedMatch.trip1Id.userId;
      const user2 = contactedMatch.trip2Id.userId;

      await Message.create({
        matchId: contactedMatch._id,
        senderId: user1,
        text: `Hello! I noticed a high return match score for our ${contactedMatch.trip1Id.fromCity} ➔ ${contactedMatch.trip1Id.toCity} route.`,
      });

      await Message.create({
        matchId: contactedMatch._id,
        senderId: user2,
        text: `Hi! Yes, our truck is scheduled for that departure. We can carry your return payload.`,
      });

      // Match 2: Fully Confirmed
      const confirmedMatch = allMatches[1];
      confirmedMatch.status = 'confirmed';
      confirmedMatch.party1Confirmed = true;
      confirmedMatch.party2Confirmed = true;
      confirmedMatch.preBookingDiscountApplied = true;
      await confirmedMatch.save();
    }

    // Historical Completed Match Rating Seeding
    const pastTrip1 = seededTrips[seededTrips.length - 2];
    const pastTrip2 = seededTrips[seededTrips.length - 1];

    if (pastTrip1 && pastTrip2) {
      const pastMatchDoc = await Match.create({
        trip1Id: pastTrip1._id,
        trip2Id: pastTrip2._id,
        matchScore: 92,
        matchReasons: ['Direct return route match', 'Same-day schedule proximity'],
        matchType: 'exact_return',
        status: 'confirmed',
        party1Confirmed: true,
        party2Confirmed: true,
        preBookingDiscountApplied: true,
      });

      // Submit Rating
      await Rating.create({
        matchId: pastMatchDoc._id,
        fromUserId: pastTrip1.userId,
        toUserId: pastTrip2.userId,
        stars: 5,
        comment: 'Outstanding transport partner. Punctual departure and excellent condition of container truck.',
      });

      // Update User Average Rating
      await User.findByIdAndUpdate(pastTrip2.userId, {
        averageRating: 5.0,
        totalRatings: 1,
      });
    }

    // 7. SEED NOTIFICATIONS
    console.log('\n7. Seeding Real-time Notifications...');
    for (let i = 0; i < 4; i++) {
      const owner = seededOwners[i];
      await Notification.create({
        userId: owner.user._id,
        type: 'new_match',
        message: 'New high-yield return match found (87% Compatibility Score)!',
        isRead: false,
      });

      await Notification.create({
        userId: owner.user._id,
        type: 'booking_confirmed',
        message: 'Booking confirmed for your outbound transport dispatch.',
        isRead: true,
      });
    }

    // 8. SUMMARY LOGS
    console.log('\n======================================================');
    console.log('=== SEEDING SUMMARY ===');
    console.log(`- Owners & Companies: ${seededOwners.length}`);
    console.log(`- Fleet Vehicles:     ${seededTrucks.length}`);
    console.log(`- Trips Seeded:       ${seededTrips.length}`);
    console.log(`- AI Matches:         ${allMatches.length}`);
    console.log('======================================================');
    console.log('Common Password for All Users: loaded from SEED_DEMO_PASSWORD env');
    console.log('Database seeding successfully completed!\n');

    process.exit(0);
  } catch (err) {
    console.error('Seeding process failed:', err);
    process.exit(1);
  }
}

seedDatabase();
