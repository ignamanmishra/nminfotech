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
import { MetaAd } from '@/types/meta';

export const AnalyticsModule: React.FC = () => {
  const { user } = useAuth();
  const { businesses, selectedBusinessId } = useBusiness();
  const orgId = user?.organizationId || 'default';

  const [metaAds, setMetaAds] = useState<MetaAd[]>([]);
  const [loading, setLoading] = useState(false);

  const hasMetaToken = Boolean(localStorage.getItem(`nm_meta_token_${orgId}`));

  useEffect(() => {
    if (!hasMetaToken) {
      setMetaAds([]);
      return;
    }
    setLoading(true);
    fetchMetaAds(selectedBusinessId)
      .then((ads) => setMetaAds(ads || []))
      .catch(() => setMetaAds([]))
      .finally(() => setLoading(false));
  }, [hasMetaToken, selectedBusinessId, orgId]);

  const gmbReviews = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(`nm_gmb_reviews_${orgId}`) || '[]');
    } catch {
      return [];
    }
  }, [orgId]);

  const ytChannels = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(`nm_youtube_channels_${orgId}`) || '[]');
    } catch {
      return [];
    }
  }, [orgId]);

  const fbPages = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(`nm_facebook_pages_${orgId}`) || '[]');
    } catch {
      return [];
    }
  }, [orgId]);

  const totalSpend = metaAds.reduce((s, a) => s + (a.amountSpent || 0), 0);
  const totalLeads = metaAds.reduce((s, a) => s + (a.leadsCount || 0), 0);
  const avgCpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  const avgRating =
    gmbReviews.length > 0
      ? (gmbReviews.reduce((s: number, r: any) => s + (r.starRating || 5), 0) / gmbReviews.length).toFixed(2)
      : '0.00';

  const totalAudience =
    fbPages.reduce((s: number, p: any) => s + (p.fanCount || 0), 0) +
    ytChannels.reduce((s: number, c: any) => s + (c.subscriberCount || 0), 0);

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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-emerald-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-orange-500 text-white flex items-center justify-center shadow-md">
            <BarChart3 size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Cross-Channel Marketing Analytics & ROI
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                {loading ? 'SYNCING...' : 'LIVE META & GMB DATA'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Real unit-wise Meta Ads spend, verified leads, CPL, and Google reputation metrics (0 dummy numbers).
            </p>
          </div>
        </div>
      </div>

      {/* Vibrant Colourful Matrix KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Meta Ad Spend</span>
            <DollarSign size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">₹{totalSpend.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-semibold text-white/85">
            {hasMetaToken ? `Across ${metaAds.length} campaign(s)` : 'Connect Meta Ads to sync live spend'}
          </div>
        </div>

        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Verified Meta Leads</span>
            <Users size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">{totalLeads.toLocaleString('en-IN')} Leads</div>
          <div className="text-[11px] font-semibold text-white/85">
            Avg CPL: ₹{avgCpl.toLocaleString('en-IN')} per lead
          </div>
        </div>

        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Connected Audience</span>
            <ArrowUpRight size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">{totalAudience.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-semibold text-white/85">
            {fbPages.length} FB Page(s) • {ytChannels.length} YT Channel(s)
          </div>
        </div>

        <div className="gradient-mint-card rounded-2xl p-5 text-white shadow-md fluent-card-hover">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Google Reputation Score</span>
            <Star size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">{avgRating} ★</div>
          <div className="text-[11px] font-semibold text-white/85">
            {gmbReviews.length} Live Synced Reviews
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Unit-Wise Spend Chart */}
        <div className="fluent-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-slate-900 tracking-tight">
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
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f1f8" />
                <XAxis dataKey="unit" stroke="#8a92a6" fontSize={11} />
                <YAxis stroke="#8a92a6" fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#10b981"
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
              <h2 className="text-sm font-black text-slate-900 tracking-tight">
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
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f1f8" />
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
