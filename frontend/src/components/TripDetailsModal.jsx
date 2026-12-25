import React from 'react';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  X,
  Truck,
  MapPin,
  Sparkles,
  Route,
} from 'lucide-react';

const TripDetailsModal = ({ trip, isOpen, onClose }) => {
  useLockBodyScroll(isOpen && !!trip);

  if (!isOpen || !trip) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#101624] border border-[#243049] rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E273B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Trip Route Specifications</h3>
              <p className="text-[11px] text-slate-400 font-mono">ID: {trip._id}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-[#0B101B] rounded-xl border border-[#1E273B]">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Trip Status:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  trip.status === 'active'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {trip.status}
              </span>
            </div>

            {trip.returnTripAvailable ? (
              <span className="flex items-center gap-1 bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Return Backhaul Enabled</span>
              </span>
            ) : (
              <span className="bg-[#141B2D] text-slate-300 px-2.5 py-0.5 rounded-full text-xs font-medium border border-[#243049]">
                One-way Trip
              </span>
            )}
          </div>

          {/* Truck Vehicle Info */}
          <div className="p-4 rounded-xl bg-[#0B101B] border border-[#1E273B] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono font-bold text-white text-sm block">
                {trip.truckId?.truckNumber || 'Truck Vehicle'}
              </span>
              <span className="text-xs text-slate-400">
                {trip.truckId?.truckType || 'Fleet Vehicle'} • Capacity: {trip.truckId?.capacity || 0} Tons
              </span>
            </div>
          </div>

          {/* Route Timeline */}
          <div className="p-4 rounded-xl bg-[#0B101B] border border-[#1E273B] space-y-3">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Route & Schedule
            </h4>

            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-0.5 h-10 bg-[#1E273B]"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Origin City</span>
                  <span className="text-sm font-bold text-white">{trip.fromCity}</span>
                  <span className="text-xs text-slate-400 block mt-0.5">
                    Departure: {formatDate(trip.departureDate)}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Destination City</span>
                  <span className="text-sm font-bold text-white">{trip.toCity}</span>
                </div>
              </div>
            </div>

            {trip.intermediateStops && trip.intermediateStops.length > 0 && (
              <div className="pt-3 border-t border-[#1E273B]">
                <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                  Intermediate Stops ({trip.intermediateStops.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {trip.intermediateStops.map((stop, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#141B2D] border border-[#243049] text-slate-200 rounded-lg text-xs font-medium"
                    >
                      <MapPin className="w-3 h-3 text-amber-400" />
                      <span>{stop}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {trip.returnTripAvailable && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2.5">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Return Specifications
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Return Date</span>
                  <span className="text-xs font-bold text-white">{formatDate(trip.returnDate)}</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Return Capacity</span>
                  <span className="text-xs font-bold text-emerald-400">
                    {trip.returnCapacity || trip.truckId?.capacity} Tons
                  </span>
                </div>

                {trip.preBookingDiscount > 0 && (
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Pre-Book Discount</span>
                    <span className="text-xs font-bold text-amber-400">
                      {trip.preBookingDiscount}% OFF
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {trip.notes && (
            <div className="p-3.5 rounded-xl bg-[#0B101B] border border-[#1E273B] space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Cargo Instructions
              </span>
              <p className="text-xs text-slate-300 italic">{trip.notes}</p>
            </div>
          )}

        </div>

        <div className="px-6 py-3.5 border-t border-[#1E273B] flex justify-end">
          <button onClick={onClose} className="sg-btn-ghost">
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default TripDetailsModal;
