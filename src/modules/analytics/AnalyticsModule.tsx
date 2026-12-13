import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  DollarSign,
  Users,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { useBusiness } from '@/contexts/BusinessContext';
import { fetchMetaAds } from '@/services/integrations/meta';
import { getIntegrationConnections } from '@/services/saas/connectionStatusService';
import { fetchDailyMetricSnapshots, DailyMetricSnapshot } from '@/services/saas/directorDashboardService';
import { supabase } from '@/services/supabase/client';
import { MetaAd } from '@/types/meta';
import { PageHero } from '@/components/ui/PageHero';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const AnalyticsModule: React.FC = () => {
  const { user } = useAuth();
  const { businesses, selectedBusinessId } = useBusiness();
  const orgId = user?.organizationId || 'default';

  const [metaAds, setMetaAds] = useState<MetaAd[]>([]);
  const [snapshots, setSnapshots] = useState<DailyMetricSnapshot[]>([]);
  const [reviewStats, setReviewStats] = useState<{ count: number; avgRating: string }>({
    count: 0,
    avgRating: '0.00',
  });
  const [connectedChannelsCount, setConnectedChannelsCount] = useState<{ fb: number; yt: number }>({
    fb: 0,
    yt: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const targetBiz = selectedBusinessId === 'all' ? undefined : selectedBusinessId;
      const [ads, snaps, connections] = await Promise.all([
        fetchMetaAds(targetBiz, orgId),
        fetchDailyMetricSnapshots(orgId, targetBiz, 30),
        getIntegrationConnections(orgId),
      ]);

      setMetaAds(Array.isArray(ads) ? ads : []);
      setSnapshots(Array.isArray(snaps) ? snaps : []);

      const fbAssets = connections
        .filter((c) => c.provider === 'facebook' && (c.status === 'CONNECTED' || c.status === 'ACTIVE'))
        .reduce((acc, c) => acc + Math.max(1, c.selectedAssets.length), 0);
      const ytAssets = connections
        .filter((c) => c.provider === 'youtube' && (c.status === 'CONNECTED' || c.status === 'ACTIVE'))
        .reduce((acc, c) => acc + Math.max(1, c.selectedAssets.length), 0);
      setConnectedChannelsCount({ fb: fbAssets, yt: ytAssets });

      let revQuery = supabase.from('reviews').select('rating');
      if (targetBiz && UUID_REGEX.test(targetBiz)) {
        revQuery = revQuery.eq('business_id', targetBiz);
      }
      const { data: revRows } = await revQuery;
      if (Array.isArray(revRows) && revRows.length > 0) {
        const sum = revRows.reduce((s: number, r: any) => s + (Number(r.rating) || 0), 0);
        setReviewStats({
          count: revRows.length,
          avgRating: (sum / revRows.length).toFixed(2),
        });
      } else {
        setReviewStats({ count: 0, avgRating: '0.00' });
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBusinessId, orgId]);

  const totalSpend = metaAds.reduce((s, a) => s + (a.amountSpent || 0), 0);
  const totalLeads = metaAds.reduce((s, a) => s + (a.leadsCount || 0), 0);
  const avgCpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  const totalAudience = snapshots.reduce((s, snap) => s + (snap.reach || snap.impressions || 0), 0);

  // Unit-wise breakdown chart data from connected Meta Ads & Units
  const unitChartData = useMemo(() => {
    if (businesses.length === 0) {
      return [{ unit: 'No Units', spend: 0, leads: 0 }];
    }
    return businesses.map((b) => {
      const unitAds = metaAds.filter((a) => a.businessId === b.id);
      return {
        unit: b.name.length > 14 ? `${b.name.slice(0, 14)}…` : b.name,
        spend: unitAds.reduce((s, a) => s + (a.amountSpent || 0), 0),
        leads: unitAds.reduce((s, a) => s + (a.leadsCount || 0), 0),
      };
    });
  }, [businesses, metaAds]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHero
        eyebrow={loading ? 'Syncing…' : 'Live Meta & GMB data'}
        icon={<BarChart3 className="w-7 h-7" />}
        title={<>Cross-Channel Marketing Analytics & ROI</>}
        subtitle={<>Real unit-wise Meta Ads spend, verified leads, CPL, and Google reputation metrics (0 dummy numbers).</>}
      />

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button
            onClick={() => void loadAnalytics()}
            className="px-3 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 font-bold hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Vibrant Colourful Matrix KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Meta Ad Spend</span>
            <DollarSign size={18} />
          </div>
          <div className="text-2xl font-bold tracking-tight mb-1">₹{totalSpend.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-semibold text-white/85">
            {metaAds.length > 0 ? `Across ${metaAds.length} campaign(s)` : 'Connect Meta Ads to sync live spend'}
          </div>
        </div>

        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Verified Meta Leads</span>
            <Users size={18} />
          </div>
          <div className="text-2xl font-bold tracking-tight mb-1">{totalLeads.toLocaleString('en-IN')} Leads</div>
          <div className="text-[11px] font-semibold text-white/85">
            Avg CPL: ₹{avgCpl.toLocaleString('en-IN')} per lead
          </div>
        </div>

        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Connected Audience</span>
            <ArrowUpRight size={18} />
          </div>
          <div className="text-2xl font-bold tracking-tight mb-1">{totalAudience.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-semibold text-white/85">
            {connectedChannelsCount.fb} FB Page(s) • {connectedChannelsCount.yt} YT Channel(s)
          </div>
        </div>

        <div className="gradient-mint-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Google Reputation Score</span>
            <Star size={18} />
          </div>
          <div className="text-2xl font-bold tracking-tight mb-1">{reviewStats.avgRating} ★</div>
          <div className="text-[11px] font-semibold text-white/85">
            {reviewStats.count} Live Synced Reviews
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Unit-Wise Spend Chart */}
        <div className="fluent-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Unit-Wise Meta Ads Spend (₹)
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Live spend distributed across your company's active workspace units.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={unitChartData}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B5BF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#5B5BF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFF1F7" />
                <XAxis dataKey="unit" stroke="#8a92a6" fontSize={11} />
                <YAxis stroke="#8a92a6" fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#5B5BF6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSpend)"
                  name="Spend (₹)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Unit-Wise Leads Bar Chart */}
        <div className="fluent-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Unit-Wise Leads Generated
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Verified leads captured per unit from connected Meta Ads.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFF1F7" />
                <XAxis dataKey="unit" stroke="#8a92a6" fontSize={11} />
                <YAxis stroke="#8a92a6" fontSize={11} />
                <Tooltip />
                <Bar dataKey="leads" fill="#f97316" radius={[6, 6, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
