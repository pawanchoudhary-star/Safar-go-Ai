import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  X,
  MapPin,
  Calendar,
  Truck,
  Plus,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';

const getLocalTodayStr = () => new Date().toLocaleDateString('en-CA');

const PostTripModal = ({ isOpen, onClose, onTripCreated }) => {
  const todayStr = getLocalTodayStr();
  const [truckId, setTruckId] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [intermediateStops, setIntermediateStops] = useState([]);
  const [stopInput, setStopInput] = useState('');

  const [departureDate, setDepartureDate] = useState(todayStr);
  const [returnTripAvailable, setReturnTripAvailable] = useState(false);
  const [returnDate, setReturnDate] = useState('');
  const [returnCapacity, setReturnCapacity] = useState(12);
  const [preBookingDiscount, setPreBookingDiscount] = useState(10);
  const [notes, setNotes] = useState('');

  const [userTrucks, setUserTrucks] = useState([]);
  const [loadingTrucks, setLoadingTrucks] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (isOpen) {
      fetchUserTrucks();
      setFromCity('');
      setToCity('');
      setIntermediateStops([]);
      setStopInput('');
      setDepartureDate(getLocalTodayStr());
      setReturnTripAvailable(false);
      setReturnDate('');
      setPreBookingDiscount(10);
      setNotes('');
      setError('');
    }
  }, [isOpen]);

  const fetchUserTrucks = async () => {
    setLoadingTrucks(true);
    try {
      const res = await axios.get('/api/trucks');
      if (res.data.success && res.data.trucks.length > 0) {
        setUserTrucks(res.data.trucks);
        setTruckId(res.data.trucks[0]._id);
        setReturnCapacity(res.data.trucks[0].capacity || 12);
      }
    } catch (err) {
      console.error('Fetch trucks error:', err);
    } finally {
      setLoadingTrucks(false);
    }
  };

  const handleAddStop = (e) => {
    if (e) e.preventDefault();
    const clean = stopInput.trim();
    if (clean && !intermediateStops.includes(clean)) {
      setIntermediateStops([...intermediateStops, clean]);
      setStopInput('');
    }
  };

  const handleRemoveStop = (stopToRemove) => {
    setIntermediateStops(intermediateStops.filter((s) => s !== stopToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!truckId || !fromCity.trim() || !toCity.trim() || !departureDate) {
      setError('Please select a vehicle, origin city, destination city, and departure date.');
      return;
    }

    const currentToday = getLocalTodayStr();
    if (departureDate < currentToday) {
      setError(`Departure date cannot be in the past. Please pick ${currentToday} or a future date.`);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const geocodeCity = async (cityName) => {
        const cleanCityName = cityName.trim();
        const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          cleanCityName
        )}&countrycodes=in&format=json&limit=1`;
        const res = await fetch(geoUrl, {
          headers: { 'User-Agent': 'SafarGo-App/2.4' },
        });
        if (!res.ok) {
          throw new Error(`Unable to geocode "${cleanCityName}". Please try again.`);
        }
        const data = await res.json();
        if (!data || data.length === 0) {
          throw new Error(`Could not find location for "${cleanCityName}". Please enter a valid Indian city.`);
        }
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      };

      const fromLocation = await geocodeCity(fromCity);
      const toLocation = await geocodeCity(toCity);

      // Ensure returnDate is after departureDate if returnTripAvailable is toggled on
      let effectiveReturnDate = returnDate;
      if (returnTripAvailable && !effectiveReturnDate) {
        const d = new Date(departureDate);
        d.setDate(d.getDate() + 2);
        effectiveReturnDate = d.toISOString().split('T')[0];
      }

      const payload = {
        truckId,
        fromCity: fromCity.trim(),
        fromLocation,
        toCity: toCity.trim(),
        toLocation,
        departureDate,
        intermediateStops,
        returnTripAvailable,
        returnDate: returnTripAvailable ? effectiveReturnDate : undefined,
        returnCapacity: returnTripAvailable ? Number(returnCapacity) : undefined,
        preBookingDiscount: Number(preBookingDiscount),
        notes,
      };

      const res = await axios.post('/api/trips', payload);

      if (res.data.success) {
        onTripCreated(res.data.trip);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to post outbound dispatch.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-xl bg-[#101624] border border-[#243049] rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#1E273B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Post New Outbound Dispatch</h3>
              <p className="text-xs text-slate-400">
                Specify outbound route and return backhaul availability.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Fleet Vehicle */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Select Fleet Vehicle *
            </label>
            {loadingTrucks ? (
              <div className="py-2 text-xs text-slate-400">Loading fleet vehicles...</div>
            ) : userTrucks.length === 0 ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                No trucks found in your fleet. Please add a vehicle in Fleet & Company first.
              </div>
            ) : (
              <div className="relative">
                <Truck className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={truckId}
                  onChange={(e) => setTruckId(e.target.value)}
                  className="sg-input pl-10 font-semibold"
                >
                  {userTrucks.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.truckNumber} — {t.truckType} ({t.capacity} Tons Cap.)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* From & To City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                From City (Origin) *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Jaipur"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  className="sg-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                To City (Destination) *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Delhi"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  className="sg-input pl-10"
                />
              </div>
            </div>
          </div>

          {/* Outbound Departure Date */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Outbound Departure Date *
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                min={todayStr}
                value={departureDate}
                onChange={(e) => {
                  setDepartureDate(e.target.value);
                  if (error) setError('');
                }}
                className="sg-input pl-10"
              />
            </div>
          </div>

          {/* Via Intermediate Stops */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Via Intermediate Stops <span className="lowercase text-slate-500">(optional)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type city name (e.g. Gurgaon) & press Enter"
                value={stopInput}
                onChange={(e) => setStopInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddStop();
                  }
                }}
                className="sg-input flex-1"
              />
              <button
                type="button"
                onClick={handleAddStop}
                className="sg-btn-ghost whitespace-nowrap"
              >
                + Add Stop
              </button>
            </div>

            {intermediateStops.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {intermediateStops.map((stop) => (
                  <span
                    key={stop}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 text-amber-300 rounded-lg text-xs font-semibold"
                  >
                    <span>{stop}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveStop(stop)}
                      className="hover:text-red-400"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Highlighted Amber Return Backhaul Toggle Box */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-[#0B101B] border border-amber-500/35 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-extrabold uppercase tracking-wide">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Offer Return Backhaul Capacity?</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Let SAFARGO find loads for your return leg to turn empty miles into revenue.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReturnTripAvailable(!returnTripAvailable)}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors flex-shrink-0 ${
                  returnTripAvailable ? 'bg-amber-500' : 'bg-slate-700'
                }`}
                aria-label="Toggle return backhaul capacity"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                    returnTripAvailable ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {returnTripAvailable && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-amber-500/20">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    min={departureDate || todayStr}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="sg-input"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">
                    Capacity (Tons)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={returnCapacity}
                    onChange={(e) => setReturnCapacity(e.target.value)}
                    className="sg-input"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">
                    Pre-Book Disc (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={preBookingDiscount}
                    onChange={(e) => setPreBookingDiscount(e.target.value)}
                    className="sg-input"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Special Cargo Instructions */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Special Cargo Instructions <span className="lowercase text-slate-500">(optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Preferred palletized goods; heavy-duty tarpaulin covered."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="sg-input resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-[#1E273B]">
            <button
              type="button"
              onClick={onClose}
              className="sg-btn-ghost"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || userTrucks.length === 0}
              className="sg-btn-amber flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Posting Dispatch...</span>
                </>
              ) : (
                <>
                  <span>Post Dispatch & Find Matches</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default PostTripModal;
