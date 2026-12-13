import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/services/supabase/client';

const STEPS = [
  'Company Profile',
  'Workspace & Brand',
  'Invite Team',
  'Connect Channels',
  'Primary Goals',
  'Plan & Limits',
  'First Action',
];

export const OnboardingWizard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);

  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('India');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [currency, setCurrency] = useState('INR');
  const [website, setWebsite] = useState('');

  const [brandTone, setBrandTone] = useState('Professional & Empathetic');
  const [primaryColor, setPrimaryColor] = useState('#5B5BF6');
  const [inviteEmail, setInviteEmail] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['publishing', 'analytics']);
  const [saving, setSaving] = useState(false);

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const handleComplete = async (targetRoute: string) => {
    setSaving(true);
    if (user?.organizationId && /^[0-9a-f-]{36}$/i.test(user.organizationId)) {
      await supabase
        .from('organizations')
        .update({
          ...(companyName.trim() ? { name: companyName.trim() } : {}),
          settings: {
            onboardingCompleted: true,
            country,
            timezone,
            currency,
            website,
            brandTone,
            primaryColor,
            goals: selectedGoals,
          },
        })
        .eq('id', user.organizationId);
    }
    setSaving(false);
    navigate(targetRoute, { replace: true });
  };

  return (
    <PageContainer
      title="Organization Onboarding Wizard"
      subtitle={`Step ${step + 1} of ${STEPS.length} — ${STEPS[step]}`}
    >
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              idx === step
                ? 'bg-[#5B5BF6] text-white'
                : idx < step
                ? 'bg-[#EEF0FF] text-[#5B5BF6]'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {idx < step && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>{idx + 1}. {label}</span>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-2xl space-y-5">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">1. Company Profile</h2>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company Name"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="h-10 px-3 rounded-xl border border-slate-200 text-sm" />
              <input type="text" value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="Timezone" className="h-10 px-3 rounded-xl border border-slate-200 text-sm" />
              <input type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Currency" className="h-10 px-3 rounded-xl border border-slate-200 text-sm" />
            </div>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Website URL (optional)"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">2. Workspace & Brand Voice</h2>
            <input
              type="text"
              value={brandTone}
              onChange={(e) => setBrandTone(e.target.value)}
              placeholder="Brand Tone of Voice"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-700">Brand Primary Color:</label>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-9 w-16 rounded border border-slate-200" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">3. Invite Teammates</h2>
            <p className="text-xs text-slate-500">You can invite teammates now or manage seats anytime under Team &amp; Seats.</p>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@company.com (optional)"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">4. Connect Channels (Optional)</h2>
            <p className="text-xs text-slate-600">
              Connect Meta Ads, Instagram, Facebook, YouTube, Google Business Profile, or WhatsApp from the Integration Center. You can skip this step without blocking access.
            </p>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">5. Select Primary Goals</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {['publishing', 'engagement', 'analytics', 'leads', 'automation', 'ai_studio'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGoal(g)}
                  className={`p-3 rounded-xl border text-xs font-semibold capitalize cursor-pointer ${
                    selectedGoals.includes(g)
                      ? 'bg-[#EEF0FF] border-[#5B5BF6] text-[#5B5BF6]'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {g.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">6. Plan & Entitlements</h2>
            <p className="text-xs text-slate-600">
              Review or upgrade your commercial plan and GST billing details anytime under Subscription &amp; Plan.
            </p>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#5B5BF6]" /> 7. Choose Your First Action
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleComplete('/publishing')}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#5B5BF6] text-left cursor-pointer"
              >
                <div className="text-sm font-bold text-slate-900">Draft First Social Post</div>
                <div className="text-xs text-slate-500 mt-1">Open Content Studio</div>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleComplete('/integrations')}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#5B5BF6] text-left cursor-pointer"
              >
                <div className="text-sm font-bold text-slate-900">Connect Channels</div>
                <div className="text-xs text-slate-500 mt-1">Open Integration Center</div>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleComplete('/automation/builder/new')}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#5B5BF6] text-left cursor-pointer"
              >
                <div className="text-sm font-bold text-slate-900">Build Workflow</div>
                <div className="text-xs text-slate-500 mt-1">Open Automation Cloud</div>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleComplete('/dashboard')}
                className="p-4 rounded-xl bg-[#5B5BF6] text-white text-left cursor-pointer"
              >
                <div className="text-sm font-bold">Go to Dashboard</div>
                <div className="text-xs text-white/80 mt-1">Finish onboarding</div>
              </button>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          {step < STEPS.length - 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="h-10 px-5 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Continue</span> <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </PageContainer>
  );
};
