import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, Loader2, LogIn, RefreshCw } from 'lucide-react';
import { useAuth, resolveAuthenticatedUser } from '@/contexts/AuthContext';

import { AuthShell } from '@/components/public/AuthShell';
import { Field, Notice, PasswordField } from '@/components/public/AuthFields';

// Left out: look-alikes (0 O 1 I l) and small letters that look like their capital (c, s, v, w...).
const CAPTCHA_CAPITALS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const CAPTCHA_SMALL = 'abdefghjmnqrt';
const CAPTCHA_DIGITS = '23456789';

/** Case sensitive: every code has at least one capital and one small letter. */
function generateAlphanumericCaptcha(length = 5): string {
  const chars = CAPTCHA_CAPITALS + CAPTCHA_SMALL + CAPTCHA_DIGITS;
  for (;;) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    const result = Array.from(bytes, (byte) => chars.charAt(byte % chars.length)).join('');
    if (/[A-Z]/.test(result) && /[a-z]/.test(result)) return result;
  }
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
    if (captchaInput.trim() !== captchaCode) {
      setErrorMsg('Wrong security code. Type it exactly as shown, including capital and small letters.');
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

  const busy = submitting || isLoading;

  return (
    <AuthShell>
      <div className="mb-6">
        <span className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#EC4899] text-white items-center justify-center shadow-lg shadow-indigo-500/30">
          <LogIn className="w-6 h-6" />
        </span>
        <h2 className="mt-4 text-[26px] font-bold text-slate-900">Welcome back</h2>
        <p className="text-[14px] text-slate-500 mt-1">Sign in to your company workspace.</p>
      </div>

      {errorMsg && (
        <div className="mb-4">
          <Notice tone="error">{errorMsg}</Notice>
        </div>
      )}

      <form onSubmit={handleLoginSubmit} className="space-y-4">
        <Field
          label="Email"
          type="email"
          icon={Mail}
          required
          autoFocus
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={setEmail}
        />
        <PasswordField
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={setPassword}
          aside={
            <Link to="/forgot-password" className="text-[12px] font-bold text-[#5B5BF6] hover:underline">
              Forgot password?
            </Link>
          }
        />

        <div className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/40 p-3.5">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="captcha" className="text-[13px] font-bold text-slate-700">Type the code shown (Aa matters)</label>
            <button type="button" onClick={refreshCaptcha} className="inline-flex items-center gap-1 text-[12px] font-bold text-[#5B5BF6] cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /> New code
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div
              key={captchaCode}
              aria-label={`Security code ${captchaCode.split('').join(' ')}`}
              className="auth-pop h-12 px-4 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white font-mono font-bold text-lg tracking-[0.3em] flex items-center select-none shrink-0"
            >
              {captchaCode}
            </div>
            <input
              id="captcha"
              type="text"
              required
              maxLength={5}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              className="auth-input font-mono font-bold tracking-widest"
            />
          </div>
        </div>

        <button type="submit" disabled={busy} className="auth-primary w-full">
          {busy ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Signing in…
            </>
          ) : (
            <>
              Sign in <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 rounded-2xl bg-gradient-to-r from-pink-50 to-amber-50 border border-pink-100 p-4 flex items-center justify-between gap-3">
        <span className="text-[13px] text-slate-700">New here? Register your company.</span>
        <Link to="/register" className="shrink-0 h-10 px-4 rounded-xl bg-white border border-pink-200 text-[13px] font-bold text-pink-700 inline-flex items-center">
          Register
        </Link>
      </div>
    </AuthShell>
  );
};
