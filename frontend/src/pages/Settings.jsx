import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
  Check,
  X,
  CheckCircle2,
  Loader2,
  Repeat,
  IdCard,
  Building2,
  Bell,
} from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    subtitle: 'Occasional users',
    price: '₹0',
    period: '',
    highlighted: false,
    features: [
      { text: 'Limited load/vehicle matches', included: true },
      { text: 'Basic AI match score', included: true },
      { text: 'Basic tracking', included: true },
      { text: 'Standard notifications', included: true },
      { text: 'No route optimization', included: false },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    badge: 'Regular sellers',
    subtitle: 'Frequent usage',
    price: '₹299',
    period: '/mo',
    highlighted: true,
    features: [
      { text: 'Unlimited matching', included: true },
      { text: 'Advanced weighted AI score', included: true },
      { text: 'Route optimization', included: true },
      { text: 'Advanced tracking + analytics', included: true },
      { text: 'Priority alerts', included: true },
    ],
  },
  {
    id: 'business',
    name: 'Business',
    subtitle: 'Transport companies / fleets',
    price: '₹999',
    period: '/mo',
    highlighted: false,
    features: [
      { text: 'Everything in Premium', included: true },
      { text: 'Multiple vehicles/drivers', included: true },
      { text: 'Fleet dashboard', included: true },
      { text: 'Bulk loads + reliability insights', included: true },
      { text: 'Priority support', included: true },
    ],
  },
];

const Settings = () => {
  const { user, setUser, switchRole } = useAuth();
  const [updatingPlan, setUpdatingPlan] = useState('');
  const [autoAlerts, setAutoAlerts] = useState(true);
  const [toast, setToast] = useState('');

  const currentPlan = user?.subscriptionPlan || 'free';

  const handleSelectPlan = async (planId) => {
    if (planId === currentPlan) return;
    setUpdatingPlan(planId);
    try {
      const res = await axios.patch('/api/auth/subscription', { plan: planId });
      if (res.data.success) {
        setUser(res.data.user);
        setToast(`Subscription updated to ${planId.toUpperCase()} tier!`);
        setTimeout(() => setToast(''), 3500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update subscription');
    } finally {
      setUpdatingPlan('');
    }
  };

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-8">
          
          {/* Glass Header: SAFARGO PRICING — SUBSCRIPTION TIERS */}
          <div className="sg-glass-heading p-5 sm:p-6 space-y-2">
            <span className="relative z-10 text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
              SAFARGO PRICING —
            </span>
            <h1 className="relative z-10 text-2xl sm:text-3xl font-extrabold tracking-tight">
              <span className="sg-glass-title">SUBSCRIPTION TIERS</span>
            </h1>
            <p className="relative z-10 text-sm text-emerald-400 font-medium">
              Usage-based value, not just feature unlocks
            </p>
            <div className="relative z-10 w-12 h-1 rounded-full bg-amber-500 mt-2"></div>
          </div>

          {toast && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* 3 Subscription Tier Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between space-y-6 transition-all ${
                    plan.highlighted
                      ? 'bg-[#101624] border-2 border-amber-500 shadow-amber-glow'
                      : 'bg-[#101624] border border-[#1E273B] hover:border-[#2B3752]'
                  }`}
                >
                  <div className="space-y-5">
                    {plan.badge && (
                      <span className="inline-block px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                        {plan.badge}
                      </span>
                    )}

                    <div>
                      <h2 className="text-xl font-extrabold text-white">{plan.name}</h2>
                      <p className="text-xs text-slate-400 mt-0.5">{plan.subtitle}</p>
                    </div>

                    <div className="flex items-baseline gap-1.5 pb-4 border-b border-[#1E273B]">
                      <span
                        className={`text-4xl font-extrabold ${
                          plan.highlighted ? 'text-amber-400' : 'text-white'
                        }`}
                      >
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-xs text-slate-400 font-medium">{plan.period}</span>
                      )}
                    </div>

                    <ul className="space-y-3">
                      {plan.features.map((f, i) => (
                        <li
                          key={i}
                          className={`flex items-start gap-2.5 text-xs ${
                            f.included ? 'text-slate-200' : 'text-slate-500'
                          }`}
                        >
                          {f.included ? (
                            <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <X className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                          )}
                          <span>{f.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleSelectPlan(plan.id)}
                    disabled={isCurrent || updatingPlan === plan.id}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      isCurrent
                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 cursor-default'
                        : plan.highlighted
                        ? 'sg-btn-amber'
                        : 'sg-btn-ghost'
                    }`}
                  >
                    {updatingPlan === plan.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Updating Plan...</span>
                      </>
                    ) : isCurrent ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Current Active Plan</span>
                      </>
                    ) : (
                      <span>Switch to {plan.name}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Portal Role & Notification Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="sg-card p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#1E273B] pb-3">
                <Repeat className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">Account Portal Role</h3>
              </div>
              <p className="text-xs text-slate-400">
                Switch between Fleet Owner, Goods Shipper, and Fleet Driver experiences.
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'owner', label: 'Fleet Owner' },
                  { id: 'shipper', label: 'Goods Shipper' },
                  { id: 'driver', label: 'Fleet Driver' },
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={async () => {
                      await switchRole(r.id);
                      setToast(`Role changed to ${r.label}`);
                      setTimeout(() => setToast(''), 3000);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                      (user?.role || 'owner') === r.id
                        ? 'bg-amber-500 text-[#080C14] border-amber-400 shadow-amber-glow'
                        : 'bg-[#0B101B] text-slate-300 border-[#1E273B] hover:bg-[#141B2D]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sg-card p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#1E273B] pb-3">
                <Bell className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">AI Match & Quick Setup Links</h3>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B101B] border border-[#1E273B]">
                <div>
                  <p className="text-xs font-bold text-white">Instant Return Match Alerts</p>
                  <p className="text-[11px] text-slate-400">Notify when ≥ 80% score return loads appear</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoAlerts(!autoAlerts)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    autoAlerts ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      autoAlerts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/dashboard/driver-onboarding" className="sg-btn-ghost flex items-center gap-1.5">
                  <IdCard className="w-4 h-4 text-amber-400" />
                  <span>Driver Onboarding</span>
                </Link>
                <Link to="/profile" className="sg-btn-ghost flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span>Company & Fleet</span>
                </Link>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default Settings;
