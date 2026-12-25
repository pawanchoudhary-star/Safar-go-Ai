import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import PostTripModal from '../components/PostTripModal';
import LiveTrackingModal from '../components/LiveTrackingModal';
import {
  Route,
  Zap,
  TrendingUp,
  Truck,
  ArrowRight,
  Plus,
  Loader2,
  Sparkles,
  CheckCircle2,
  Radio,
  ShieldCheck,
  MapPin,
  RefreshCw,
  Search,
  Activity,
  Navigation,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const MONTHLY_DATA_6M = [
  { month: 'Mar', outbound: 9, matched: 7, saved: 11200 },
  { month: 'Apr', outbound: 12, matched: 10, saved: 14800 },
  { month: 'May', outbound: 8, matched: 6, saved: 9600 },
  { month: 'Jun', outbound: 14, matched: 12, saved: 16400 },
  { month: 'Jul', outbound: 16, matched: 14, saved: 18200 },
  { month: 'Aug', outbound: 18, matched: 17, saved: 21500 },
];

const CORRIDORS = [
  {
    id: 'jai-del',
    from: 'JAIPUR',
    fromLabel: 'JAIPUR HUB',
    to: 'DELHI',
    matchBadge: '94% LOAD',
    x1: 240,
    y1: 145,
    x2: 430,
    y2: 88,
    distance: '281 km',
    avgRate: '₹18,500',
    trucks: 6,
    savings: '₹6,500',
  },
  {
    id: 'jai-ahm',
    from: 'JAIPUR',
    fromLabel: 'JAIPUR HUB',
    to: 'AHMEDABAD',
    matchBadge: '89% LOAD',
    x1: 240,
    y1: 145,
    x2: 145,
    y2: 225,
    distance: '658 km',
    avgRate: '₹32,500',
    trucks: 4,
    savings: '₹11,200',
  },
  {
    id: 'mum-pun',
    from: 'MUMBAI',
    fromLabel: 'MUMBAI JNPT',
    to: 'PUNE',
    matchBadge: '96% LOAD',
    x1: 170,
    y1: 295,
    x2: 280,
    y2: 325,
    distance: '149 km',
    avgRate: '₹14,800',
    trucks: 8,
    savings: '₹5,400',
  },
  {
    id: 'del-lko',
    from: 'DELHI',
    fromLabel: 'DELHI NCR',
    to: 'LUCKNOW',
    matchBadge: '88% LOAD',
    x1: 430,
    y1: 88,
    x2: 615,
    y2: 138,
    distance: '555 km',
    avgRate: '₹27,000',
    trucks: 5,
    savings: '₹9,100',
  },
  {
    id: 'blr-chn',
    from: 'BENGALURU',
    fromLabel: 'BENGALURU',
    to: 'CHENNAI',
    matchBadge: '91% LOAD',
    x1: 470,
    y1: 350,
    x2: 645,
    y2: 332,
    distance: '346 km',
    avgRate: '₹21,000',
    trucks: 5,
    savings: '₹7,800',
  },
];

const Dashboard = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [userTrips, setUserTrips] = useState([]);
  const [matches, setMatches] = useState([]);
  const [availableLoadsCount, setAvailableLoadsCount] = useState(7);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [trackingTripId, setTrackingTripId] = useState(null);
  const [chartRange, setChartRange] = useState('6m');
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [selectedCorridor, setSelectedCorridor] = useState(CORRIDORS[0]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [tripsRes, matchesRes, loadsRes] = await Promise.all([
        axios.get('/api/trips/my-trips'),
        axios.get('/api/matches/my-matches'),
        axios.get('/api/trips/available-loads').catch(() => ({ data: { success: false } })),
      ]);

      if (tripsRes.data.success) {
        setUserTrips(tripsRes.data.trips || []);
      }
      if (matchesRes.data.success) {
        setMatches(matchesRes.data.matches || []);
      }
      if (loadsRes.data?.success && loadsRes.data.count > 0) {
        setAvailableLoadsCount(loadsRes.data.count);
      }
    } catch (err) {
      console.error('Fetch dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const activeTrips = userTrips.filter((t) => t.status === 'active');
  const activeTripsCount = activeTrips.length;
  const totalDispatches = userTrips.length;
  const matchesCount = matches.length;
  const highScoreMatches = matches.filter((m) => m.matchScore >= 80).length;

  const firstName = (user?.name || 'Partner').split(' ')[0];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getRoleBadgeText = (role) => {
    if (role === 'shipper') return 'Verified Goods Shipper';
    if (role === 'driver') return 'Verified Fleet Driver';
    if (role === 'admin') return 'Verified Admin';
    return 'Verified Fleet Owner';
  };

  const chartData = chartRange === '6m' ? MONTHLY_DATA_6M : MONTHLY_DATA_6M.slice(3);
  const maxBarValue = Math.max(...chartData.map((d) => Math.max(d.outbound, d.matched)), 20);
  const totalSaved = 85400 + matchesCount * 1450;

  // Timeline highlight data (real first active trip + match, or clean fallback)
  const primaryTrip = activeTrips[0] || userTrips[0];
  const primaryMatch = matches[0];

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar onPostTripClick={() => setIsPostModalOpen(true)} />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
          
          {/* Hero Welcome Banner (Frosted Glass + Hover) */}
          <div className="sg-glass-heading p-6 sm:p-7">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold tracking-wider uppercase backdrop-blur-md">
                  <Sparkles className="w-3 h-3" />
                  SafarGo AI Backhaul Engine
                </span>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  <span className="sg-glass-title">{getGreeting()}, {firstName}</span>{' '}
                  <span className="inline-block">👋</span>
                </h1>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Your fleet is ready for the next trip. Post an outbound dispatch and let SAFARGO automatically discover compatible return loads to turn empty return miles into revenue.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {getRoleBadgeText(user?.role)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Activity className="w-3.5 h-3.5 text-amber-400" />
                    {matchesCount} AI Match Pairs Active
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsPostModalOpen(true)}
                  className="sg-btn-amber flex items-center gap-2 px-5 py-3 text-xs sm:text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post New Dispatch</span>
                </button>
                <Link
                  to="/dashboard/loads"
                  className="sg-btn-ghost flex items-center gap-2 px-5 py-3 text-xs sm:text-sm"
                >
                  <Search className="w-4 h-4 text-slate-400" />
                  <span>Find Return Loads</span>
                </Link>
              </div>
            </div>
          </div>

          {/* 4 KPI Cards with Mini Sparklines */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            
            {/* KPI 1: Total Dispatches */}
            <div className="sg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Dispatches
                </span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold text-white">{totalDispatches || 0}</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-semibold">
                  ↗ +18% this month
                </span>
              </div>
              <svg viewBox="0 0 120 22" className="w-24 h-5 overflow-visible">
                <path
                  d="M2 16 Q 24 22, 46 14 T 90 12 T 118 4"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </div>

            {/* KPI 2: Active Outbound */}
            <div className="sg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Active Outbound
                </span>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                  <MapPin className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold text-white">{activeTripsCount}</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-semibold">
                  Currently on road
                </span>
              </div>
              <svg viewBox="0 0 120 22" className="w-24 h-5 overflow-visible">
                <path
                  d="M2 14 Q 28 18, 56 10 T 118 12"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </div>

            {/* KPI 3: Return Loads Available */}
            <div className="sg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Return Loads Available
                </span>
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
                  <RefreshCw className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold text-white">{availableLoadsCount}</span>
                <span className="px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-[11px] font-semibold">
                  Available Now
                </span>
              </div>
              <svg viewBox="0 0 120 22" className="w-24 h-5 overflow-visible">
                <path
                  d="M2 18 Q 26 8, 54 15 T 96 10 T 118 6"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </div>

            {/* KPI 4: AI Match Pairs */}
            <div className="sg-card p-5 space-y-4 border-amber-500/35 bg-gradient-to-b from-[#131926] to-[#101624]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  AI Match Pairs
                </span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
                  <Zap className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold text-amber-400">{matchesCount}</span>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
                  ≥ 80% Match Score ({highScoreMatches})
                </span>
              </div>
              <svg viewBox="0 0 120 22" className="w-24 h-5 overflow-visible">
                <path
                  d="M2 15 Q 25 20, 48 11 T 92 14 T 118 3"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </svg>
            </div>

          </div>

          {/* Analytics & Active Corridor Timeline Row */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            
            {/* Monthly Dispatch & Backhaul Analytics */}
            <div className="xl:col-span-2 sg-card p-6 flex flex-col justify-between space-y-6">
              <div className="sg-glass-subhead flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-amber-400" />
                    <span className="sg-glass-title">Monthly Dispatch & Backhaul Analytics</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Comparison between outbound trips and AI return load matches fulfilled.
                  </p>
                </div>

                <button
                  onClick={() => setChartRange(chartRange === '6m' ? '3m' : '6m')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#141B2D] hover:bg-[#1B243B] border border-[#243049] text-xs font-semibold text-slate-200 transition-colors self-start sm:self-auto"
                >
                  {chartRange === '6m' ? 'Last 6 Months' : 'Last 3 Months'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-5">
                  <span className="flex items-center gap-2 text-slate-300 font-medium">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500"></span>
                    Outbound Dispatches
                  </span>
                  <span className="flex items-center gap-2 text-slate-300 font-medium">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
                    Return Loads Matched
                  </span>
                </div>
                <span className="text-emerald-400 font-bold">
                  ₹{totalSaved.toLocaleString('en-IN')} Revenue Saved
                </span>
              </div>

              {/* Grouped Vertical Bar Chart */}
              <div className="pt-4 pb-2 relative">
                <div className="h-52 flex items-end justify-around gap-3 sm:gap-6 border-b border-[#1E273B] pb-3 px-2">
                  {chartData.map((item) => {
                    const outboundH = Math.round((item.outbound / maxBarValue) * 165);
                    const matchedH = Math.round((item.matched / maxBarValue) * 165);
                    const isHovered = hoveredMonth === item.month;

                    return (
                      <div
                        key={item.month}
                        onMouseEnter={() => setHoveredMonth(item.month)}
                        onMouseLeave={() => setHoveredMonth(null)}
                        className="relative flex flex-col items-center group cursor-pointer flex-1"
                      >
                        {isHovered && (
                          <div className="absolute -top-14 z-20 px-3 py-1.5 rounded-xl bg-[#080C14] border border-amber-500/40 shadow-xl text-[11px] whitespace-nowrap pointer-events-none">
                            <p className="font-bold text-white">{item.month} 2026</p>
                            <p className="text-amber-400">Outbound: {item.outbound} • Return: {item.matched}</p>
                          </div>
                        )}

                        <div className="flex items-end gap-1.5 sm:gap-2 h-44">
                          <div
                            style={{ height: `${outboundH}px` }}
                            className="w-3.5 sm:w-4.5 rounded-t-md bg-gradient-to-t from-amber-600 to-amber-400 transition-all duration-300 group-hover:brightness-110"
                          />
                          <div
                            style={{ height: `${matchedH}px` }}
                            className="w-3.5 sm:w-4.5 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-300 group-hover:brightness-110"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-400 mt-3 group-hover:text-white">
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Corridor Timeline */}
            <div className="sg-card p-6 flex flex-col justify-between space-y-5">
              <div className="sg-glass-subhead">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-amber-400" />
                    <span className="sg-glass-title">Active Corridor Timeline</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tracking-wider">
                    LIVE
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Active fleet route sequence & return optimization.
                </p>
              </div>

              {loading ? (
                <div className="py-10 flex items-center justify-center text-xs text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400 mr-2" />
                  Loading corridor sequence...
                </div>
              ) : (
                <div className="space-y-3 relative">
                  <div className="absolute left-3.5 top-6 bottom-6 w-px bg-[#1E273B]"></div>

                  {/* Step 1: Origin */}
                  <div className="relative flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center text-[11px] font-bold z-10 flex-shrink-0 mt-1">
                      1
                    </div>
                    <div className="flex-1 p-3.5 rounded-xl bg-[#0B101B] border border-[#1E273B]">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white uppercase">
                          {primaryTrip?.fromCity || 'JAIPUR'} (Origin)
                        </span>
                        <span className="text-[11px] text-slate-400">08:00 AM</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Truck {primaryTrip?.truckId?.truckNumber || 'RJ37SJ2286'} •{' '}
                        {primaryTrip?.truckId?.capacity || 20} TON {primaryTrip?.truckId?.truckType || 'Open Body'}
                      </p>
                    </div>
                  </div>

                  {/* Step 2: Destination */}
                  <div className="relative flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-500/15 border border-blue-500/40 text-blue-400 flex items-center justify-center text-[11px] font-bold z-10 flex-shrink-0 mt-1">
                      2
                    </div>
                    <div className="flex-1 p-3.5 rounded-xl bg-[#0B101B] border border-[#1E273B]">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white uppercase">
                          {primaryTrip?.toCity || 'DELHI'} (Destination)
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                          Matched
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Unloading Outbound Cargo
                      </p>
                    </div>
                  </div>

                  {/* Step 3: Return Backhaul Match */}
                  <div className="relative flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center text-[11px] font-bold z-10 flex-shrink-0 mt-1">
                      3
                    </div>
                    <div className="flex-1 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400 uppercase">
                          {primaryMatch?.matchedTrip?.fromCity || primaryTrip?.toCity || 'DELHI'} →{' '}
                          {primaryMatch?.matchedTrip?.toCity || primaryTrip?.fromCity || 'JAIPUR'}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-300 uppercase">
                          {primaryMatch?.matchScore || 94}% Match
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-200 mt-1">
                        {primaryMatch?.matchedTrip?.returnCapacity || 12.5} TON Return Load • Est. ₹6,500 Saved
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Link
                  to="/dashboard/trips"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#141B2D] hover:bg-[#1B243B] border border-[#243049] text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors"
                >
                  <span>View All Fleet Routes</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </Link>
                {primaryTrip && (
                  <button
                    onClick={() => setTrackingTripId(primaryTrip._id)}
                    className="p-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 transition-colors"
                    title="Live GPS Tracking"
                  >
                    <Radio className="w-4 h-4 animate-pulse" />
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* National Corridor Return Load Map */}
          <div className="sg-card p-6 space-y-5">
            <div className="sg-glass-subhead flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span className="sg-glass-title">National Corridor Return Load Map</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time route overlap & return backhaul corridor visualizer. Click a corridor to inspect live demand.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-xl bg-[#141B2D] border border-[#243049] text-xs font-semibold text-slate-200">
                  Active Corridors ({CORRIDORS.length})
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              
              {/* Interactive SVG Corridor Map */}
              <div className="lg:col-span-2 rounded-2xl bg-[#070B12] border border-[#1E273B] relative overflow-hidden min-h-[300px] flex items-center justify-center p-4">
                {/* Subtle Grid */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(#334155 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />

                <svg viewBox="0 0 760 400" className="w-full h-full max-h-[320px] relative z-10">
                  <defs>
                    <filter id="glow-emerald">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {CORRIDORS.map((c) => {
                    const isSelected = selectedCorridor.id === c.id;
                    const mx = (c.x1 + c.x2) / 2;
                    const my = (c.y1 + c.y2) / 2;
                    const outboundPath = `M ${c.x1} ${c.y1} Q ${mx - 15} ${my - 42}, ${c.x2} ${c.y2}`;
                    const returnPath = `M ${c.x2} ${c.y2} Q ${mx + 15} ${my + 42}, ${c.x1} ${c.y1}`;

                    return (
                      <g
                        key={c.id}
                        onClick={() => setSelectedCorridor(c)}
                        className="cursor-pointer"
                      >
                        {/* Outbound Dashed Amber Arc */}
                        <path
                          d={outboundPath}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth={isSelected ? 2.5 : 1.5}
                          strokeDasharray="6 6"
                          opacity={isSelected ? 0.95 : 0.35}
                        />
                        {/* Return Solid Emerald Arc */}
                        <path
                          d={returnPath}
                          fill="none"
                          stroke="#10B981"
                          strokeWidth={isSelected ? 2.5 : 1.5}
                          opacity={isSelected ? 1 : 0.35}
                          filter={isSelected ? 'url(#glow-emerald)' : undefined}
                        />

                        {/* Origin Hub Pill */}
                        <g transform={`translate(${c.x1 - 44}, ${c.y1 - 12})`}>
                          <rect
                            width="88"
                            height="24"
                            rx="6"
                            fill={isSelected ? '#F59E0B' : '#101624'}
                            stroke={isSelected ? '#FBBF24' : '#243049'}
                          />
                          <text
                            x="44"
                            y="15.5"
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="800"
                            fill={isSelected ? '#080C14' : '#CBD5E1'}
                          >
                            {c.fromLabel}
                          </text>
                        </g>

                        {/* Destination Hub Pill */}
                        <g transform={`translate(${c.x2 - 54}, ${c.y2 - 12})`}>
                          <rect
                            width="112"
                            height="24"
                            rx="6"
                            fill={isSelected ? '#064E3B' : '#101624'}
                            stroke={isSelected ? '#10B981' : '#243049'}
                          />
                          <text
                            x="56"
                            y="15.5"
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="800"
                            fill={isSelected ? '#34D399' : '#CBD5E1'}
                          >
                            {c.to} • {c.matchBadge}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>

                {/* Map Legend */}
                <div className="absolute bottom-3 left-4 flex items-center gap-4 text-[11px] bg-[#101624]/90 border border-[#1E273B] px-3 py-1.5 rounded-lg">
                  <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                    <span className="w-4 border-t-2 border-dashed border-amber-400"></span>
                    Outbound Leg
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <span className="w-4 border-t-2 border-emerald-400"></span>
                    Return Backhaul Match
                  </span>
                </div>
              </div>

              {/* Selected Corridor Inspector */}
              <div className="p-5 rounded-2xl bg-[#0B101B] border border-[#1E273B] flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      Selected Corridor
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                      {selectedCorridor.matchBadge}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-base font-extrabold text-white">
                    <span className="text-amber-400">{selectedCorridor.from}</span>
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                    <span>{selectedCorridor.to}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="p-3 rounded-xl bg-[#101624] border border-[#1E273B]">
                      <span className="text-[10px] text-slate-400 block">Distance</span>
                      <strong className="text-xs font-bold text-white">{selectedCorridor.distance}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#101624] border border-[#1E273B]">
                      <span className="text-[10px] text-slate-400 block">Avg Return Rate</span>
                      <strong className="text-xs font-bold text-emerald-400">{selectedCorridor.avgRate}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#101624] border border-[#1E273B]">
                      <span className="text-[10px] text-slate-400 block">Active Trucks</span>
                      <strong className="text-xs font-bold text-white">{selectedCorridor.trucks} Vehicles</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#101624] border border-[#1E273B]">
                      <span className="text-[10px] text-slate-400 block">Est. Fuel Saved</span>
                      <strong className="text-xs font-bold text-amber-400">{selectedCorridor.savings}</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <Link
                    to="/dashboard/loads"
                    className="sg-btn-amber w-full flex items-center justify-center gap-2"
                  >
                    <span>Browse {selectedCorridor.to} → {selectedCorridor.from} Loads</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => setIsPostModalOpen(true)}
                    className="sg-btn-ghost w-full"
                  >
                    Dispatch Truck on This Corridor
                  </button>
                </div>
              </div>

            </div>
          </div>

        </main>
      </div>

      {/* Modals */}
      <PostTripModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onTripCreated={() => {
          setIsPostModalOpen(false);
          fetchDashboardData();
        }}
      />

      <LiveTrackingModal
        tripId={trackingTripId}
        isOpen={!!trackingTripId}
        onClose={() => setTrackingTripId(null)}
      />
    </div>
  );
};

export default Dashboard;
