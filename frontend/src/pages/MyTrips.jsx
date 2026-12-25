import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import PostTripModal from '../components/PostTripModal';
import TripDetailsModal from '../components/TripDetailsModal';
import LiveTrackingModal from '../components/LiveTrackingModal';
import DriverLocationShare from '../components/DriverLocationShare';
import {
  Route,
  Plus,
  Truck,
  Loader2,
  Eye,
  XCircle,
  CheckCircle2,
  ArrowRight,
  Radio,
  Check,
  Inbox,
  Phone,
} from 'lucide-react';

const MyTrips = () => {
  const [trips, setTrips] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [filter, setFilter] = useState('all');

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedTripDetails, setSelectedTripDetails] = useState(null);
  const [trackingTripId, setTrackingTripId] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchMyTrips();
    fetchBookingRequests();
  }, []);

  const fetchMyTrips = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/trips/my-trips');
      if (res.data.success) {
        setTrips(res.data.trips || []);
      }
    } catch (err) {
      console.error('Fetch my trips error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookingRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await axios.get('/api/trips/booking-requests');
      if (res.data.success) {
        setBookingRequests(res.data.requests || []);
      }
    } catch (err) {
      console.error('Fetch booking requests error:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleRespondBooking = async (bookingId, action) => {
    setRespondingId(bookingId);
    try {
      const res = await axios.patch(`/api/trips/booking-requests/${bookingId}/respond`, { action });
      if (res.data.success) {
        setBookingRequests((prev) =>
          prev.map((r) => (r._id === bookingId ? { ...r, status: res.data.booking.status } : r))
        );
        showToast(res.data.message);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking request');
    } finally {
      setRespondingId(null);
    }
  };

  const handleTripPosted = (newTrip) => {
    setTrips((prev) => [newTrip, ...prev]);
    setIsPostModalOpen(false);
    showToast('Outbound dispatch posted & AI matching triggered!');
  };

  const handleCancelTrip = async (tripId) => {
    if (!window.confirm('Are you sure you want to cancel this dispatch?')) return;

    setActionId(tripId);
    try {
      const res = await axios.patch(`/api/trips/${tripId}/cancel`);
      if (res.data.success) {
        setTrips((prev) =>
          prev.map((t) => (t._id === tripId ? { ...t, status: 'cancelled' } : t))
        );
        showToast('Dispatch cancelled.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel trip');
    } finally {
      setActionId(null);
    }
  };

  const handleCompleteTrip = async (tripId) => {
    setActionId(tripId);
    try {
      const res = await axios.patch(`/api/trips/${tripId}/complete`);
      if (res.data.success) {
        setTrips((prev) =>
          prev.map((t) => (t._id === tripId ? { ...t, status: 'completed' } : t))
        );
        showToast('Trip marked as completed!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete trip');
    } finally {
      setActionId(null);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Flexible';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const filteredTrips = trips.filter((t) => {
    if (filter === 'active') return t.status === 'active';
    if (filter === 'completed') return t.status === 'completed';
    if (filter === 'cancelled') return t.status === 'cancelled';
    return true;
  });

  const activeTripForGps = trips.find((t) => t.status === 'active')?._id;

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar onPostTripClick={() => setIsPostModalOpen(true)} />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6">
          
          {/* Glass Header */}
          <div className="sg-glass-heading p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
                <Route className="w-6 h-6 text-amber-400" />
                <span className="sg-glass-title">My Dispatches ({trips.length})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Manage your posted outbound routes, live GPS feeds, and return backhaul availability.
              </p>
            </div>

            <button
              onClick={() => setIsPostModalOpen(true)}
              className="sg-btn-amber relative z-10 flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Dispatch</span>
            </button>
          </div>

          {toastMessage && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Driver Location Sharing Widget */}
          {activeTripForGps && <DriverLocationShare tripId={activeTripForGps} />}

          {/* Booking Requests Section (Truck Owner Accept / Reject) */}
          <div className="sg-card p-5 sm:p-6 space-y-4">
            <div className="sg-glass-subhead flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Inbox className="w-4 h-4 text-amber-400" />
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Booking Requests ({bookingRequests.length})
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Incoming load quotes from shippers & fleet partners for your return routes.
                  </p>
                </div>
              </div>
            </div>

            {loadingRequests ? (
              <div className="py-4 flex items-center text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400 mr-2" />
                Loading booking requests...
              </div>
            ) : bookingRequests.length === 0 ? (
              <div className="sg-card-inset p-4 text-xs text-slate-400">
                No incoming booking requests yet.
              </div>
            ) : (
              <div className="space-y-3">
                {bookingRequests.map((req) => {
                  const statusTone =
                    req.status === 'accepted'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : req.status === 'rejected'
                      ? 'bg-red-500/15 text-red-400 border-red-500/30'
                      : 'bg-amber-500/15 text-amber-400 border-amber-500/30';

                  return (
                    <div
                      key={req._id}
                      className="sg-card-inset p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                          <span className="text-amber-400">
                            {req.tripId?.toCity || 'Origin'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-white">
                            {req.tripId?.fromCity || 'Destination'}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusTone}`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
                          <span>
                            Requester:{' '}
                            <strong className="text-slate-200">
                              {req.requesterId?.name || 'Partner'}
                            </strong>
                          </span>
                          {req.requesterId?.phone && (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <Phone className="w-3 h-3" />
                              {req.requesterId.phone}
                            </span>
                          )}
                          <span>•</span>
                          <span>
                            Quote:{' '}
                            <strong className="text-emerald-400">
                              ₹{Number(req.offeredRate || 0).toLocaleString('en-IN')}
                            </strong>
                          </span>
                        </p>
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <button
                            onClick={() => handleRespondBooking(req._id, 'accept')}
                            disabled={respondingId === req._id}
                            className="sg-btn-emerald px-3.5 py-1.5 flex items-center gap-1.5"
                          >
                            {respondingId === req._id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Accept</span>
                          </button>

                          <button
                            onClick={() => handleRespondBooking(req._id, 'reject')}
                            disabled={respondingId === req._id}
                            className="px-3.5 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Dispatches' },
              { id: 'active', label: 'Active' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  filter === tab.id
                    ? 'bg-amber-500 text-[#080C14] shadow-amber-glow'
                    : 'bg-[#101624] border border-[#1E273B] text-slate-300 hover:bg-[#141B2D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Trips List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="sg-card p-6 animate-pulse space-y-4"
                >
                  <div className="h-5 bg-[#1E273B] rounded w-1/3"></div>
                  <div className="h-12 bg-[#141B2D] rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="sg-card p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto my-6 space-y-3">
              <Truck className="w-9 h-9 text-slate-600" />
              <h3 className="text-base font-bold text-white">No dispatches found</h3>
              <p className="text-xs text-slate-400">
                Post your outbound trip to start finding matching return loads automatically!
              </p>
              <button
                onClick={() => setIsPostModalOpen(true)}
                className="sg-btn-amber"
              >
                Post First Dispatch
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTrips.map((t) => {
                const isActive = t.status === 'active';
                const isCompleted = t.status === 'completed';

                return (
                  <div
                    key={t._id}
                    className="sg-card p-5 sm:p-6 space-y-4 hover:border-amber-500/30"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#1E273B]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
                            <span className="text-amber-400">{t.fromCity}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-white">{t.toCity}</span>
                            <span
                              className={`ml-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                isActive
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : isCompleted
                                  ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Truck: <strong className="text-slate-200">{t.truckId?.truckNumber || 'Vehicle'}</strong> • Departure: {formatDate(t.departureDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isActive && (
                          <>
                            <button
                              onClick={() => setTrackingTripId(t._id)}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
                            >
                              <Radio className="w-3.5 h-3.5 animate-pulse" />
                              <span>Track GPS</span>
                            </button>
                            <button
                              onClick={() => handleCompleteTrip(t._id)}
                              disabled={actionId === t._id}
                              className="px-3 py-1.5 rounded-xl bg-[#141B2D] hover:bg-[#1B243B] border border-[#243049] text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                              title="Mark Completed"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Complete</span>
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => setSelectedTripDetails(t)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#141B2D] hover:bg-[#1B243B] border border-[#243049] text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-amber-400" />
                          <span>Details</span>
                        </button>

                        {isActive && (
                          <button
                            onClick={() => handleCancelTrip(t._id)}
                            disabled={actionId === t._id}
                            className="p-1.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Cancel trip"
                          >
                            {actionId === t._id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-red-400" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="sg-card-inset p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          Intermediate Stops
                        </span>
                        <strong className="text-white font-semibold mt-0.5 block">
                          {t.intermediateStops?.length > 0 ? t.intermediateStops.join(', ') : 'Direct route'}
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          Return Backhaul
                        </span>
                        <strong className={`mt-0.5 block ${t.returnTripAvailable ? 'text-emerald-400' : 'text-slate-400'}`}>
                          {t.returnTripAvailable ? 'Available ✓' : 'One-way'}
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          Return Capacity
                        </span>
                        <strong className="text-white font-semibold mt-0.5 block">
                          {t.returnCapacity || t.truckId?.capacity || 10} Tons
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          Pre-Book Discount
                        </span>
                        <strong className="text-amber-400 font-bold mt-0.5 block">
                          {t.preBookingDiscount || 0}% Off
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </main>
      </div>

      <PostTripModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onTripCreated={handleTripPosted}
      />

      <TripDetailsModal
        trip={selectedTripDetails}
        isOpen={!!selectedTripDetails}
        onClose={() => setSelectedTripDetails(null)}
      />

      <LiveTrackingModal
        tripId={trackingTripId}
        isOpen={!!trackingTripId}
        onClose={() => setTrackingTripId(null)}
      />
    </div>
  );
};

export default MyTrips;
