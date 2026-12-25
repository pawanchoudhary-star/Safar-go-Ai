import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SafarGoIcon } from '../assets/SafarGoLogo';
import {
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  Sparkles,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Package,
  Truck,
  Navigation,
  CheckCircle2,
} from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'owner',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9+\s-]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await register(
        formData.name,
        formData.email,
        formData.phone,
        formData.password,
        formData.role
      );

      if (result.success) {
        navigate('/verify-otp', {
          state: {
            email: formData.email,
            phone: formData.phone,
          },
        });
      } else {
        setServerError(result.error || result.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setServerError('An unexpected network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080C14] flex font-sans antialiased text-slate-100 relative overflow-hidden">

      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>

      {/* Left Hero Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-between p-12 border-r border-[#1E273B] bg-[#0A0E17]">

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

        <div className="space-y-8 my-auto max-w-lg">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-bold mb-4 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Join SafarGo Network</span>
            </span>
            <h1 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
              Create your account & unlock Indian corridor matches.
            </h1>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              Register as a Fleet Owner, Goods Shipper, or Driver to access AI backhaul matching and live GPS corridor visibility.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#101624] border border-[#1E273B] text-xs text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Truck Owner: Book return loads for empty outbound trips</span>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#101624] border border-[#1E273B] text-xs text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Goods Shipper: Ship cargo on verified return trucks</span>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#101624] border border-[#1E273B] text-xs text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>Fleet Driver: Live GPS sharing & driver onboarding</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500 flex items-center justify-between border-t border-[#1E273B] pt-4">
          <span>© 2026 SAFARGO v2.4</span>
          <span className="text-emerald-400 font-semibold">Demo OTP: 0000</span>
        </div>

      </div>

      {/* Right Register Card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10 relative z-10 overflow-y-auto">
        <div className="w-full max-w-md space-y-5 bg-[#101624] p-7 sm:p-9 rounded-3xl border border-[#1E273B] shadow-2xl my-auto">

          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Create SAFARGO Account
            </h2>
            <p className="text-xs text-slate-400">
              Select your role and enter your details to get started
            </p>
          </div>

          {serverError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Select Account Role *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'shipper', label: 'Shipper', icon: Package },
                  { id: 'owner', label: 'Fleet Owner', icon: Truck },
                  { id: 'driver', label: 'Driver', icon: Navigation },
                ].map((r) => {
                  const Icon = r.icon;
                  const active = formData.role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, role: r.id }))}
                      className={`p-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${active
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                        : 'bg-[#0B101B] border-[#1E273B] text-slate-400 hover:text-white'
                        }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                      <span>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Pawan Choudhary"
                  value={formData.name}
                  onChange={handleChange}
                  className="sg-input pl-10"
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="sg-input pl-10"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Mobile Phone Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                  className="sg-input pl-10"
                />
              </div>
              {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  className="sg-input pl-10 pr-10"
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
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account & Send OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-3 text-center border-t border-[#1E273B]">
            <p className="text-xs text-slate-400">
              Already have a SAFARGO account?{' '}
              <Link to="/login" className="font-bold text-amber-400 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Register;
