import React, { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, type LucideIcon } from 'lucide-react';
import { passwordScore } from '@/modules/auth/register/validation';

interface FieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  /** Link or note shown opposite the label. */
  aside?: React.ReactNode;
  action?: React.ReactNode;
}

export const Field: React.FC<FieldProps> = ({ label, value, onChange, icon: Icon, error, hint, aside, action, ...input }) => {
  const id = useId();
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="text-[13px] font-bold text-slate-700">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        {Icon && <Icon className="w-[18px] h-[18px] text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />}
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={`auth-input ${Icon ? 'has-icon' : ''} ${action ? 'has-action' : ''}`}
          {...input}
        />
        {action && <div className="absolute right-2 top-1/2 -translate-y-1/2">{action}</div>}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-[12px] ${error ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
};

type PasswordFieldProps = Omit<FieldProps, 'type' | 'action' | 'icon'>;

/** Password box with show/hide and a Caps Lock warning. */
export const PasswordField: React.FC<PasswordFieldProps> = ({ hint, ...props }) => {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const readCaps = (e: React.KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState('CapsLock'));

  return (
    <Field
      {...props}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      hint={capsLock ? 'Caps Lock is on.' : hint}
      onKeyUp={readCaps}
      onKeyDown={readCaps}
      onBlur={() => setCapsLock(false)}
      action={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
        >
          {visible ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
        </button>
      }
    />
  );
};

const LEVELS = [
  { label: 'Too short', bar: 'bg-slate-300', text: 'text-slate-500' },
  { label: 'Weak', bar: 'bg-rose-500', text: 'text-rose-600' },
  { label: 'Fair', bar: 'bg-amber-500', text: 'text-amber-600' },
  { label: 'Good', bar: 'bg-sky-500', text: 'text-sky-600' },
  { label: 'Strong', bar: 'bg-emerald-500', text: 'text-emerald-600' },
];

export const StrengthMeter: React.FC<{ password: string }> = ({ password }) => {
  if (!password) return null;
  const score = passwordScore(password);
  const level = LEVELS[score];
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex-1 grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={`h-1.5 rounded-full ${n <= score ? level.bar : 'bg-slate-200'}`} />
        ))}
      </div>
      <span className={`text-[12px] font-bold ${level.text}`}>{level.label}</span>
    </div>
  );
};

export const Notice: React.FC<{ tone: 'error' | 'success'; children: React.ReactNode }> = ({ tone, children }) => (
  <div
    role={tone === 'error' ? 'alert' : 'status'}
    className={`auth-shake flex items-start gap-2.5 rounded-2xl border p-3.5 text-[13px] font-semibold ${
      tone === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
    }`}
  >
    {tone === 'error' ? <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
    <span>{children}</span>
  </div>
);
