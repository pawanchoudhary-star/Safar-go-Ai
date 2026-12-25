import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SafarGoIcon } from '../assets/SafarGoLogo';
import {
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Package,
  Truck,
  Zap,
} from 'lucide-react';

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [unverifiedIdentifier, setUnverifiedIdentifier] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!identifier.trim()) {
      newErrors.identifier = 'Email or phone number is required';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setUnverifiedIdentifier('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await login(identifier, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setServerError(result.message || result.error || 'Invalid credentials. Please try again.');
        if (result.requiresVerification) {
          setUnverifiedIdentifier(result.identifier || identifier);
        }
      }
    } catch (err) {
      setServerError('An unexpected network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
  const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;

  const handleDemoFill = () => {
    if (!demoEmail || !demoPassword) return;
    setIdentifier(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-screen bg-[#080C14] flex font-sans antialiased text-slate-100 relative overflow-hidden">

      {/* Ambient Obsidian Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>

      {/* Left Hero Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-between p-12 border-r border-[#1E273B] bg-[#0A0E17]">

        {/* Brand Header */}
        <div className="flex items-center gap-3.5 group">
          <SafarGoIcon className="w-14 h-14" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-wide text-white">SAFAR<span className="text-amber-400">GO</span></span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold">
                LOGISTICS AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Har safar Har dagar</p>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="space-y-8 my-auto max-w-lg">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-bold mb-4 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Backhaul Engine</span>
            </span>
            <h1 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
              Turn empty return miles into revenue automatically.
            </h1>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              Connect shippers with returning trucks across 500+ Indian transport corridors. Real-time route overlap, instant chat, and dual booking confirmations.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#101624] border border-[#1E273B] space-y-1.5">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                <Truck className="w-4 h-4" />
                <span>Fleet Owners</span>
              </div>
              <p className="text-[11px] text-slate-400">Book high-yield return loads (Delhi → Jaipur)</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#101624] border border-[#1E273B] space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <Package className="w-4 h-4" />
                <span>Goods Shippers</span>
              </div>
              <p className="text-[11px] text-slate-400">Save up to 20% on verified return trucks</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Indian Logistics Network</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Live GPS telemetry, OSRM road corridor mapping, and verified partner ratings.
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 flex items-center justify-between border-t border-[#1E273B] pt-4">
          <span>© 2026 SAFARGO v2.4</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            All India Coverage
          </span>
        </div>

      </div>

      {/* Right Login Card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-md space-y-6 bg-[#101624] p-8 sm:p-10 rounded-3xl border border-[#1E273B] shadow-2xl">

          <div className="space-y-2 text-center">
            <div className="flex justify-center mb-2 lg:hidden">
              <SafarGoIcon className="w-16 h-16" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
              <Zap className="w-3 h-3" /> Fleet Portal Sign In
            </span>
            <h2 className="text-2xl font-extrabold text-white tracking-tight pt-2">
              Welcome back to SAFARGO
            </h2>
            <p className="text-xs text-slate-400">
              Enter your credentials to access your logistics command center
            </p>
          </div>

          {serverError && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 font-semibold space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
              {unverifiedIdentifier && (
                <button
                  type="button"
                  onClick={() => navigate('/verify-otp', { state: { email: unverifiedIdentifier } })}
                  className="text-amber-400 hover:underline font-bold inline-flex items-center gap-1"
                >
                  <span>Verify OTP Now (Demo: 0000)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="identifier" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Email Address or Mobile Phone *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="identifier"
                  type="text"
                  required
                  placeholder="name@company.com or 9829011111"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) setErrors({ ...errors, identifier: '' });
                    setServerError('');
                  }}
                  className={`sg-input pl-10 ${errors.identifier ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.identifier && <p className="mt-1 text-xs text-red-400">{errors.identifier}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                    setServerError('');
                  }}
                  className={`sg-input pl-10 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="sg-btn-amber w-full py-3 flex items-center justify-center gap-2 text-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to SAFARGO</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {demoEmail && demoPassword && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleDemoFill}
                className="sg-btn-ghost w-full text-[11px] flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Fill Seeded Demo Fleet Credentials</span>
              </button>
            </div>
          )}

          <div className="pt-3 text-center border-t border-[#1E273B]">
            <p className="text-xs text-slate-400">
              Don't have a SAFARGO account?{' '}
              <Link to="/register" className="font-bold text-amber-400 hover:underline">
                Register now
              </Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;
