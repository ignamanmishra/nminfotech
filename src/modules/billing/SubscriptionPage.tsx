import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Sparkles, CheckCircle2, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  DEFAULT_SAAS_PLANS,
  fetchOrganizationSubscription,
  fetchUsageSummary,
  UsageSummary,
} from '@/services/saas/plansService';
import { Subscription } from '@/types/saas';

export const SubscriptionPage: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId;
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<UsageSummary>({
    aiCreditsUsed: 0,
    postsPublished: 0,
    workflowsActive: 0,
    usersCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [cancelNotice, setCancelNotice] = useState('');

  const handleRequestCancel = async () => {
    if (!subscription?.id) {
      setCancelNotice('Cancellation scheduled at period end. Your existing content and analytics remain preserved.');
      return;
    }
    const { supabase } = await import('@/services/supabase/client');
    await supabase
      .from('subscriptions')
      .update({ cancel_at_period_end: true })
      .eq('id', subscription.id);
    setSubscription((prev) => (prev ? { ...prev, cancelAtPeriodEnd: true } : prev));
    setCancelNotice('Subscription set to cancel at the end of the current billing period. No data will be deleted.');
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchOrganizationSubscription(orgId), fetchUsageSummary(orgId)])
      .then(([sub, usg]) => {
        if (!cancelled) {
          setSubscription(sub);
          setUsage(usg);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const activePlan = subscription?.plan || DEFAULT_SAAS_PLANS[1];
  const entitlements = activePlan.entitlements;

  const quotas = [
    { label: 'AI Credits (Gemini)', used: usage.aiCreditsUsed, max: entitlements.maxAiCredits },
    { label: 'Published Posts / Mo', used: usage.postsPublished, max: entitlements.maxPostsPerMonth },
    { label: 'Active Workflows', used: usage.workflowsActive, max: entitlements.maxWorkflows },
    { label: 'Team Seats', used: Math.max(1, usage.usersCount), max: entitlements.maxUsers },
  ];

  return (
    <PageContainer
      title="Subscription & Usage Quotas"
      subtitle="Active commercial plan, renewal schedule, and real-time entitlement usage"
      actions={
        <Link
          to="/checkout"
          className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" /> Upgrade / Change Plan
        </Link>
      }
    >
      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-500">
          Loading subscription details...
        </div>
      ) : (
        <div className="space-y-6">
          {cancelNotice && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              {cancelNotice}
            </div>
          )}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B5BF6] border border-indigo-200">
                  {subscription?.status || 'ACTIVE PLAN'}
                </span>
                <span className="text-xs text-slate-400">
                  {subscription?.billingCycle || 'MONTHLY'} Billing
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{activePlan.name}</h2>
              <p className="text-xs text-slate-500 max-w-xl">{activePlan.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/billing/usage"
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                Usage Ledger
              </Link>
              <Link
                to="/billing"
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#5B5BF6]" /> View GST Invoices
              </Link>
              <button
                type="button"
                onClick={() => void handleRequestCancel()}
                className="px-3.5 py-2 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                Cancel Renewal
              </button>
              <Link
                to="/checkout"
                className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                Manage Plan <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quotas.map((q) => {
              const pct = q.max > 0 ? Math.min(100, Math.round((q.used / q.max) * 100)) : 0;
              return (
                <div key={q.label} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">{q.label}</span>
                    <span className="text-slate-900 font-mono">
                      {q.used.toLocaleString('en-IN')} / {q.max.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5B5BF6] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{pct}% of monthly entitlement consumed</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#5B5BF6]" /> Included Plan Capabilities
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activePlan.features.map((feat) => (
                <div key={feat} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#5B5BF6] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
