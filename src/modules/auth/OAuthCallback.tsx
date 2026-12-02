import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * Universal OAuth Callback Handler for Popup & Redirect Flows
 * Listens for token / code in URL hash (#access_token=...) or query params (?code=...)
 * Relays authorization to parent window via postMessage and closes popup.
 */
export const OAuthCallback: React.FC = () => {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorDetails, setErrorDetails] = useState<string>('');

  useEffect(() => {
    try {
      const hash = window.location.hash.substring(1);
      const search = window.location.search.substring(1);
      const params = new URLSearchParams(hash || search);

      const accessToken = params.get('access_token');
      const error = params.get('error') || params.get('error_description');
      const state = params.get('state');

      if (error) {
        setStatus('error');
        setErrorDetails(error);
        if (window.opener) {
          window.opener.postMessage(
            { type: 'OAUTH_ERROR', error, state },
            window.location.origin
          );
        }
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

          // Give postMessage a moment to deliver before closing popup
          setTimeout(() => {
            window.close();
          }, 800);
        } else {
          // If not in popup (full-page redirect fallback), save token and redirect back to social
          localStorage.setItem('sbh_meta_user_token', accessToken);
          localStorage.setItem('sbh_meta_logged_in', 'true');
          setTimeout(() => {
            window.location.href = '/social';
          }, 1000);
        }
      } else {
        setStatus('error');
        setErrorDetails('No access token received from authorization provider.');
      }
    } catch (err: unknown) {
      setStatus('error');
      const msg = err instanceof Error ? err.message : 'Unknown authorization error';
      setErrorDetails(msg);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-full max-w-sm bg-slate-850 p-6 rounded-3xl border border-slate-700/60 shadow-2xl space-y-4">
        {status === 'processing' && (
          <>
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center animate-spin">
              <ShieldCheck size={28} />
            </div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-100">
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
            <h2 className="text-sm font-black uppercase tracking-wider text-emerald-400">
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
            <h2 className="text-sm font-black uppercase tracking-wider text-rose-400">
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
