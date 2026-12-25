import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SafarGoIcon } from '../assets/SafarGoLogo';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  LogOut,
  User,
  ChevronDown,
  LayoutDashboard,
  Route,
  Search,
  PackageCheck,
  CheckCircle2,
  AlertCircle,
  Bell,
  Check,
  Plus,
  Truck,
  ShieldCheck,
  Settings,
  Sparkles,
  Menu,
  X,
  CreditCard,
  IdCard,
  ArrowRight,
  Repeat,
} from 'lucide-react';
import axios from 'axios';

const Navbar = ({ onPostTripClick }) => {
  const { user, logout, switchRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [isProfileComplete, setIsProfileComplete] = useState(user?.profileCompleted || false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [switchingRole, setSwitchingRole] = useState(false);

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const commandInputRef = useRef(null);

  useLockBodyScroll(commandOpen || mobileMenuOpen);

  useEffect(() => {
    setIsProfileComplete(user?.profileCompleted || false);

    const fetchNotifications = async () => {
      try {
        const res = await axios.get('/api/notifications');
        if (res.data.success) {
          setNotifications(res.data.notifications || []);
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch (err) {
        console.error('Fetch notifications error:', err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);

    const handleProfileUpdate = async () => {
      try {
        const res = await axios.get('/api/auth/me');
        if (res.data.success && res.data.user) {
          setIsProfileComplete(res.data.user.profileCompleted);
        }
      } catch (err) {
        console.error('Navbar refresh error:', err);
      }
    };

    window.addEventListener('profile-updated', handleProfileUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('profile-updated', handleProfileUpdate);
    };
  }, [user]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        setDropdownOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (commandOpen) {
      setTimeout(() => commandInputRef.current?.focus(), 50);
    } else {
      setCommandQuery('');
    }
  }, [commandOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleRoleSwitch = async (role) => {
    setSwitchingRole(true);
    await switchRole(role);
    setSwitchingRole(false);
    setDropdownOpen(false);
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.patch('/api/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Mark all read error:', err);
    }
  };

  const handleNotificationClick = async (notif) => {
    try {
      if (!notif.isRead) {
        await axios.patch(`/api/notifications/${notif._id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Mark read error:', err);
    } finally {
      setNotificationsOpen(false);
      if (notif.type === 'load_booking_request') {
        navigate('/dashboard/trips');
      } else if (notif.type === 'load_booking_status') {
        navigate('/dashboard/loads');
      } else {
        navigate('/dashboard/matches');
      }
    }
  };

  const getRoleBadge = (role) => {
    if (role === 'shipper') return 'Goods Shipper';
    if (role === 'driver') return 'Fleet Driver';
    if (role === 'admin') return 'Platform Admin';
    return 'Fleet Owner';
  };

  const getInitials = (name) => {
    if (!name) return 'S';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '';
    const diffMs = new Date().getTime() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  const quickCommands = [
    { label: 'Dashboard Overview', desc: 'Analytics, KPIs & corridor map', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Trips & Dispatches', desc: 'Manage active outbound routes & live GPS', path: '/dashboard/trips', icon: Route },
    { label: 'Find Return Loads', desc: 'Browse shipper return freight across India', path: '/dashboard/loads', icon: Search },
    { label: 'AI Return Matches', desc: 'View high-compatibility backhaul pairs & chat', path: '/dashboard/matches', icon: PackageCheck },
    { label: 'Fleet & Company Setup', desc: 'Manage GST profile & registered trucks', path: '/profile', icon: Truck },
    { label: 'Driver Onboarding & Setup', desc: 'License details & vehicle association', path: '/dashboard/driver-onboarding', icon: IdCard },
    { label: 'Subscription Tiers & Settings', desc: 'Free, Premium ₹299/mo & Business ₹999/mo', path: '/dashboard/settings', icon: CreditCard },
  ].filter(
    (c) =>
      c.label.toLowerCase().includes(commandQuery.toLowerCase()) ||
      c.desc.toLowerCase().includes(commandQuery.toLowerCase())
  );

  return (
    <>
      <header className="bg-[#0A0E17]/95 backdrop-blur-md border-b border-[#1E273B] sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-4">

            {/* Brand Logo & Wordmark */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-slate-300 hover:bg-[#141B2D] border border-[#1E273B]"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/dashboard" className="flex items-center gap-3 group">
                <SafarGoIcon className="w-11 h-11" />

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold tracking-wide text-white leading-none group-hover:text-amber-300 transition-colors">
                      SAFAR<span className="text-amber-400">GO</span>
                    </span>
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      LOGISTICS AI
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                    Har safar Har dagar
                  </span>
                </div>
              </Link>
            </div>

            {/* Center Global Command Search */}
            <div className="hidden lg:flex flex-1 max-w-md mx-4">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#101624] hover:bg-[#141B2D] border border-[#1E273B] text-slate-400 text-xs transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition-colors" />
                  <span>Search truck, route or dispatch...</span>
                </div>
                <kbd className="px-1.5 py-0.5 rounded bg-[#080C14] border border-[#1E273B] text-[10px] font-mono text-slate-400">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-2.5">

              {/* Verified Status Badge */}
              <Link
                to="/profile"
                className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${isProfileComplete
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/15'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/15'
                  }`}
              >
                {isProfileComplete ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verified {getRoleBadge(user?.role)}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Complete Fleet Setup</span>
                  </>
                )}
              </Link>

              {/* Mobile Search Trigger */}
              <button
                onClick={() => setCommandOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-[#101624] border border-[#1E273B] text-slate-300 hover:text-amber-400"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Notifications Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="p-2 rounded-xl bg-[#101624] border border-[#1E273B] text-slate-300 hover:text-white hover:border-slate-700 relative transition-colors focus:outline-none"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#101624]"></span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#101624] border border-[#1E273B] shadow-2xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#1E273B] flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Notifications {unreadCount > 0 && `(${unreadCount})`}
                      </span>

                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-semibold text-amber-400 hover:underline flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-[#1E273B]">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          No notifications right now
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n._id}
                            onClick={() => handleNotificationClick(n)}
                            className={`p-3.5 text-xs cursor-pointer transition-colors ${!n.isRead
                              ? 'bg-amber-500/10 hover:bg-amber-500/15'
                              : 'hover:bg-[#141B2D]'
                              }`}
                          >
                            <p className="text-slate-100 leading-relaxed">{n.message}</p>
                            <span className="text-[10px] text-slate-400 block mt-1">
                              {formatRelativeTime(n.createdAt)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#101624] hover:bg-[#141B2D] border border-[#1E273B] transition-colors focus:outline-none"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold text-xs">
                    {getInitials(user?.name)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <span className="text-xs font-bold text-white block leading-tight truncate max-w-[120px]">
                      {user?.name || 'Fleet Partner'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium block leading-none mt-0.5">
                      {getRoleBadge(user?.role)}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#101624] border border-[#1E273B] shadow-2xl py-2 z-50">
                    <div className="px-4 py-3 border-b border-[#1E273B]">
                      <p className="text-xs font-bold text-white truncate">{user?.name || 'SafarGo User'}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{user?.email}</p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="px-2 py-0.5 bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-bold rounded-md">
                          {getRoleBadge(user?.role)}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded-md uppercase">
                          {user?.subscriptionPlan || 'Free'} Plan
                        </span>
                      </div>
                    </div>

                    {/* Quick Role Switcher */}
                    <div className="px-3 py-2 border-b border-[#1E273B]">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1.5 px-1">
                        <Repeat className="w-3 h-3 text-amber-400" />
                        Switch Portal Role
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'owner', label: 'Owner' },
                          { id: 'shipper', label: 'Shipper' },
                          { id: 'driver', label: 'Driver' },
                        ].map((r) => (
                          <button
                            key={r.id}
                            disabled={switchingRole}
                            onClick={() => handleRoleSwitch(r.id)}
                            className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${(user?.role || 'owner') === r.id
                              ? 'bg-amber-500 text-[#080C14]'
                              : 'bg-[#0B101B] text-slate-300 hover:bg-[#141B2D] border border-[#1E273B]'
                              }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-[#141B2D] font-medium"
                      >
                        <Truck className="w-4 h-4 text-amber-400" />
                        <span>Fleet & Company Setup</span>
                      </Link>
                      <Link
                        to="/dashboard/driver-onboarding"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-[#141B2D] font-medium"
                      >
                        <IdCard className="w-4 h-4 text-emerald-400" />
                        <span>Driver Onboarding</span>
                      </Link>
                      <Link
                        to="/dashboard/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-[#141B2D] font-medium"
                      >
                        <Settings className="w-4 h-4 text-blue-400" />
                        <span>Settings & Pricing Plans</span>
                      </Link>
                    </div>

                    <div className="border-t border-[#1E273B] pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 text-left font-semibold"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 bg-[#0A0E17] border-r border-[#1E273B] h-full p-5 flex flex-col justify-between z-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#1E273B] pb-3">
                <span className="text-xs font-extrabold tracking-widest text-amber-400 uppercase">
                  Fleet Platform
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {[
                  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
                  { name: 'My Trips', path: '/dashboard/trips', icon: Route },
                  { name: 'Find Loads', path: '/dashboard/loads', icon: Search },
                  { name: 'AI Matches', path: '/dashboard/matches', icon: PackageCheck },
                  { name: 'Fleet & Company', path: '/profile', icon: Truck },
                  { name: 'Driver Onboarding', path: '/dashboard/driver-onboarding', icon: IdCard },
                  { name: 'Settings & Plans', path: '/dashboard/settings', icon: Settings },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold ${active
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'text-slate-400 hover:bg-[#141B2D] hover:text-white'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            {onPostTripClick && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onPostTripClick();
                }}
                className="sg-btn-amber w-full flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Post New Dispatch</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Command Palette Modal (⌘K) */}
      {commandOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#101624] border border-[#243049] shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1E273B]">
              <Search className="w-4 h-4 text-amber-400" />
              <input
                ref={commandInputRef}
                type="text"
                placeholder="Jump to route, load marketplace, driver setup, or pricing..."
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                onClick={() => setCommandOpen(false)}
                className="px-2 py-0.5 rounded bg-[#080C14] border border-[#1E273B] text-[10px] text-slate-400"
              >
                ESC
              </button>
            </div>

            <div className="p-2 max-h-80 overflow-y-auto space-y-1">
              {onPostTripClick && (
                <button
                  onClick={() => {
                    setCommandOpen(false);
                    onPostTripClick();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-left transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Plus className="w-4 h-4 text-amber-400" />
                    <div>
                      <p className="text-xs font-bold text-amber-300">Post New Outbound Dispatch</p>
                      <p className="text-[11px] text-slate-400">Create a trip & match return cargo automatically</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
              )}

              {quickCommands.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.path}
                    onClick={() => {
                      setCommandOpen(false);
                      navigate(cmd.path);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#141B2D] text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#0B101B] border border-[#1E273B] flex items-center justify-center text-slate-400 group-hover:text-amber-400">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">{cmd.label}</p>
                        <p className="text-[11px] text-slate-400">{cmd.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
