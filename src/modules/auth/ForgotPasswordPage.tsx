import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, KeyRound, Loader2, Lock, Mail, MailCheck, ShieldCheck } from 'lucide-react';
import { AuthShell, ShellPoint } from '@/components/public/AuthShell';
import { Field, Notice, PasswordField, StrengthMeter } from '@/components/public/AuthFields';
import { usePageMeta } from '@/components/public/usePageMeta';
import { endRecoverySession, requestPasswordCode, saveNewPassword, verifyPasswordCode } from '@/services/api/passwordReset';

type Step = 'email' | 'code' | 'password' | 'done';

const RESEND_SECONDS = 60;

const POINTS: ShellPoint[] = [
  { icon: Mail, title: 'Enter your email', text: 'The one you sign in with.' },
  { icon: KeyRound, title: 'Type the code', text: 'We email it from info@namanmishra.in.' },
  { icon: Lock, title: 'Set a new password', text: 'Other devices are signed out.' },
  { icon: ShieldCheck, title: 'Stay safe', text: 'Never share the code with anyone.' },
];

const VIEW: Record<Step, { title: string; icon: typeof Mail }> = {
  email: { title: 'Forgot your password?', icon: KeyRound },
  code: { title: 'Check your email', icon: MailCheck },
  password: { title: 'Choose a new password', icon: Lock },
  done: { title: 'Password changed', icon: Check },
};

const Submit: React.FC<{ busy: boolean; disabled?: boolean; children: React.ReactNode }> = ({ busy, disabled, children }) => (
  <button type="submit" disabled={busy || disabled} className="auth-primary w-full">
    {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{children} <ArrowRight className="w-4 h-4" /></>}
  </button>
);

export const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0);
  const recovering = useRef(false);

  usePageMeta({
    title: 'Forgot password',
    description: 'Reset your RIAVRA password with a one-time code sent to your email.',
    canonicalPath: '/forgot-password',
  });

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  // Leaving after the code but before saving a password must not leave the browser signed in.
  useEffect(
    () => () => {
      if (recovering.current) void endRecoverySession();
    },
    []
  );

  const run = async (action: () => Promise<{ success: boolean; error?: string }>, onSuccess: () => void) => {
    setBusy(true);
    setError('');
    const result = await action();
    setBusy(false);
    if (result.success) onSuccess();
    else setError(result.error || 'Please try again.');
  };

  const sendCode = () =>
    run(
      () => requestPasswordCode(email),
      () => {
        setCode('');
        setWait(RESEND_SECONDS);
        setStep('code');
      }
    );

  const onEmail = (e: React.FormEvent) => {
    e.preventDefault();
    void sendCode();
  };

  const onCode = (e: React.FormEvent) => {
    e.preventDefault();
    void run(
      () => verifyPasswordCode(email, code),
      () => {
        recovering.current = true;
        setStep('password');
      }
    );
  };

  const onPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    void run(
      () => saveNewPassword(password),
      () => {
        recovering.current = false;
        setStep('done');
      }
    );
  };

  const { title, icon: Icon } = VIEW[step];

  return (
    <AuthShell
      points={POINTS}
      heading={
        <>
          Get back in{' '}
          <span className="bg-gradient-to-r from-[#FDE68A] via-[#F9A8D4] to-[#67E8F9] bg-clip-text text-transparent">
            within a minute
          </span>
        </>
      }
    >
      <div key={step} className="auth-next">
        <span
          className={`auth-pop inline-flex w-14 h-14 rounded-2xl text-white items-center justify-center shadow-lg ${
            step === 'done' ? 'bg-gradient-to-br from-emerald-400 to-teal-600' : 'bg-gradient-to-br from-[#5B5BF6] to-[#EC4899]'
          }`}
        >
          <Icon className="w-7 h-7" />
        </span>
        <h2 className="mt-4 text-[24px] sm:text-[26px] font-bold text-slate-900">{title}</h2>
        <p className="mt-1 mb-5 text-[14px] text-slate-500 break-words">
          {step === 'email' && 'Enter your email and we will send you a one-time code.'}
          {step === 'code' && <>We sent a code to <strong>{email.trim()}</strong>. Also check spam.</>}
          {step === 'password' && 'The code is correct. Now set a new password.'}
          {step === 'done' && 'Sign in with your new password.'}
        </p>

        {error && (
          <div className="mb-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={onEmail} className="space-y-4">
            <Field label="Email" type="email" icon={Mail} required autoFocus autoComplete="email" placeholder="you@company.com" value={email} onChange={setEmail} />
            <Submit busy={busy}>Email me a code</Submit>
            {error.includes('not registered') && (
              <Link to="/register" className="block text-center text-[13px] font-bold text-pink-700">
                Register your company
              </Link>
            )}
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={onCode} className="space-y-4">
            <div>
              <label htmlFor="otp" className="block text-[13px] font-bold text-slate-700 mb-1.5">
                6-digit code from the email
              </label>
              <input
                id="otp"
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="auth-input text-center font-mono font-bold tracking-[0.5em]"
                style={{ height: '4rem', fontSize: '28px' }}
              />
            </div>
            <Submit busy={busy} disabled={code.length !== 6}>
              Verify code
            </Submit>
            <div className="flex items-center justify-between text-[13px]">
              <button type="button" onClick={() => { setStep('email'); setError(''); }} className="font-bold text-slate-500 cursor-pointer">
                Change email
              </button>
              <button type="button" disabled={wait > 0 || busy} onClick={() => void sendCode()} className="font-bold text-[#5B5BF6] disabled:text-slate-400 cursor-pointer disabled:cursor-default">
                {wait > 0 ? `Resend in ${wait}s` : 'Resend code'}
              </button>
            </div>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={onPassword} className="space-y-4">
            <PasswordField label="New password" autoFocus autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={setPassword} />
            <StrengthMeter password={password} />
            <PasswordField
              label="Confirm new password"
              autoComplete="new-password"
              placeholder="Type it again"
              value={confirm}
              onChange={setConfirm}
              hint={confirm && confirm === password ? 'Passwords match.' : undefined}
            />
            <Submit busy={busy}>Save new password</Submit>
          </form>
        )}

        {step === 'done' && (
          <Link to="/login" className="auth-primary w-full">
            Go to sign in <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {step !== 'done' && (
        <p className="mt-6 pt-4 border-t border-slate-100 text-center text-[13px] text-slate-500">
          Remembered it?{' '}
          <Link to="/login" className="font-bold text-[#5B5BF6]">
            Sign in
          </Link>
        </p>
      )}
    </AuthShell>
  );
};
