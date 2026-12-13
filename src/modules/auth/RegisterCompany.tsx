import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BellRing, Check, Loader2, MailCheck, ShieldCheck, Star, Zap } from 'lucide-react';
import { AuthShell, ShellPoint } from '@/components/public/AuthShell';
import { Notice } from '@/components/public/AuthFields';
import { usePageMeta } from '@/components/public/usePageMeta';
import { requestCompanyRegistration } from '@/services/api/leads';
import { CompanyStep, ConfirmStep, OwnerStep, PlanStep, Progress, StepProps } from './register/steps';
import {
  RegisterErrors,
  RegisterForm,
  STEP_TITLES,
  clearDraft,
  emptyForm,
  firstInvalidStep,
  loadDraft,
  monthlyPrice,
  planCodeFromParam,
  planFor,
  saveDraft,
  validateStep,
} from './register/validation';

const POINTS: ShellPoint[] = [
  { icon: Zap, title: 'Takes about two minutes', text: 'Four short steps. Nothing is charged now.' },
  { icon: ShieldCheck, title: 'Reviewed before activation', text: 'We check your details and email you.' },
  { icon: Star, title: 'Connect Google once', text: 'Your reviews then arrive on their own.' },
  { icon: BellRing, title: 'Automation included', text: 'Replies and complaint alerts, no extra charge.' },
];

const HEADINGS = [
  { title: 'Tell us about your company', text: 'This creates your own separate workspace.' },
  { title: 'Who will manage it?', text: 'The owner account can invite the rest of the team.' },
  { title: 'Pick your plan', text: 'You can change it later.' },
  { title: 'Check and submit', text: 'One last look before we receive it.' },
];

const Success: React.FC<{ form: RegisterForm }> = ({ form }) => (
  <div className="auth-rise text-center py-4">
    <span className="auth-pop w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30">
      <MailCheck className="w-10 h-10" />
    </span>
    <h2 className="mt-5 text-2xl font-bold text-slate-900">Thank you, {form.ownerName.split(' ')[0]}!</h2>
    <p className="mt-2 text-[14px] text-slate-600 max-w-md mx-auto">
      We received the registration of <strong>{form.companyName}</strong>. A confirmation is on its way to {form.email}.
    </p>
    <ol className="mt-6 space-y-2 text-left max-w-md mx-auto">
      {[
        ['Confirm your email', 'Open the confirmation link we send, also check spam.'],
        ['Approval', 'Your company is reviewed and activated.'],
        ['Sign in', 'Connect your Google Business Profile and start.'],
      ].map(([title, text], i) => (
        <li key={title} className="flex gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5">
          <span className="w-7 h-7 shrink-0 rounded-full bg-[#5B5BF6] text-white text-[13px] font-bold flex items-center justify-center">{i + 1}</span>
          <span>
            <span className="block text-[13px] font-bold text-slate-900">{title}</span>
            <span className="block text-[12px] text-slate-600">{text}</span>
          </span>
        </li>
      ))}
    </ol>
    <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
      <Link to="/login" className="auth-primary px-8">
        Go to sign in <ArrowRight className="w-4 h-4" />
      </Link>
      <Link to="/features" className="h-[3.1rem] px-6 rounded-2xl border-2 border-slate-100 text-[14px] font-bold text-slate-700 inline-flex items-center justify-center">
        Explore features
      </Link>
    </div>
  </div>
);

