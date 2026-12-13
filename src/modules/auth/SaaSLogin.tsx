import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth, resolveAuthenticatedUser } from '@/contexts/AuthContext';

import { AuthShell } from '@/components/public/AuthShell';

function generateAlphanumericCaptcha(length = 5): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(bytes[i] % chars.length);
  }
  return result;
}

export const SaaSLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
        const { data: { session } } = await import('@/services/supabase/client').then((m) => m.supabase.auth.getSession());
        const resolved = session?.user ? await resolveAuthenticatedUser(session.user) : null;
        const isAdmin =
          Boolean(resolved?.isSuperAdmin) ||
          session?.user?.app_metadata?.platform_role === 'super_admin' ||
          session?.user?.app_metadata?.role === 'super_admin' ||
          session?.user?.app_metadata?.is_super_admin === true;
        navigate(isAdmin ? '/admin' : '/dashboard');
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
    <AuthShell>
      <div className="mb-7">
        <h2 className="text-[26px] font-bold">Welcome back</h2>
        <p className="text-sm text-[#5B647A] mt-1.5">Sign in to your company workspace.</p>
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
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-900 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B5BF6] focus:ring-2 focus:ring-[#5B5BF6]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-[11px] font-semibold text-[#5B5BF6] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-900 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B5BF6] focus:ring-2 focus:ring-[#5B5BF6]/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 5-Character Alphanumeric Security CAPTCHA */}
            <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">Security Verification (CAPTCHA)</span>
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B5BF6] hover:text-[#4A47E0] cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div
                  aria-label="CAPTCHA Code"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5B5BF6] via-[#4A47E0] to-indigo-700 text-white font-mono font-bold text-base tracking-[0.35em] select-none shadow-inner shrink-0"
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
              className="w-full py-3.5 rounded-xl text-xs font-bold text-white bg-[#5B5BF6] hover:bg-[#4A47E0] shadow-lg shadow-[#5B5BF6]/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 mt-2 cursor-pointer active:scale-[0.99]"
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
            <Link to="/register" className="font-bold text-[#5B5BF6] hover:text-[#4A47E0]">
              Register Your Company
            </Link>
          </div>
    </AuthShell>
  );
};
