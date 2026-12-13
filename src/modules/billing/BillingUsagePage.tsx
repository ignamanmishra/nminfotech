import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, ArrowLeft, Activity } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import { fetchUsageSummary, UsageSummary } from '@/services/saas/plansService';

export const BillingUsagePage: React.FC = () => {
  const { user } = useAuth();
  const [usage, setUsage] = useState<UsageSummary>({
    aiCreditsUsed: 0,
    postsPublished: 0,
    workflowsActive: 0,
    usersCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchUsageSummary(user?.organizationId).then((res) => {
      setUsage(res);
      setLoading(false);
    });
  }, [user?.organizationId]);

  return (
    <PageContainer
      title="Usage & AI Credit Ledger"
      subtitle="Monthly metered consumption across AI Studio, scheduled publishing, workflows, and seats"
      actions={
        <Link
          to="/subscription"
          className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Subscription
        </Link>
      }
    >
      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading usage ledger...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'AI Credits Used', value: usage.aiCreditsUsed.toLocaleString('en-IN'), icon: Coins },
            { label: 'Posts Published', value: usage.postsPublished.toLocaleString('en-IN'), icon: Activity },
            { label: 'Active Workflows', value: usage.workflowsActive.toLocaleString('en-IN'), icon: Activity },
            { label: 'Team Seats', value: Math.max(1, usage.usersCount).toLocaleString('en-IN'), icon: Activity },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>{item.label}</span>
                  <Icon className="w-4 h-4 text-[#5B5BF6]" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono">{item.value}</div>
              </div>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
};
