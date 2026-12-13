import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, Building2, Car, Check, GraduationCap, HeartPulse, Home, Hotel, Mail, MapPin, Phone,
  Scissors, ShoppingBag, Store, User, Utensils, type LucideIcon,
} from 'lucide-react';
import { Field, PasswordField, StrengthMeter } from '@/components/public/AuthFields';
import { PRICE_SUMMARY } from '@/modules/public/content/site';
import { RegisterErrors, RegisterForm, STEP_TITLES, monthlyPrice, planFor, yearlySaving } from './validation';

export interface StepProps {
  form: RegisterForm;
  errors: RegisterErrors;
  set: <K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) => void;
}

const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export const Progress: React.FC<{ step: number; onJump: (step: number) => void }> = ({ step, onJump }) => (
  <div>
    <ol className="flex items-center gap-1.5 sm:gap-3" aria-label="Registration progress">
      {STEP_TITLES.map((title, i) => {
        const done = i < step;
        const active = i === step;
        return (
          <li key={title} className="flex-1">
            <button
              type="button"
              disabled={!done}
              onClick={() => onJump(i)}
              aria-current={active ? 'step' : undefined}
              className={`w-full flex flex-col sm:flex-row items-center gap-1 sm:gap-2 ${done ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[13px] font-bold ${
                  done
                    ? 'bg-emerald-500 text-white'
                    : active
                      ? 'bg-gradient-to-br from-[#5B5BF6] to-[#EC4899] text-white ring-4 ring-indigo-100'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {done ? <Check className="w-4 h-4" /> : i + 1}
              </span>
              <span className={`text-[11px] sm:text-[13px] font-bold ${active ? 'text-slate-900' : 'text-slate-400'}`}>{title}</span>
            </button>
          </li>
        );
      })}
    </ol>
    <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899] transition-transform duration-300"
        style={{ transform: `scaleX(${(step + 1) / STEP_TITLES.length})` }}
      />
    </div>
  </div>
);

const BUSINESS_TYPES: { value: string; label: string; icon: LucideIcon; tone: string }[] = [
  { value: 'Healthcare & Clinics', label: 'Hospital / Clinic', icon: HeartPulse, tone: 'text-teal-600 bg-teal-50' },
  { value: 'Salon & Spa', label: 'Salon / Spa', icon: Scissors, tone: 'text-pink-600 bg-pink-50' },
  { value: 'Hospitality & Restaurants', label: 'Restaurant', icon: Utensils, tone: 'text-amber-600 bg-amber-50' },
  { value: 'Hotel & Resort', label: 'Hotel', icon: Hotel, tone: 'text-sky-600 bg-sky-50' },
  { value: 'Education & EdTech', label: 'Education', icon: GraduationCap, tone: 'text-indigo-600 bg-indigo-50' },
  { value: 'Real Estate', label: 'Real Estate', icon: Home, tone: 'text-emerald-600 bg-emerald-50' },
  { value: 'Retail & E-commerce', label: 'Retail', icon: ShoppingBag, tone: 'text-rose-600 bg-rose-50' },
  { value: 'Automobile', label: 'Automobile', icon: Car, tone: 'text-blue-600 bg-blue-50' },
  { value: 'Marketing Agency', label: 'Agency', icon: Briefcase, tone: 'text-violet-600 bg-violet-50' },
  { value: 'Other Business', label: 'Other', icon: Store, tone: 'text-slate-600 bg-slate-100' },
];

export const CompanyStep: React.FC<StepProps> = ({ form, errors, set }) => (
  <div className="space-y-5">
    <Field
      label="Company name *"
      icon={Building2}
      autoFocus
      autoComplete="organization"
      maxLength={120}
      placeholder="e.g. Sunrise Hospital"
      value={form.companyName}
      onChange={(v) => set('companyName', v)}
      error={errors.companyName}
    />

    <fieldset>
      <legend className="text-[13px] font-bold text-slate-700 mb-2">Business type *</legend>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {BUSINESS_TYPES.map(({ value, label, icon: Icon, tone }) => {
          const selected = form.industry === value;
          return (
            <label
              key={value}
              className={`relative flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-center cursor-pointer transition-transform hover:-translate-y-0.5 focus-within:ring-4 focus-within:ring-indigo-100 ${
                selected ? 'border-[#5B5BF6] bg-indigo-50/70' : 'border-slate-100 bg-white'
              }`}
            >
              <input type="radio" name="industry" value={value} checked={selected} onChange={() => set('industry', value)} className="sr-only" />
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${tone}`}>
                <Icon className="w-5 h-5" />
              </span>
              <span className="text-[12px] font-bold text-slate-700">{label}</span>
              {selected && <Check className="auth-pop absolute top-1.5 right-1.5 w-4 h-4 text-[#5B5BF6]" />}
            </label>
          );
        })}
      </div>
      {errors.industry && <p className="mt-2 text-[12px] font-semibold text-rose-600">{errors.industry}</p>}
    </fieldset>

    <div className="grid sm:grid-cols-2 gap-4">
      <Field
        label="City"
        icon={MapPin}
        autoComplete="address-level2"
        maxLength={60}
        placeholder="e.g. Jaipur"
        value={form.city}
        onChange={(v) => set('city', v)}
      />
      <Field
        label="First branch / unit"
        icon={Store}
        maxLength={80}
        placeholder="e.g. Main Branch"
        value={form.unitName}
        onChange={(v) => set('unitName', v)}
        hint="You can add more branches later."
      />
    </div>
  </div>
);

