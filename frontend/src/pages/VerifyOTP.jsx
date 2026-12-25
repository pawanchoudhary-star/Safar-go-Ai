import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOTP } = useAuth();

  const email = location.state?.email || '';
  const phone = location.state?.phone || '';
  const identifier = email || phone || '';

  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    if (inputRefs[0].current) {
      inputRefs[0].current.focus();
    }
  }, []);

  const handleDigitChange = (index, value) => {
    if (value && !/^[0-9]$/.test(value)) return;

    const newOtp = [...otpDigits];
    newOtp[index] = value;
    setOtpDigits(newOtp);
    setError('');

    if (value && index < 3 && inputRefs[index + 1].current) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const enteredOtp = otpDigits.join('');

    if (enteredOtp.length < 4) {
      setError('Please enter all 4 digits of the verification code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await verifyOTP(identifier, enteredOtp);
      if (res && res.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 1000);
      } else {
        setError(res?.error || res?.message || 'Invalid verification code (Demo OTP: 0000).');
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080C14] flex items-center justify-center p-6 font-sans text-slate-100 relative overflow-hidden">
      
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-[#101624] border border-[#1E273B] rounded-3xl shadow-2xl p-8 space-y-6 relative z-10">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight pt-1">
            Verify Your Account
          </h2>
          <p className="text-xs text-slate-400">
            Enter the 4-digit OTP sent to <strong className="text-amber-400">{identifier || 'your email/phone'}</strong> (Demo: <strong className="text-emerald-400">0000</strong>)
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Account verified! Redirecting to sign in...</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="flex justify-center gap-3">
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={inputRefs[index]}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-14 h-14 text-center text-xl font-bold bg-[#0B101B] border border-[#1E273B] focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 rounded-2xl text-white focus:outline-none transition-all font-mono"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="sg-btn-amber w-full py-3 flex items-center justify-center gap-2 text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Code...</span>
              </>
            ) : (
              <>
                <span>Verify & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-3 border-t border-[#1E273B]">
          <Link to="/login" className="text-xs font-bold text-amber-400 hover:underline">
            Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default VerifyOTP;
