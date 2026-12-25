import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import LiveTrackingModal from '../components/LiveTrackingModal';
import ChatPanel from '../components/ChatPanel';
import RatingModal from '../components/RatingModal';
import { Link } from 'react-router-dom';
import {
  Zap,
  Sparkles,
  Cpu,
  Truck,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Radio,
  Star,
  Check,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [rejectingId, setRejectingId] = useState(null);

  const [trackingTripId, setTrackingTripId] = useState(null);
  const [selectedChatMatch, setSelectedChatMatch] = useState(null);
  const [selectedRatingMatch, setSelectedRatingMatch] = useState(null);

  useEffect(() => {
    fetchMyMatches();
  }, []);

  const fetchMyMatches = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/matches/my-matches');
      if (res.data.success) {
        setMatches(res.data.matches || []);
      }
    } catch (err) {
      console.error('Fetch matches error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshMatches = async () => {
    setRefreshing(true);
    try {
      const res = await axios.post('/api/matches/refresh');
      if (res.data.success) {
        showToast(res.data.message);
        fetchMyMatches();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to refresh matches');
    } finally {
      setRefreshing(false);
    }
  };

  const handleRejectMatch = async (matchId) => {
    setRejectingId(matchId);
    try {
      const res = await axios.post(`/api/matches/${matchId}/reject`);
      if (res.data.success) {
        setMatches((prev) => prev.filter((m) => m.matchId !== matchId));
        showToast('Match marked as not interested.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject match');
    } finally {
      setRejectingId(null);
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
    });
  };

  const isTripDatePassed = (dateStr) => {
    if (!dateStr) return true;
    return new Date(dateStr).getTime() <= new Date().getTime();
  };

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6">
          
          {/* Glass Header */}
          <div className="sg-glass-heading p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
                <Zap className="w-6 h-6 text-amber-400" />
                <span className="sg-glass-title">AI Return Load Matches ({matches.length})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Automated backhaul pairs scored by route overlap, schedule proximity, and capacity fit.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleRefreshMatches}
                disabled={refreshing}
                className="sg-btn-ghost flex items-center gap-1.5"
              >
                {refreshing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>Refresh Matches</span>
              </button>

              <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3.5 py-2 rounded-xl text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Zero Deadhead Engine</span>
              </div>
            </div>
          </div>

          {toastMessage && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Matches List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="sg-card p-6 animate-pulse space-y-4">
                  <div className="h-5 bg-[#1E273B] rounded w-1/3"></div>
                  <div className="h-14 bg-[#141B2D] rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : matches.length === 0 ? (
            <div className="sg-card p-12 text-center flex flex-col items-center justify-center max-w-2xl mx-auto my-6 space-y-3">
              <Cpu className="w-9 h-9 text-slate-600" />
              <h3 className="text-base font-bold text-white">No active AI matches found yet</h3>
              <p className="text-xs text-slate-400 max-w-md">
                Post trips with Return Backhaul Capacity enabled! SafarGo AI matching engine evaluates every new corridor automatically.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button onClick={handleRefreshMatches} className="sg-btn-ghost">
                  Run Match Check
                </button>
                <Link to="/dashboard/trips" className="sg-btn-amber flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  <span>Post Outbound Trip</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {matches.map((m) => {
                const isHighScore = m.matchScore >= 80;
                const isConfirmed = m.status === 'confirmed';
                const canRate = isConfirmed && isTripDatePassed(m.myTrip?.departureDate);
                const estSaved = Math.round((m.matchedTrip?.returnCapacity || 12) * 520 + 1800);

                return (
                  <div
                    key={m.matchId}
                    className={`sg-card p-5 sm:p-6 space-y-4 ${
                      isHighScore ? 'hover:border-amber-500/40' : 'hover:border-blue-500/40'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1E273B]">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center border text-xs font-extrabold ${
                            isHighScore
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/35'
                          }`}
                        >
                          <span>{m.matchScore}%</span>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-white">
                              {m.matchedTrip?.companyName || 'Registered Transport Firm'}
                            </span>
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />

                            {m.matchedTrip?.totalRatings > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span>{m.matchedTrip.averageRating} ({m.matchedTrip.totalRatings})</span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400">Verified Partner</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Owner: {m.matchedTrip?.ownerName} • Hub: {m.matchedTrip?.companyCity}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Est. ₹{estSaved.toLocaleString('en-IN')} Saved
                        </span>

                        {isConfirmed ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-400 px-3.5 py-1 rounded-full text-xs font-bold border border-emerald-500/35">
                            <Check className="w-3.5 h-3.5" />
                            <span>Confirmed</span>
                          </span>
                        ) : (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              m.matchType === 'exact_return'
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                            }`}
                          >
                            {m.matchType === 'exact_return' ? 'Exact Return Route' : 'Partial Route Overlap'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Route comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="sg-card-inset p-4 space-y-1.5">
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                          Your Outbound Trip
                        </span>
                        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <span>{m.myTrip?.fromCity}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                          <span>{m.myTrip?.toCity}</span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Departure: {formatDate(m.myTrip?.departureDate)}
                          {m.myTrip?.returnDate && ` • Return: ${formatDate(m.myTrip?.returnDate)}`}
                        </p>
                      </div>

                      <div className="sg-card-inset p-4 space-y-1.5 border-emerald-500/25">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                          Matched Return Backhaul
                        </span>
                        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <span>{m.matchedTrip?.fromCity}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{m.matchedTrip?.toCity}</span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Departure: {formatDate(m.matchedTrip?.departureDate)} • Vehicle:{' '}
                          {m.matchedTrip?.truck?.truckNumber || 'Vehicle'} ({m.matchedTrip?.truck?.capacity || 10}T)
                        </p>
                      </div>
                    </div>

                    {/* Match reasons */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                        AI Matching Breakdown
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {m.matchReasons.map((reason, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#141B2D] border border-[#243049] text-slate-200 rounded-lg text-xs font-medium"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>{reason}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-[#1E273B] flex items-center justify-between flex-wrap gap-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          onClick={() => setSelectedChatMatch(m)}
                          className="sg-btn-amber flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat & Confirm</span>
                        </button>

                        <button
                          onClick={() => setTrackingTripId(m.matchedTrip?.id)}
                          className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <Radio className="w-3.5 h-3.5 animate-pulse" />
                          <span>Track Live GPS</span>
                        </button>

                        {canRate && (
                          <button
                            onClick={() => setSelectedRatingMatch(m)}
                            className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/25 transition-colors flex items-center gap-1.5"
                          >
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>Rate Partner</span>
                          </button>
                        )}
                      </div>

                      {!isConfirmed && (
                        <button
                          onClick={() => handleRejectMatch(m.matchId)}
                          disabled={rejectingId === m.matchId}
                          className="sg-btn-ghost flex items-center gap-1.5 text-slate-400 hover:text-red-400"
                        >
                          {rejectingId === m.matchId ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Not Interested</span>
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </main>
      </div>

      <LiveTrackingModal
        tripId={trackingTripId}
        isOpen={!!trackingTripId}
        onClose={() => setTrackingTripId(null)}
      />

      <ChatPanel
        match={selectedChatMatch}
        isOpen={!!selectedChatMatch}
        onClose={() => setSelectedChatMatch(null)}
        onMatchUpdated={fetchMyMatches}
      />

      <RatingModal
        match={selectedRatingMatch}
        isOpen={!!selectedRatingMatch}
        onClose={() => setSelectedRatingMatch(null)}
        onRatingSubmitted={fetchMyMatches}
      />
    </div>
  );
};

export default Matches;
