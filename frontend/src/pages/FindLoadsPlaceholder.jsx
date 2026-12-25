import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import PostTripModal from '../components/PostTripModal';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  Search,
  ArrowRight,
  CheckCircle2,
  X,
  Sparkles,
  Truck,
  Calculator,
  Send,
  Star,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const FindLoadsPlaceholder = () => {
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [truckTypeFilter, setTruckTypeFilter] = useState('All');
  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedLoad, setSelectedLoad] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookedIds, setBookedIds] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [toastMessage, setToastMessage] = useState('');

  useLockBodyScroll(!!selectedLoad);

  const fetchLoads = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const [loadsRes, myBookingsRes] = await Promise.all([
        axios.get('/api/trips/available-loads'),
        axios.get('/api/trips/my-load-bookings').catch(() => ({ data: { success: false } })),
      ]);

      if (loadsRes.data.success) {
        const live = (loadsRes.data.loads || []).map((l) => ({
          ...l,
          pickupDate: l.pickupDate
            ? new Date(l.pickupDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Flexible',
          distanceKm: l.distanceKm || 300,
        }));
        setLoads(live);
        setBookedIds(live.filter((l) => l.alreadyBooked).map((l) => l.id));
      } else {
        setLoads([]);
      }

      if (myBookingsRes.data?.success) {
        setMyBookings(myBookingsRes.data.bookings || []);
      }
    } catch (err) {
      setLoads([]);
      setFetchError(err.response?.data?.message || 'Failed to load available return loads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoads();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const openLoadModal = (load) => {
    setSelectedLoad(load);
    setBidAmount(String(load.numericRate || 18500));
    setBookingError('');
  };

  const handleBookLoad = async (e) => {
    e.preventDefault();
    if (!selectedLoad || submittingBooking) return;

    setSubmittingBooking(true);
    setBookingError('');
    try {
      const res = await axios.post(`/api/trips/${selectedLoad.id}/book-load`, {
        offeredRate: Number(bidAmount),
      });
      if (res.data.success) {
        setBookedIds((prev) => [...prev, selectedLoad.id]);
        await fetchLoads();
        showToast(
          `Booking request & quote ₹${Number(bidAmount).toLocaleString('en-IN')} saved and sent to ${selectedLoad.shipperName}!`
        );
        setSelectedLoad(null);
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Failed to submit booking request.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const filteredLoads = loads.filter((load) => {
    const matchOrigin =
      !originFilter.trim() ||
      load.fromCity.toLowerCase().includes(originFilter.trim().toLowerCase());
    const matchDest =
      !destFilter.trim() ||
      load.toCity.toLowerCase().includes(destFilter.trim().toLowerCase());
    const matchType =
      truckTypeFilter === 'All' ||
      load.truckType.toLowerCase().includes(truckTypeFilter.toLowerCase());
    return matchOrigin && matchDest && matchType;
  });

  // Fuel & Net Profit Estimator for selected load
  const estFuelCost = selectedLoad ? Math.round((selectedLoad.distanceKm || 300) * 26) : 0;
  const estToll = selectedLoad ? Math.round((selectedLoad.distanceKm || 300) * 4.5) : 0;
  const numericOffer = Number(bidAmount) || selectedLoad?.numericRate || 0;
  const estNetProfit = numericOffer - estFuelCost - estToll;

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar onPostTripClick={() => setIsPostModalOpen(true)} />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6">
          
          {/* Glass Header */}
          <div className="sg-glass-heading p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                <span className="sg-glass-title">Find Return Loads</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Discover loads that match your truck's return route corridor.
              </p>
            </div>

            <button
              onClick={() => setIsPostModalOpen(true)}
              className="sg-btn-amber relative z-10 flex items-center gap-2 self-start sm:self-auto"
            >
              <Truck className="w-4 h-4" />
              <span>+ Post Return Truck</span>
            </button>
          </div>

          {toastMessage && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2.5 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {fetchError && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2.5 text-red-400 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{fetchError}</span>
            </div>
          )}

          {/* 3-Column Filter Bar Card */}
          <div className="sg-card p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Origin City
                </label>
                <input
                  type="text"
                  placeholder="e.g. Delhi"
                  value={originFilter}
                  onChange={(e) => setOriginFilter(e.target.value)}
                  className="sg-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Destination City
                </label>
                <input
                  type="text"
                  placeholder="e.g. Jaipur"
                  value={destFilter}
                  onChange={(e) => setDestFilter(e.target.value)}
                  className="sg-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Truck Type
                </label>
                <select
                  value={truckTypeFilter}
                  onChange={(e) => setTruckTypeFilter(e.target.value)}
                  className="sg-input"
                >
                  <option value="All">All Body Types</option>
                  <option value="Open Body">Open Body</option>
                  <option value="Closed Container">Closed Container</option>
                  <option value="Trailer">Trailer</option>
                  <option value="Flatbed">Flatbed</option>
                  <option value="Refrigerated">Refrigerated</option>
                </select>
              </div>
            </div>
          </div>

          {/* 2-Column Load Card Grid / Loading / Empty State */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="sg-card p-6 animate-pulse space-y-4">
                  <div className="h-5 bg-[#1E273B] rounded w-1/3"></div>
                  <div className="h-24 bg-[#141B2D] rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : filteredLoads.length === 0 ? (
            <div className="sg-card p-12 text-center space-y-3">
              <Search className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">
                {loads.length === 0 ? 'No return loads available in database yet' : 'No matching return loads found'}
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {loads.length === 0
                  ? 'Active dispatches with return capacity posted by other fleet owners or shippers will appear here.'
                  : 'Try clearing city filters or post your truck route to receive automated AI matches.'}
              </p>
              {loads.length > 0 ? (
                <button
                  onClick={() => {
                    setOriginFilter('');
                    setDestFilter('');
                    setTruckTypeFilter('All');
                  }}
                  className="sg-btn-ghost"
                >
                  Reset Filters
                </button>
              ) : (
                <button
                  onClick={() => setIsPostModalOpen(true)}
                  className="sg-btn-amber"
                >
                  + Post Return Truck
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredLoads.map((load) => {
                const isBooked = bookedIds.includes(load.id);

                return (
                  <div
                    key={load.id}
                    className="sg-card p-5 sm:p-6 space-y-4 hover:border-amber-500/35"
                  >
                    {/* Route Header & Match Pill */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-base font-extrabold">
                        <span className="text-amber-400">{load.fromCity}</span>
                        <ArrowRight className="w-4 h-4 text-slate-500" />
                        <span className="text-white">{load.toCity}</span>
                      </div>

                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold tracking-wide">
                        {load.matchScore > 0 ? `${load.matchScore}% MATCH` : 'CORRIDOR LOAD'}
                      </span>
                    </div>

                    {/* Inset 2x2 Spec Panel */}
                    <div className="sg-card-inset p-4 grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Available Date
                        </span>
                        <strong className="text-xs font-bold text-white mt-1 block">
                          {load.pickupDate}
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Weight / Payload
                        </span>
                        <strong className="text-xs font-bold text-white mt-1 block">
                          {load.weightTons} TON
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Truck Required
                        </span>
                        <strong className="text-xs font-bold text-white mt-1 block">
                          {load.truckType}
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Freight Rate
                        </span>
                        <strong className="text-sm font-extrabold text-emerald-400 mt-1 block">
                          {load.freightRate}
                        </strong>
                      </div>
                    </div>

                    {/* Footer: Shipper & Action */}
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
                        <span>
                          Shipper: <strong className="text-slate-200">{load.shipperName}</strong>
                        </span>
                        {load.rating > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {load.rating}
                          </span>
                        )}
                      </div>

                      {load.bookingStatus === 'accepted' ? (
                        <span className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Accepted
                        </span>
                      ) : load.bookingStatus === 'pending' || isBooked ? (
                        <span className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      ) : load.bookingStatus === 'rejected' ? (
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold">
                            Rejected
                          </span>
                          <button
                            onClick={() => openLoadModal(load)}
                            className="sg-btn-amber flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <span>Re-quote</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => openLoadModal(load)}
                          className="sg-btn-amber flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <span>View & Book Load</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Requester's Submitted Booking Requests Status Section */}
          {myBookings.length > 0 && (
            <div className="sg-card p-5 sm:p-6 space-y-4">
              <div className="sg-glass-subhead flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    My Booking Requests ({myBookings.length})
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Track Pending, Accepted, or Rejected status for your sent load quotes.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myBookings.map((b) => {
                  const badgeCls =
                    b.status === 'accepted'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : b.status === 'rejected'
                      ? 'bg-red-500/15 text-red-400 border-red-500/30'
                      : 'bg-amber-500/15 text-amber-400 border-amber-500/30';

                  return (
                    <div
                      key={b._id}
                      className="sg-card-inset p-4 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold">
                          <span className="text-amber-400">{b.tripId?.toCity || 'Origin'}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-white">{b.tripId?.fromCity || 'Destination'}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Owner: <strong className="text-slate-200">{b.truckOwnerId?.name || 'Truck Owner'}</strong> • Quote:{' '}
                          <strong className="text-emerald-400">
                            ₹{Number(b.offeredRate || 0).toLocaleString('en-IN')}
                          </strong>
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeCls}`}
                      >
                        {b.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Load Details, Fuel/Profit Estimator & Instant Bid Modal */}
      {selectedLoad && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#101624] border border-[#243049] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1E273B] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {selectedLoad.fromCity} → {selectedLoad.toCity} Load Details
                  </h3>
                  <p className="text-[11px] text-slate-400">{selectedLoad.shipperName}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLoad(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookLoad} className="p-6 space-y-4">
              {bookingError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{bookingError}</span>
                </div>
              )}

              <div className="sg-card-inset p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Commodity</span>
                  <strong className="text-white">{selectedLoad.cargoType}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payload & Truck</span>
                  <strong className="text-white">
                    {selectedLoad.weightTons} TON • {selectedLoad.truckType}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pickup Window</span>
                  <strong className="text-amber-400">{selectedLoad.pickupDate}</strong>
                </div>
              </div>

              {/* Backhaul Net Profit Estimator */}
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <Calculator className="w-4 h-4" />
                  <span>AI Backhaul Profit Estimator ({selectedLoad.distanceKm || 300} km)</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Est. Fuel</span>
                    <strong className="text-slate-200">₹{estFuelCost.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Est. Tolls</span>
                    <strong className="text-slate-200">₹{estToll.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Net Return Margin</span>
                    <strong className={estNetProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                      ₹{estNetProfit.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Freight Quote (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="sg-input font-bold text-emerald-400"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedLoad(null)}
                  className="sg-btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="sg-btn-amber flex items-center gap-1.5"
                >
                  {submittingBooking ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{submittingBooking ? 'Sending...' : 'Confirm & Send Quote'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PostTripModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onTripCreated={() => {
          setIsPostModalOpen(false);
          fetchLoads();
          showToast('Return truck dispatch posted! AI matching engine scanning loads...');
        }}
      />
    </div>
  );
};

export default FindLoadsPlaceholder;
