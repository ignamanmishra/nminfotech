import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

function generateAlphanumericCaptcha(length = 5): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const SaaSLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaCode, setCaptchaCode] = useState(() => generateAlphanumericCaptcha(5));
  const [captchaInput, setCaptchaInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const refreshCaptcha = () => {
    setCaptchaCode(generateAlphanumericCaptcha(5));
    setCaptchaInput('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg('Please enter your account email.');
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setErrorMsg('Invalid security CAPTCHA code. Please enter the 5-character code shown.');
      refreshCaptcha();
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      const ok = await login(email.trim().toLowerCase(), password);
      setSubmitting(false);

      if (ok) {
        if (email.trim().toLowerCase() === 'naman@namanmishra.in') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setErrorMsg('Invalid login credentials. Please verify your email and password or register a new company account.');
        refreshCaptcha();
      }
    } catch (err: unknown) {
      setSubmitting(false);
      const msg = err instanceof Error ? err.message : 'An error occurred during authentication.';
      setErrorMsg(msg);
      refreshCaptcha();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/70 via-white to-orange-50/70 text-slate-900 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-emerald-600 selection:text-white">
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-emerald-300/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-300/25 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link to="/" className="flex items-center justify-center gap-3 mb-6 group">
          <img
            src="/nm-logo.jpg"
            alt="NM Infotech"
            className="w-12 h-12 rounded-2xl object-contain bg-white p-1 border border-emerald-200 shadow-lg shadow-emerald-500/15 group-hover:scale-105 transition-transform"
          />
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-black text-xl text-slate-900 tracking-tight">NM INFOTECH</span>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-100 to-orange-100 text-emerald-800 border border-emerald-200">
                CLOUD
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-semibold">AI Marketing, Reviews &amp; Automation Suite</p>
          </div>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white/95 border border-emerald-200/80 rounded-3xl p-7 sm:p-8 shadow-2xl shadow-emerald-900/10 backdrop-blur-xl">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black uppercase tracking-wider mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Multi-Tenant Secure Portal</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">Command Center Sign In</h2>
            <p className="text-xs text-slate-500 font-medium">
              Access your unified workspace for reviews, campaigns, social channels &amp; smart automation.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Business or Account Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-900 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">Password</label>
                <span className="text-[10px] font-semibold text-emerald-700">Encrypted Access</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-900 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                />
              </div>
            </div>

            {/* 5-Character Alphanumeric Security CAPTCHA */}
            <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">Security Verification (CAPTCHA)</span>
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div
                  aria-label="CAPTCHA Code"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-900 via-teal-800 to-orange-700 text-white font-mono font-black text-base tracking-[0.35em] select-none shadow-inner shrink-0"
                >
                  {captchaCode}
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder="Enter code"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono font-bold uppercase tracking-widest placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || isLoading}
              className="w-full py-3.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 mt-2 cursor-pointer active:scale-[0.99]"
            >
              {submitting || isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying &amp; Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Command Center</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>New organization?</span>
            <Link to="/register" className="font-bold text-emerald-600 hover:text-emerald-700">
              Register Your Company
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