export const OwnerStep: React.FC<StepProps> = ({ form, errors, set }) => (
  <div className="space-y-4">
    <div className="grid sm:grid-cols-2 gap-4">
      <Field
        label="Your full name *"
        icon={User}
        autoFocus
        autoComplete="name"
        maxLength={80}
        value={form.ownerName}
        onChange={(v) => set('ownerName', v)}
        error={errors.ownerName}
      />
      <Field
        label="Phone / WhatsApp"
        type="tel"
        icon={Phone}
        autoComplete="tel"
        maxLength={24}
        placeholder="+91 98765 43210"
        value={form.phone}
        onChange={(v) => set('phone', v)}
        error={errors.phone}
      />
    </div>
    <Field
      label="Business email *"
      type="email"
      icon={Mail}
      autoComplete="email"
      maxLength={120}
      placeholder="you@company.com"
      value={form.email}
      onChange={(v) => set('email', v)}
      error={errors.email}
      hint="You will sign in with this email."
    />
    <div className="grid sm:grid-cols-2 gap-4">
      <PasswordField
        label="Password *"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        value={form.password}
        onChange={(v) => set('password', v)}
        error={errors.password}
      />
      <PasswordField
        label="Confirm password *"
        autoComplete="new-password"
        placeholder="Type it again"
        value={form.confirmPassword}
        onChange={(v) => set('confirmPassword', v)}
        error={errors.confirmPassword}
        hint={form.confirmPassword && form.confirmPassword === form.password ? 'Passwords match.' : undefined}
      />
    </div>
    <StrengthMeter password={form.password} />
  </div>
);

const PLAN_STYLE: Record<string, { bar: string; ring: string; note: string }> = {
  STARTER: { bar: 'from-sky-500 to-cyan-500', ring: 'border-sky-500 bg-sky-50/60', note: 'One location' },
  PROFESSIONAL: { bar: 'from-[#5B5BF6] to-[#EC4899]', ring: 'border-[#5B5BF6] bg-indigo-50/60', note: 'Most popular' },
  BUSINESS: { bar: 'from-amber-500 to-rose-500', ring: 'border-amber-500 bg-amber-50/60', note: 'Groups' },
};

