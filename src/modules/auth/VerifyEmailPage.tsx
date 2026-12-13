import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MailCheck, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/services/supabase/client';

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) return email;
  const visible = user.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, user.length - 2))}@${domain}`;
}

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const [cooldown, setCooldown] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setErrorMsg('');
    setStatusMsg('');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setCooldown(60);
    setStatusMsg('Confirmation email re-sent. Please check your inbox and spam folder.');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-lg text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center">
          <MailCheck className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            We sent a verification link to{' '}
            <strong className="text-slate-900">{email ? maskEmail(email) : 'your work email'}</strong>. Click the link to verify your mailbox and activate your workspace.
          </p>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> <span>{errorMsg}</span>
          </div>
        )}

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            disabled={!email || cooldown > 0}
            onClick={handleResend}
            className="w-full h-10 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend confirmation email'}</span>
          </button>
          <div className="flex items-center justify-between text-xs pt-2">
            <Link to="/register" className="font-semibold text-slate-500 hover:text-[#5B5BF6]">
              Change email
            </Link>
            <Link to="/login" className="font-semibold text-[#5B5BF6] hover:underline">
              Already verified? Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
