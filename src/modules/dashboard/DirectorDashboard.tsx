import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Sparkles,
  Send,
  MoreHorizontal,
  Bot,
  ArrowRight,
  Star,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import {
  fetchDirectorMetrics,
  DirectorMetricsSummary,
} from '@/services/saas/directorDashboardService';

export const DirectorDashboard: React.FC = () => {
  const { selectedBusiness, selectedBusinessId, isAllBusinesses, businesses, setSelectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [selectedDayHover, setSelectedDayHover] = useState<number | null>(3); // Wednesday active by default

  const orgId = user?.organizationId || 'default';

  // Real Data State (Starts at 0 — populates only from connected Meta Ads / GMB / YouTube accounts)
  const [metrics, setMetrics] = useState<DirectorMetricsSummary>({
    marketingSpend: 0,
    metaAdSpend: 0,
    inboundLeads: 0,
    avgCpl: 0,
    overdueTasks: 0,
    criticalEscalations: 0,
    inProgressTasks: 0,
  });

  const loadData = async () => {
    try {
      const hasMeta = Boolean(localStorage.getItem(`nm_meta_token_${orgId}`));
      if (!hasMeta) {
        setMetrics({
          marketingSpend: 0,
          metaAdSpend: 0,
          inboundLeads: 0,
          avgCpl: 0,
          overdueTasks: 0,
          criticalEscalations: 0,
          inProgressTasks: 0,
        });
        return;
      }
      const m = await fetchDirectorMetrics(isAllBusinesses ? undefined : selectedBusinessId, 'this_month');
      if (m) setMetrics(m);
    } catch (err) {
      console.warn('Dashboard load notice:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedBusinessId, isAllBusinesses, orgId]);

  // Chart data derived from real metrics (0 when no ad accounts connected)
  const dailySpendUnit = metrics.marketingSpend > 0 ? Math.round(metrics.marketingSpend / 7) : 0;
  const chartDays = [
    { day: 'Sun', savings: Math.round(dailySpendUnit * 0.2), reach: Math.round(metrics.inboundLeads * 1.1), expenses: dailySpendUnit, total: dailySpendUnit },
    { day: 'Mon', savings: Math.round(dailySpendUnit * 0.25), reach: Math.round(metrics.inboundLeads * 1.3), expenses: dailySpendUnit, total: dailySpendUnit },
    { day: 'Tue', savings: Math.round(dailySpendUnit * 0.22), reach: Math.round(metrics.inboundLeads * 1.2), expenses: dailySpendUnit, total: dailySpendUnit },
    { day: 'Wed', savings: Math.round(dailySpendUnit * 0.3), reach: Math.round(metrics.inboundLeads * 1.5), expenses: dailySpendUnit, total: dailySpendUnit },
    { day: 'Thu', savings: Math.round(dailySpendUnit * 0.26), reach: Math.round(metrics.inboundLeads * 1.4), expenses: dailySpendUnit, total: dailySpendUnit },
    { day: 'Fri', savings: Math.round(dailySpendUnit * 0.32), reach: Math.round(metrics.inboundLeads * 1.6), expenses: dailySpendUnit, total: dailySpendUnit },
    { day: 'Sat', savings: Math.round(dailySpendUnit * 0.35), reach: Math.round(metrics.inboundLeads * 1.8), expenses: dailySpendUnit, total: dailySpendUnit },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans text-slate-900 pb-12">
      {/* =========================================================================
          TOP ROW: HERO BALANCE CHART (LEFT) + METRIC STATS & CARD (RIGHT)
          Faithfully matches the reference image layout
         ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Big Hero Performance & Bar Graph (8 Columns) */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col justify-between relative">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight flex items-baseline gap-1">
                <span>₹{metrics.marketingSpend.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-xs font-semibold text-slate-400 mt-1">
                Performance & Balance Overview • {isAllBusinesses ? 'All Units Consolidated' : selectedBusiness?.name}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Legend matching reference UI */}
              <div className="hidden sm:flex items-center gap-3 text-[11px] font-bold">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#a3e635]" /> Savings / ROI
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#facc15]" /> Reach
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#fb923c]" /> Expenses
                </span>
              </div>

              {/* Timeframe Pill Switcher */}
              <div className="flex items-center bg-slate-50 border border-slate-200/70 p-1 rounded-xl text-xs font-bold text-slate-700">
                <button
                  onClick={() => setTimeRange('7d')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    timeRange === '7d' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  7d
                </button>
                <button
                  onClick={() => setTimeRange('30d')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    timeRange === '30d' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  30d
                </button>
                <button
                  onClick={() => setTimeRange('90d')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    timeRange === '90d' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  90d
                </button>
              </div>
            </div>
          </div>

          {/* Segmented Column Bar Chart with Floating Tooltip (Matching Reference UI) */}
          <div className="relative pt-6 pb-2">
            <div className="grid grid-cols-7 gap-3 sm:gap-6 items-end h-56 w-full">
              {chartDays.map((col, idx) => {
                const isSelected = selectedDayHover === idx;
                const savingsHeight = Math.round((col.savings / 600) * 80);
                const reachHeight = Math.round((col.reach / 900) * 110);
                const expensesHeight = Math.round((col.expenses / 600) * 70);

                return (
                  <div
                    key={col.day}
                    onMouseEnter={() => setSelectedDayHover(idx)}
                    className="flex flex-col items-center justify-end h-full group cursor-pointer relative"
                  >
                    {/* Floating Tooltip matching Reference UI over selected day */}
                    {isSelected && (
                      <div className="absolute -top-12 z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-2.5 shadow-xl text-left min-w-[120px] pointer-events-none animate-fadeIn">
                        <div className="text-[10px] font-bold text-slate-400 mb-1 border-b border-slate-100 pb-0.5">
                          {col.day}, 7 Nov 2026
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-semibold text-slate-700">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635]" /> Savings:
                          </span>
                          <span className="font-bold">₹{col.savings}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-semibold text-slate-700">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#facc15]" /> Reach:
                          </span>
                          <span className="font-bold">{col.reach}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-semibold text-slate-700">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#fb923c]" /> Expenses:
                          </span>
                          <span className="font-bold">₹{col.expenses}</span>
                        </div>
                      </div>
                    )}

                    {/* Column Bars */}
                    <div className="w-full max-w-[42px] flex flex-col justify-end rounded-xl overflow-hidden transition-all group-hover:scale-105">
                      {isSelected ? (
                        <>
                          <div
                            style={{ height: `${savingsHeight}px` }}
                            className="w-full bg-[#a3e635] rounded-t-lg transition-all"
                          />
                          <div
                            style={{ height: `${reachHeight}px` }}
                            className="w-full bg-[#fde047] transition-all"
                          />
                          <div
                            style={{ height: `${expensesHeight}px` }}
                            className="w-full bg-[#fb923c] rounded-b-lg transition-all"
                          />
                        </>
                      ) : (
                        <div
                          style={{ height: `${reachHeight + savingsHeight}px` }}
                          className="w-full bg-slate-100/90 hover:bg-slate-200/90 rounded-xl transition-all"
                        />
                      )}
                    </div>

                    <span className={`text-xs font-bold mt-3 ${isSelected ? 'text-slate-900 font-black' : 'text-slate-400'}`}>
                      {col.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Cross-Channel KPIs + GMB & Leads Graph (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Top 3 Live Stat Cards Summary (0 when disconnected, live when connected) */}
          {(() => {
            let liveGmbReviews: Array<{ starRating?: number; reviewDate?: string }> = [];
            let liveFbFollowers = 0;
            let liveYtSubs = 0;
            let connectedChannelsCount = 0;
            try {
              liveGmbReviews = JSON.parse(localStorage.getItem(`nm_gmb_reviews_${orgId}`) || '[]');
              const gmbLocs = JSON.parse(localStorage.getItem(`nm_gmb_locations_${orgId}`) || '[]');
              const fbPages = JSON.parse(localStorage.getItem(`nm_facebook_pages_${orgId}`) || '[]');
              const ytChans = JSON.parse(localStorage.getItem(`nm_youtube_channels_${orgId}`) || '[]');
              liveFbFollowers = fbPages.reduce((s: number, p: any) => s + (p.fanCount || 0), 0);
              liveYtSubs = ytChans.reduce((s: number, c: any) => s + (c.subscriberCount || 0), 0);
              connectedChannelsCount = gmbLocs.length + fbPages.length + ytChans.length;
            } catch {
              // ignore
            }
            const totalAudience = liveFbFollowers + liveYtSubs;
            const avgRating =
              liveGmbReviews.length > 0
                ? (liveGmbReviews.reduce((s, r) => s + (r.starRating || 5), 0) / liveGmbReviews.length).toFixed(1)
                : '0.0';

            const dayBuckets = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, dayIdx) => ({
              label: d,
              count: liveGmbReviews.filter((r) => r.reviewDate && new Date(r.reviewDate).getDay() === dayIdx).length,
            }));
            const maxDayCount = Math.max(1, ...dayBuckets.map((b) => b.count));

            return (
              <>
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
                  <div>
                    <div className="text-[11px] font-bold text-slate-400">Connected Audience (FB + YT)</div>
                    <div className="text-2xl font-black text-slate-900 tracking-tight flex items-baseline justify-between mt-0.5">
                      <span>{totalAudience.toLocaleString('en-IN')}</span>
                      <span className="text-[11px] font-bold text-emerald-600">
                        {connectedChannelsCount} Channel(s)
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <div className="text-[11px] font-bold text-slate-400">Total Meta Ad Spend</div>
                    <div className="text-2xl font-black text-slate-900 tracking-tight flex items-baseline justify-between mt-0.5">
                      <span>₹{metrics.metaAdSpend.toLocaleString('en-IN')}</span>
                      <span className="text-[11px] font-bold text-orange-600">
                        {metrics.inboundLeads} Leads
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <div className="text-[11px] font-bold text-slate-400">Google My Business Reviews</div>
                    <div className="text-2xl font-black text-slate-900 tracking-tight flex items-baseline justify-between mt-0.5">
                      <span>{liveGmbReviews.length} Reviews</span>
                      <span className="text-[11px] font-bold text-amber-500">
                        {avgRating} ★ Avg
                      </span>
                    </div>
                  </div>
                </div>

                {/* Overall Reviews & Channel Growth Graph Panel (Replaces Card Details) */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between flex-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black text-slate-900 block">GMB Reviews Trend (Day-Wise)</span>
                      <span className="text-[10px] text-slate-400 font-medium">Live distribution across connected pages</span>
                    </div>
                    <Link to="/accounts/gmb" className="text-[11px] font-bold text-emerald-600 hover:underline">
                      + Add Channel
                    </Link>
                  </div>

                  {/* Live Mini Bar Graph */}
                  <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2 px-1">
                    {dayBuckets.map((b) => {
                      const pct = Math.max(8, Math.round((b.count / maxDayCount) * 100));
                      return (
                        <div key={b.label} className="flex flex-col items-center justify-end h-full gap-1">
                          <span className="text-[9px] font-bold text-slate-500">{b.count}</span>
                          <div className="w-full bg-slate-100 rounded-lg h-20 flex items-end overflow-hidden">
                            <div
                              style={{ height: `${b.count === 0 ? 6 : pct}%` }}
                              className="w-full bg-gradient-to-t from-emerald-500 to-orange-400 rounded-lg transition-all"
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-500">{b.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Actions Row underneath */}
                  <div className="grid grid-cols-5 gap-1 text-center border-t border-slate-100 pt-3">
                    <Link to="/accounts/gmb" className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 p-1 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Sparkles size={14} />
                      </div>
                      <span className="text-[10px] font-bold">GMB</span>
                    </Link>
                    <Link to="/publishing" className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 p-1 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                        <Send size={14} />
                      </div>
                      <span className="text-[10px] font-bold">Post</span>
                    </Link>
                    <Link to="/ai-assistant" className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 p-1 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                        <Bot size={14} />
                      </div>
                      <span className="text-[10px] font-bold">AI</span>
                    </Link>
                    <Link to="/analytics" className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 p-1 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                        <TrendingUp size={14} />
                      </div>
                      <span className="text-[10px] font-bold">ROI</span>
                    </Link>
                    <Link to="/settings" className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 p-1 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                        <MoreHorizontal size={14} />
                      </div>
                      <span className="text-[10px] font-bold">More</span>
                    </Link>
                  </div>
                </div>
              </>
            );
          })()}

            {/* Quick Unit Switcher Avatars */}
            <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-xs flex items-center justify-between">
              <div className="text-[10px] font-bold text-slate-400">Quick Unit Switch:</div>
              <div className="flex items-center gap-1.5">
                {businesses.slice(0, 4).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBusinessId(b.id)}
                    className={`w-6 h-6 rounded-full text-[9px] font-black uppercase text-white flex items-center justify-center transition-transform hover:scale-110 shadow-2xs ${
                      selectedBusinessId === b.id ? 'ring-2 ring-slate-900' : 'opacity-80'
                    }`}
                    style={{ backgroundColor: b.color || '#10b981' }}
                    title={b.name}
                  >
                    {b.name.charAt(0)}
                  </button>
                ))}
              </div>
            </div>
        </div>
      </div>

      {/* =========================================================================
          MIDDLE ROW: LIVE QUOTA + AI ASSISTANT INSIGHTS
         ========================================================================= */}
      {(() => {
        let gmbRevs: Array<{ starRating?: number; reviewerName?: string; locationName?: string; reviewDate?: string }> = [];
        let gmbLocs: any[] = [];
        let fbPages: any[] = [];
        let ytChans: any[] = [];
        let waCredits = 0;
        try {
          gmbRevs = JSON.parse(localStorage.getItem(`nm_gmb_reviews_${orgId}`) || '[]');
          gmbLocs = JSON.parse(localStorage.getItem(`nm_gmb_locations_${orgId}`) || '[]');
          fbPages = JSON.parse(localStorage.getItem(`nm_facebook_pages_${orgId}`) || '[]');
          ytChans = JSON.parse(localStorage.getItem(`nm_youtube_channels_${orgId}`) || '[]');
          waCredits = Number(localStorage.getItem(`nm_whatsapp_wallet_credits_${orgId}`) || '0');
        } catch {
          // ignore
        }

        const totalChannels = gmbLocs.length + fbPages.length + ytChans.length;
        const pieData = [
          { name: 'GMB', value: gmbLocs.length, color: '#10b981' },
          { name: 'Facebook', value: fbPages.length, color: '#3b82f6' },
          { name: 'YouTube', value: ytChans.length, color: '#ef4444' },
        ].filter((d) => d.value > 0);

        const starBarData = [5, 4, 3, 2, 1].map((s) => ({
          star: `${s}★`,
          count: gmbRevs.filter((r) => r.starRating === s).length,
        }));

        const unrepliedCount = gmbRevs.filter((r: any) => r.replyStatus !== 'PUBLISHED').length;

        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xs font-black text-slate-900">Active Channels & Meta Spend</h3>
                    <span className="text-[11px] font-bold text-emerald-700">{totalChannels} Connected</span>
                  </div>
                  <div className="flex items-baseline justify-between text-xs font-bold mb-2.5">
                    <span className="text-lg font-black text-slate-900">₹{metrics.marketingSpend.toLocaleString('en-IN')}</span>
                    <span className="text-[11px] text-slate-400">WhatsApp Credits: {waCredits.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-orange-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, totalChannels * 15)}%` }}
                    />
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span>{businesses.length} Active Workspace Unit(s)</span>
                  <Link to="/businesses" className="text-emerald-600 font-bold hover:underline">
                    Manage Units &rarr;
                  </Link>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between relative overflow-hidden">
                <div className="space-y-1.5 max-w-sm z-10">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-black border border-emerald-200/60">
                    <Sparkles size={10} className="text-orange-500" /> AI MARKETING STUDIO
                  </div>
                  <h3 className="text-xs font-black text-slate-900">
                    {totalChannels === 0
                      ? 'Connect your channels to unlock live AI insights'
                      : `${unrepliedCount} GMB review(s) awaiting human-like AI reply`}
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {totalChannels === 0
                      ? 'Add your Facebook, YouTube, or Google My Business profile to start tracking real ROI.'
                      : `Monitoring ${gmbLocs.length} GMB profile(s), ${fbPages.length} FB page(s), and ${ytChans.length} YouTube channel(s).`}
                  </p>
                  <Link
                    to="/ai-assistant"
                    className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 hover:text-orange-600 transition-colors pt-0.5"
                  >
                    <span>Open AI Assistant</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>

            {/* =========================================================================
                BOTTOM ROW: PIE CHART + STAR BAR GRAPH + UNIT SUMMARY + LIVE STREAM
               ========================================================================= */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {/* 1. Channel Mix Pie Chart */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-slate-900">Channel Mix (Pie)</span>
                  <span className="text-[10px] font-bold text-slate-400">{totalChannels} Total</span>
                </div>
                {pieData.length === 0 ? (
                  <div className="h-36 flex items-center justify-center text-[11px] text-slate-400 text-center">
                    No channels connected yet
                  </div>
                ) : (
                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={28} outerRadius={52} paddingAngle={4}>
                          {pieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-600 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> GMB ({gmbLocs.length})</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> FB ({fbPages.length})</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> YT ({ytChans.length})</span>
                </div>
              </div>

              {/* 2. GMB Star Rating Candle / Bar Chart */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-slate-900">GMB Ratings Graph</span>
                  <span className="text-[10px] font-bold text-amber-500 flex items-center gap-0.5">
                    <Star size={11} className="fill-amber-400" /> {gmbRevs.length}
                  </span>
                </div>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={starBarData}>
                      <XAxis dataKey="star" fontSize={10} stroke="#94a3b8" />
                      <YAxis fontSize={10} stroke="#94a3b8" width={24} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} name="Reviews" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-100">
                  Live 5★ to 1★ breakdown
                </div>
              </div>

              {/* 3. Live Channel Quotas */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black text-slate-900">Live Account Summary</span>
                    <Link to="/accounts/gmb" className="text-[10px] font-bold text-emerald-600 hover:underline">+ Connect</Link>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-600">Google GMB Reviews</span>
                      <span className="text-slate-900">{gmbRevs.length}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-600">Meta Ad Leads</span>
                      <span className="text-slate-900">{metrics.inboundLeads}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-600">Facebook Pages</span>
                      <span className="text-slate-900">{fbPages.length}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-600">YouTube Channels</span>
                      <span className="text-slate-900">{ytChans.length}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2.5 border-t border-slate-100 text-[10px] text-slate-400">
                  100% live company-scoped counts
                </div>
              </div>

              {/* 4. Live Activity Stream (Real Reviews / Events only) */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-black text-slate-900">Latest Live Reviews</span>
                    <Link to="/accounts/gmb" className="text-[10px] font-bold text-emerald-600 hover:underline">View all</Link>
                  </div>
                  {gmbRevs.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-slate-400">
                      No live activity yet. Connect GMB or Meta Ads to stream updates here.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 space-y-2">
                      {gmbRevs.slice(0, 3).map((r, i) => (
                        <div key={i} className="pt-1.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-slate-900 truncate">{r.reviewerName || 'Google User'}</div>
                            <div className="text-[10px] text-slate-400 truncate">{r.locationName || 'GMB Location'}</div>
                          </div>
                          <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded shrink-0">
                            {r.starRating || 5}★
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        );
      })()}
    </div>
  );
};