export const PlanStep: React.FC<StepProps> = ({ form, errors, set }) => (
  <div className="space-y-4">
    <div className="flex justify-center">
      <div className="inline-flex gap-1 rounded-2xl bg-slate-100 p-1" role="group" aria-label="Billing cycle">
        {(['MONTHLY', 'YEARLY'] as const).map((cycle) => (
          <button
            key={cycle}
            type="button"
            aria-pressed={form.billingCycle === cycle}
            onClick={() => set('billingCycle', cycle)}
            className={`h-9 px-5 rounded-xl text-[13px] font-bold cursor-pointer ${
              form.billingCycle === cycle ? 'bg-white text-[#5B5BF6] shadow' : 'text-slate-500'
            }`}
          >
            {cycle === 'MONTHLY' ? 'Monthly' : 'Yearly · save more'}
          </button>
        ))}
      </div>
    </div>

    <div className="grid md:grid-cols-3 gap-3">
      {PRICE_SUMMARY.map((plan) => {
        const selected = form.planCode === plan.code;
        const style = PLAN_STYLE[plan.code];
        return (
          <label
            key={plan.code}
            className={`relative block overflow-hidden rounded-3xl border-2 cursor-pointer transition-transform hover:-translate-y-1 focus-within:ring-4 focus-within:ring-indigo-100 ${
              selected ? style.ring : 'border-slate-100 bg-white'
            }`}
          >
            <input type="radio" name="plan" checked={selected} onChange={() => set('planCode', plan.code)} className="sr-only" />
            <span className={`block h-2 bg-gradient-to-r ${style.bar}`} />
            <span className="block p-4">
              <span className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{style.note}</span>
                {selected && (
                  <span className="auth-pop w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </span>
              <span className="block mt-1 text-[15px] font-bold text-slate-900">{plan.name}</span>
              <span className="block mt-2 text-3xl font-bold text-slate-900">
                {rupees(monthlyPrice(plan.code, form.billingCycle))}
                <span className="text-[12px] font-medium text-slate-500">/month</span>
              </span>
              <span className="block text-[12px] text-slate-500">
                {form.billingCycle === 'YEARLY' ? `${rupees(plan.yearly)} billed yearly` : 'Billed monthly'}
              </span>
              <span className="block mt-3 space-y-1.5 text-[12px] text-slate-700">
                {[
                  `${plan.users} team users`,
                  `${plan.accounts} connected accounts`,
                  `${plan.credits.toLocaleString('en-IN')} AI credits a month`,
                  'Review automation included',
                ].map((line) => (
                  <span key={line} className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600" /> {line}
                  </span>
                ))}
              </span>
            </span>
          </label>
        );
      })}
    </div>
    {errors.planCode && <p className="text-[12px] font-semibold text-rose-600">{errors.planCode}</p>}
    <p className="text-center text-[12px] text-slate-500">Nothing is charged now. Your registration is reviewed first.</p>
  </div>
);

const ReviewRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
    <dt className="text-[13px] text-slate-500">{label}</dt>
    <dd className="text-[13px] font-bold text-slate-900 text-right break-all">{value || '—'}</dd>
  </div>
);

export const ConfirmStep: React.FC<StepProps & { onEdit: (step: number) => void }> = ({ form, errors, set, onEdit }) => {
  const groups = [
    {
      title: 'Company',
      step: 0,
      rows: [['Name', form.companyName], ['Type', form.industry], ['City', form.city], ['First unit', form.unitName]],
    },
    { title: 'Owner', step: 1, rows: [['Name', form.ownerName], ['Email', form.email], ['Phone', form.phone]] },
    {
      title: 'Plan',
      step: 2,
      rows: [
        ['Plan', planFor(form.planCode).name],
        ['Price', `${rupees(monthlyPrice(form.planCode, form.billingCycle))} per month`],
        ['Billing', form.billingCycle === 'YEARLY' ? `Yearly, you save ${rupees(yearlySaving(form.planCode))}` : 'Monthly'],
      ],
    },
  ];

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <section key={group.title} className="rounded-2xl border border-indigo-100 bg-indigo-50/30 p-4">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#5B5BF6]">{group.title}</h3>
            <button type="button" onClick={() => onEdit(group.step)} className="text-[12px] font-bold text-slate-500 hover:text-[#5B5BF6] cursor-pointer">
              Edit
            </button>
          </div>
          <dl>
            {group.rows.map(([label, value]) => (
              <ReviewRow key={label} label={label} value={value} />
            ))}
          </dl>
        </section>
      ))}

      <label className="flex items-start gap-3 rounded-2xl border-2 border-slate-100 p-4 cursor-pointer">
        <input
          type="checkbox"
          checked={form.accepted}
          onChange={(e) => set('accepted', e.target.checked)}
          className="mt-0.5 w-5 h-5 accent-[#5B5BF6]"
        />
        <span className="text-[13px] text-slate-700">
          I accept the <Link to="/terms" target="_blank" className="font-bold text-[#5B5BF6] underline">Terms</Link> and{' '}
          <Link to="/privacy-policy" target="_blank" className="font-bold text-[#5B5BF6] underline">Privacy Policy</Link>.
        </span>
      </label>
      {errors.accepted && <p className="text-[12px] font-semibold text-rose-600">{errors.accepted}</p>}
    </div>
  );
};