export const RegisterCompany: React.FC = () => {
  const [params] = useSearchParams();
  const [form, setForm] = useState<RegisterForm>(() => ({
    ...emptyForm(planCodeFromParam(params.get('plan')), params.get('cycle') === 'YEARLY' ? 'YEARLY' : 'MONTHLY'),
    ...loadDraft(),
    // A plan chosen on the pricing page wins over an older draft.
    ...(params.get('plan') ? { planCode: planCodeFromParam(params.get('plan')) } : {}),
  }));
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'next' | 'back'>('next');
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [failure, setFailure] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  usePageMeta({
    title: 'Register your company',
    description: 'Create your RIAVRA workspace in four short steps. Plans from ₹599 per month.',
    canonicalPath: '/register',
  });

  useEffect(() => {
    if (!done) saveDraft(form);
  }, [form, done]);

  const set: StepProps['set'] = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  const goTo = (target: number) => {
    setDirection(target > step ? 'next' : 'back');
    setStep(target);
    setErrors({});
    setFailure('');
    top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateStep(step, form);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    if (step < STEP_TITLES.length - 1) {
      goTo(step + 1);
      return;
    }
    // A restored draft has no password, so go back to whatever is still missing.
    const missing = firstInvalidStep(form);
    if (missing !== -1) {
      goTo(missing);
      setErrors(validateStep(missing, form));
      return;
    }

    setSubmitting(true);
    setFailure('');
    const result = await requestCompanyRegistration({
      company: form.companyName.trim(),
      industry: form.industry,
      name: form.ownerName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      planCode: form.planCode,
      billingCycle: form.billingCycle,
      message: [form.city && `City: ${form.city}`, form.unitName && `First unit: ${form.unitName}`].filter(Boolean).join('\n'),
    });
    setSubmitting(false);
    if (!result.success) {
      setFailure(result.error || 'Could not submit. Please try again.');
      return;
    }
    clearDraft();
    setDone(true);
  };

  const props: StepProps = { form, errors, set };
  const last = step === STEP_TITLES.length - 1;

  const summary = (
    <div className="mt-4 rounded-2xl bg-white text-slate-900 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Your selection</p>
      <p className="mt-1 text-[15px] font-bold truncate">{form.companyName || 'Your company'}</p>
      <p className="text-[13px] text-slate-600">{planFor(form.planCode).name}</p>
      <p className="mt-1 text-2xl font-bold text-[#5B5BF6]">
        ₹{monthlyPrice(form.planCode, form.billingCycle).toLocaleString('en-IN')}
        <span className="text-[12px] font-medium text-slate-500">/month</span>
      </p>
    </div>
  );

  return (
    <AuthShell
      wide
      points={POINTS}
      panel={summary}
      heading={
        <>
          Set up your workspace{' '}
          <span className="bg-gradient-to-r from-[#FDE68A] via-[#F9A8D4] to-[#67E8F9] bg-clip-text text-transparent">in four easy steps</span>
        </>
      }
    >
      <div ref={top} className="scroll-mt-6">
        {done ? (
          <Success form={form} />
        ) : (
          <>
            <Progress step={step} onJump={goTo} />
            <form onSubmit={handleSubmit} noValidate className="mt-6">
              <div key={step} className={direction === 'next' ? 'auth-next' : 'auth-back'}>
                <h2 className="text-[22px] sm:text-[26px] font-bold text-slate-900">{HEADINGS[step].title}</h2>
                <p className="mt-1 mb-5 text-[14px] text-slate-500">{HEADINGS[step].text}</p>
                {step === 0 && <CompanyStep {...props} />}
                {step === 1 && <OwnerStep {...props} />}
                {step === 2 && <PlanStep {...props} />}
                {step === 3 && <ConfirmStep {...props} onEdit={goTo} />}
              </div>

              {failure && (
                <div className="mt-4">
                  <Notice tone="error">{failure}</Notice>
                </div>
              )}

              {/* Stays within thumb reach on small screens. */}
              <div className="sticky bottom-0 -mx-5 sm:mx-0 px-5 sm:px-0 py-3 mt-5 bg-white/95 flex items-center gap-3">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => goTo(step - 1)}
                    className="h-[3.1rem] px-5 rounded-2xl border-2 border-slate-100 text-[14px] font-bold text-slate-600 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                )}
                <button type="submit" disabled={submitting} className="auth-primary flex-1">
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Submitting…
                    </>
                  ) : last ? (
                    <>
                      Submit registration <Check className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Continue <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <p className="mt-4 pt-4 border-t border-slate-100 text-center text-[13px] text-slate-500">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-[#5B5BF6]">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </AuthShell>
  );
};
