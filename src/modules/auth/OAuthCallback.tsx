import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/services/supabase/client';

/**
 * Universal OAuth Callback Handler for Popup & Redirect Flows
 * Verifies CSRF `state`, relays authorization to parent window or exchanges code via `oauth-callback` Edge Function.
 * Never persists OAuth access tokens to browser localStorage.
 */
export const OAuthCallback: React.FC = () => {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorDetails, setErrorDetails] = useState<string>('');

  useEffect(() => {
    const processCallback = async () => {
      try {
        const hash = window.location.hash.substring(1);
        const search = window.location.search.substring(1);
        const params = new URLSearchParams(hash || search);

        const accessToken = params.get('access_token');
        const code = params.get('code');
        const error = params.get('error') || params.get('error_description');
        const state = params.get('state');
        const expectedState = sessionStorage.getItem('nm_oauth_state');

        if (expectedState && state !== expectedState) {
          setStatus('error');
          setErrorDetails('OAuth CSRF state mismatch. Please retry connecting your account.');
          return;
        }
        sessionStorage.removeItem('nm_oauth_state');

        if (error) {
          setStatus('error');
          setErrorDetails(error);
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_ERROR', error, state }, window.location.origin);
          }
          return;
        }

        if (code) {
          const { error: fnError } = await supabase.functions.invoke('oauth-callback', {
            body: { code, state },
          });
          if (fnError) {
            setStatus('error');
            setErrorDetails(fnError.message || 'Server-side OAuth code exchange failed.');
            return;
          }
          setStatus('success');
          setTimeout(() => {
            window.location.href = '/integrations';
          }, 1000);
          return;
        }

        if (accessToken) {
          setStatus('success');
          if (window.opener) {
            window.opener.postMessage(
              {
                type: 'OAUTH_SUCCESS',
                provider: 'facebook',
                accessToken,
                state,
              },
              window.location.origin
            );
            setTimeout(() => {
              window.close();
            }, 800);
          } else {
            setTimeout(() => {
              window.location.href = '/integrations';
            }, 1000);
          }
        } else {
          setStatus('error');
          setErrorDetails('No authorization code or token received from provider.');
        }
      } catch (err: unknown) {
        setStatus('error');
        const msg = err instanceof Error ? err.message : 'Unknown authorization error';
        setErrorDetails(msg);
      }
    };

    void processCallback();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-full max-w-sm bg-slate-850 p-6 rounded-3xl border border-slate-700/60 shadow-2xl space-y-4">
        {status === 'processing' && (
          <>
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center animate-spin">
              <ShieldCheck size={28} />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100">
              Completing Secure Authorization...
            </h2>
            <p className="text-xs text-slate-400">
              Validating OAuth token with provider and returning to Command Center.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 size={28} />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              Authorization Successful!
            </h2>
            <p className="text-xs text-slate-300">
              Closing this window and returning to asset selection...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertCircle size={28} />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-rose-400">
              Authorization Failed
            </h2>
            <p className="text-xs text-slate-300">{errorDetails}</p>
            <button
              onClick={() => window.close()}
              className="mt-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Close Window
            </button>
          </>
        )}
      </div>
    </div>
  );
};
