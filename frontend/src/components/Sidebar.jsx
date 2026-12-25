import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Route,
  Search,
  Zap,
  Building2,
  Settings,
  Sparkles,
  ArrowUpRight,
  IdCard,
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [matchesCount, setMatchesCount] = useState(0);

  useEffect(() => {
    const fetchMatchesCount = async () => {
      try {
        const res = await axios.get('/api/matches/my-matches');
        if (res.data.success) {
          setMatchesCount(res.data.count || 0);
        }
      } catch (err) {
        console.error('Fetch matches count error:', err);
      }
    };

    fetchMatchesCount();
    const interval = setInterval(fetchMatchesCount, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Trips', path: '/dashboard/trips', icon: Route, pill: 'Active', pillTone: 'slate' },
    { name: 'Find Loads', path: '/dashboard/loads', icon: Search, pill: 'Loads', pillTone: 'slate' },
    {
      name: 'AI Matches',
      path: '/dashboard/matches',
      icon: Zap,
      pill: `${matchesCount} Pairs`,
      pillTone: 'amber',
    },
    { name: 'Fleet & Company', path: '/profile', icon: Building2 },
    { name: 'Driver Setup', path: '/dashboard/driver-onboarding', icon: IdCard },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#0A0E17] border-r border-[#1E273B] min-h-[calc(100vh-4rem)] p-4 hidden md:flex flex-col justify-between flex-shrink-0">
      <div className="space-y-6">
        
        {/* Section Title */}
        <div className="space-y-1.5">
          <div className="sg-glass-subhead px-3 py-2 flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
              Fleet Platform
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]"></span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent border border-amber-500/30 text-amber-200 shadow-sm'
                    : 'text-slate-400 hover:bg-[#101624] hover:text-slate-100 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  />
                  <span>{item.name}</span>
                </div>

                {item.pill && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                      item.pillTone === 'amber'
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        : 'bg-[#101624] text-slate-300 border-[#1E273B]'
                    }`}
                  >
                    {item.pill}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

      </div>

      {/* Bottom Promotional Backhaul Revenue Box + Version Status */}
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#131926] to-[#0B101B] border border-[#1E273B] space-y-3">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[10px] tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Backhaul Revenue</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
            "Turn empty return miles into revenue automatically."
          </p>
          <Link
            to="/dashboard/matches"
            className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#080C14] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-amber-glow"
          >
            <span>View AI Matches</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="px-2 pt-2 border-t border-[#1E273B] flex items-center justify-between text-[11px]">
          <span className="text-slate-500 font-medium">SAFARGO v2.4</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Online
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
