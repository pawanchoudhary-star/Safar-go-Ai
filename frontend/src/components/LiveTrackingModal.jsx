import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  X,
  Radio,
  Clock,
  AlertTriangle,
  RefreshCw,
  Loader2,
  ShieldCheck,
  Navigation,
  Compass,
} from 'lucide-react';

const createRotatableTruckIcon = (headingAngle = 0) => {
  return L.divIcon({
    className: 'custom-leaflet-truck-animated',
    html: `<div style="transform: rotate(${headingAngle}deg); transition: transform 0.5s ease-out; background-color:#F59E0B; border:2px solid #080C14; width:38px; height:38px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 12px rgba(245,158,11,0.5);">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#080C14" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="17.5" r="2.5"/></svg>
           </div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -19],
  });
};

const createDestIcon = () => {
  return L.divIcon({
    className: 'custom-leaflet-dest-icon',
    html: `<div style="background-color:#10B981; border:2px solid #080C14; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 10px rgba(16,185,129,0.5);">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#080C14" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
           </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

function MapController({ center, autoFollow }) {
  const map = useMap();
  useEffect(() => {
    if (center && autoFollow) {
      map.panTo(center, { animate: true, duration: 1 });
    }
  }, [center, autoFollow, map]);
  return null;
}

const LiveTrackingModal = ({ tripId, isOpen, onClose }) => {
  const [locationData, setLocationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentPos, setCurrentPos] = useState([22.5, 80.0]);
  const [destPos, setDestPos] = useState(null);
  const [headingAngle, setHeadingAngle] = useState(0);
  const [traveledTrail, setTraveledTrail] = useState([]);
  const [osrmRoutePoints, setOsrmRoutePoints] = useState([]);
  const [autoFollow, setAutoFollow] = useState(true);

  const prevPosRef = useRef(null);
  const animFrameRef = useRef(null);

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (isOpen && tripId) {
      fetchLocationDetails();
      const interval = setInterval(() => {
        fetchLocationDetails(true);
      }, 10000);

      return () => {
        clearInterval(interval);
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };
    }
  }, [isOpen, tripId]);

  const fetchLocationDetails = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    setError('');

    try {
      const res = await axios.get(`/api/trips/${tripId}/location`);
      if (res.data.success) {
        const data = res.data;
        setLocationData(data);

        const targetLat = data.currentLocation?.lat || data.fromLocation?.lat || 22.5;
        const targetLng = data.currentLocation?.lng || data.fromLocation?.lng || 79.0;
        const targetPos = [targetLat, targetLng];

        if (data.toLocation?.lat && data.toLocation?.lng) {
          setDestPos([data.toLocation.lat, data.toLocation.lng]);
          fetchOsrmRoadRoute(targetLat, targetLng, data.toLocation.lat, data.toLocation.lng);
        }

        if (prevPosRef.current) {
          const [oldLat, oldLng] = prevPosRef.current;
          if (oldLat !== targetLat || oldLng !== targetLng) {
            const dLng = targetLng - oldLng;
            const dLat = targetLat - oldLat;
            const rad = Math.atan2(dLng, dLat);
            setHeadingAngle((rad * 180) / Math.PI);
            setTraveledTrail((prev) => [...prev, [oldLat, oldLng], targetPos]);
            animateMarkerSmoothly(prevPosRef.current, targetPos);
          }
        } else {
          setCurrentPos(targetPos);
          setTraveledTrail([targetPos]);
        }

        prevPosRef.current = targetPos;
      }
    } catch (err) {
      console.error('Fetch trip location error:', err);
      if (!isBackground) {
        setError(err.response?.data?.message || 'Failed to fetch live location.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOsrmRoadRoute = async (lat1, lng1, lat2, lng2) => {
    try {
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;
      const res = await fetch(osrmUrl);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const coords = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setOsrmRoutePoints(coords);
      }
    } catch (err) {
      setOsrmRoutePoints([
        [lat1, lng1],
        [lat2, lng2],
      ]);
    }
  };

  const animateMarkerSmoothly = (startPos, endPos) => {
    const startTime = performance.now();
    const duration = 1500;

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const lat = startPos[0] + (endPos[0] - startPos[0]) * progress;
      const lng = startPos[1] + (endPos[1] - startPos[1]) * progress;

      setCurrentPos([lat, lng]);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(step);
  };

  if (!isOpen) return null;

  const lastUpdatedTime = locationData?.lastUpdated ? new Date(locationData.lastUpdated) : null;
  const minutesAgo = lastUpdatedTime
    ? Math.floor((new Date().getTime() - lastUpdatedTime.getTime()) / 60000)
    : null;
  const isStale = minutesAgo !== null && minutesAgo >= 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#101624] border border-[#243049] rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E273B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Live GPS Fleet Tracking</h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Live Feed</span>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Truck: <strong className="text-amber-400">{locationData?.truck?.truckNumber || 'Vehicle'}</strong> ({locationData?.truck?.truckType || 'Fleet'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchLocationDetails()}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D] transition-colors"
              title="Refresh GPS"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {isStale && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-2 text-amber-300 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>Location ping received {minutesAgo} mins ago.</span>
            </div>
          )}

          {/* Subheader */}
          <div className="p-3.5 bg-[#0B101B] border border-[#1E273B] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-200">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-amber-400" />
              <span>
                Corridor: <strong className="text-amber-400">{locationData?.fromCity || 'Origin'}</strong> →{' '}
                <strong className="text-white">{locationData?.toCity || 'Destination'}</strong>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setAutoFollow(!autoFollow)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  autoFollow
                    ? 'bg-amber-500 text-[#080C14]'
                    : 'bg-[#141B2D] border border-[#243049] text-slate-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{autoFollow ? 'Auto-Follow ON' : 'Re-center Map'}</span>
              </button>

              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {minutesAgo !== null
                  ? minutesAgo === 0
                    ? 'Updated just now'
                    : `Updated ${minutesAgo}m ago`
                  : 'Fetching...'}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="h-96 bg-[#0B101B] border border-[#1E273B] rounded-xl flex justify-center items-center text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-amber-400 mr-2" />
              <span>Loading OpenStreetMap & OSRM road geometry...</span>
            </div>
          ) : error ? (
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-xl text-center text-xs text-red-400">
              {error}
            </div>
          ) : (
            <div className="h-96 w-full rounded-xl border border-[#1E273B] overflow-hidden relative z-0">
              <MapContainer
                center={currentPos}
                zoom={locationData?.currentLocation?.lat ? 8 : 5}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                <MapController center={currentPos} autoFollow={autoFollow} />

                <Marker position={currentPos} icon={createRotatableTruckIcon(headingAngle)}>
                  <Popup>
                    <div className="text-xs font-sans space-y-1">
                      <strong className="block text-amber-400 font-bold">
                        {locationData?.truck?.truckNumber || 'Truck vehicle'}
                      </strong>
                      <p className="text-slate-300 m-0">
                        Owner: {locationData?.owner?.name || 'Driver'}
                      </p>
                      <p className="text-[11px] text-slate-400 m-0">
                        Lat: {currentPos[0].toFixed(4)}, Lng: {currentPos[1].toFixed(4)}
                      </p>
                    </div>
                  </Popup>
                </Marker>

                {destPos && (
                  <Marker position={destPos} icon={createDestIcon()}>
                    <Popup>
                      <div className="text-xs font-sans">
                        <strong className="block text-emerald-400 font-bold">
                          Destination: {locationData?.toCity}
                        </strong>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {traveledTrail.length > 1 && (
                  <Polyline positions={traveledTrail} color="#10B981" weight={4} opacity={0.85} />
                )}

                {osrmRoutePoints.length > 0 && (
                  <Polyline positions={osrmRoutePoints} color="#F59E0B" weight={4} dashArray="6, 8" />
                )}
              </MapContainer>
            </div>
          )}

          <div className="p-3 bg-[#0B101B] border border-[#1E273B] rounded-xl text-xs text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Real GPS telemetry via browser Geolocation API & OSRM routing
            </span>
            <span className="text-[11px] text-slate-500">Auto-refreshes every 10s</span>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-[#1E273B] flex justify-end">
          <button onClick={onClose} className="sg-btn-ghost">
            Close Map
          </button>
        </div>

      </div>
    </div>
  );
};

export default LiveTrackingModal;
