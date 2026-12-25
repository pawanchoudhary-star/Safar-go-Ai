import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Radio, AlertCircle, RefreshCw, MapPin } from 'lucide-react';

const DriverLocationShare = ({ tripId, onLocationUpdated }) => {
  const [isSharing, setIsSharing] = useState(false);
  const [currentCoords, setCurrentCoords] = useState(null);
  const [error, setError] = useState('');
  const [lastPingTime, setLastPingTime] = useState(null);

  const watchIdRef = useRef(null);
  const lastSentTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const sendLocationPing = async (lat, lng) => {
    try {
      const res = await axios.patch(`/api/trips/${tripId}/location`, { lat, lng });
      if (res.data.success) {
        setLastPingTime(new Date());
        if (onLocationUpdated) {
          onLocationUpdated(res.data.currentLocation);
        }
      }
    } catch (err) {
      console.error('Failed to send GPS ping:', err);
    }
  };

  const handleToggleSharing = () => {
    if (isSharing) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsSharing(false);
      setError('');
    } else {
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser.');
        return;
      }

      setError('');
      setIsSharing(true);

      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentCoords({ lat: latitude, lng: longitude });

          const now = Date.now();
          if (now - lastSentTimeRef.current >= 15000) {
            lastSentTimeRef.current = now;
            sendLocationPing(latitude, longitude);
          }
        },
        (geoErr) => {
          setIsSharing(false);
          if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
          }

          if (geoErr.code === 1) {
            setError('Location permission denied. Enable location access in your browser.');
          } else if (geoErr.code === 2) {
            setError('Position unavailable. Ensure GPS is enabled.');
          } else {
            setError('Location request timed out.');
          }
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    }
  };

  return (
    <div className="sg-card p-4 sm:p-5 space-y-3 border-emerald-500/25">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl border ${
              isSharing
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : 'bg-[#0B101B] border-[#1E273B] text-slate-400'
            }`}
          >
            <Radio className={`w-4 h-4 ${isSharing ? 'animate-pulse text-emerald-400' : ''}`} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span>Driver Live GPS Sharing</span>
              {isSharing && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  LIVE
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isSharing
                ? 'Broadcasting real-time device GPS telemetry to fleet dashboard'
                : 'Enable live GPS sharing for real-time corridor tracking'}
            </p>
          </div>
        </div>

        <button
          onClick={handleToggleSharing}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto ${
            isSharing
              ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30'
              : 'sg-btn-emerald'
          }`}
        >
          {isSharing ? (
            <span>Stop Sharing</span>
          ) : (
            <>
              <Radio className="w-3.5 h-3.5" />
              <span>Share Live Location</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center justify-between text-xs text-red-400 gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleToggleSharing}
            className="px-2.5 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[11px] font-bold rounded-lg flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isSharing && currentCoords && (
        <div className="pt-2 border-t border-[#1E273B] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              Live Coords: {currentCoords.lat.toFixed(4)}, {currentCoords.lng.toFixed(4)}
            </span>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            {lastPingTime
              ? `Last ping: ${lastPingTime.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}`
              : 'Sending GPS...'}
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverLocationShare;
