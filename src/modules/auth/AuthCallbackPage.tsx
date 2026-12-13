import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/services/supabase/client';

/**
 * Supabase Auth Email Confirmation / Recovery Callback Handler (`/auth/callback`)
 * Distinct from `/oauth/callback` (which handles third-party Meta/Google/LinkedIn OAuth).
 */
export const AuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'verifying' | 'verified' | 'error'>('verifying');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const run = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const nextPath = params.get('next') || '/onboarding';

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            setStatus('error');
            setErrorMsg(error.message);
            return;
          }
        }

        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setStatus('error');
          setErrorMsg('Verification session could not be established. Please sign in.');
          return;
        }

        setStatus('verified');
        setTimeout(() => navigate(nextPath, { replace: true }), 1000);
      } catch (err: unknown) {
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
      }
    };
    void run();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-lg space-y-4">
        {status === 'verifying' && (
          <>
            <ShieldCheck className="w-10 h-10 text-[#5B5BF6] mx-auto animate-pulse" />
            <h1 className="text-lg font-bold text-slate-900">Verifying your email...</h1>
            <p className="text-xs text-[#5B647A]">Activating your RIAVRA Automation Cloud session.</p>
          </>
        )}
        {status === 'verified' && (
          <>
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h1 className="text-lg font-bold text-slate-900">Email Verified!</h1>
            <p className="text-xs text-slate-500">Continuing to your workspace onboarding...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
            <h1 className="text-lg font-bold text-slate-900">Verification Failed</h1>
            <p className="text-xs text-rose-600">{errorMsg}</p>
          </>
        )}
      </div>
    </div>
  );
};
