import React, { useEffect, useMemo, useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line,
  LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Activity, BarChart3, Eye, Share2, Target, TrendingUp } from 'lucide-react';
import { fetchMetaAds } from '@/services/integrations/meta';
import type { MetaAd } from '@/types/meta';
import {
  fetchDailyMetricSnapshots,
  type DailyMetricSnapshot,
  type DirectorPostRecord,
} from '@/services/saas/directorDashboardService';

type Range = '7d' | '30d' | '90d';
interface Props {
  posts: DirectorPostRecord[];
  businessId?: string;
  organizationId?: string;
  range: Range;
}
interface DailyPoint { date: string; posts: number; views: number; likes: number; comments: number; shares: number; }

const COLORS = ['#5B5BF6', '#16a34a', '#0ea5e9', '#f59e0b', '#e879f9', '#f97316'];
const number = (v: number) => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(v || 0);
const currency = (v: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);
const dateKey = (value: string) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};
const inRange = (date: string | null, range: Range) => {
  if (!date) return false;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return false;
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (days - 1));
  return d >= start && d <= new Date();
};

const Panel: React.FC<{ title: string; subtitle: string; children: React.ReactNode; className?: string }> = ({ title, subtitle, children, className = '' }) => (
  <section className={`min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_18px_-12px_rgba(15,23,42,.18)] sm:p-5 ${className}`}>
    <div className="mb-4"><h3 className="text-sm font-bold text-slate-900">{title}</h3><p className="mt-1 text-[11px] text-slate-500">{subtitle}</p></div>
    {children}
  </section>
);

const EmptyChart: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex h-[230px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center">
    <BarChart3 size={22} className="text-slate-300" /><p className="mt-2 text-xs font-bold text-slate-600">No data available</p>
    <p className="mt-1 max-w-xs text-[11px] leading-4 text-slate-400">{label}</p>
  </div>
);

export const DirectorAnalyticsSection: React.FC<Props> = ({ posts, businessId, organizationId, range }) => {
  const [ads, setAds] = useState<MetaAd[]>([]);
  const [adsState, setAdsState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [snapshots, setSnapshots] = useState<DailyMetricSnapshot[]>([]);

  useEffect(() => {
    let active = true;
    setAdsState('loading');
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    Promise.all([
      fetchMetaAds(businessId, organizationId),
      fetchDailyMetricSnapshots(organizationId, businessId, days),
    ])
      .then(([rows, snapRows]) => {
        if (active) {
          setAds(Array.isArray(rows) ? rows : []);
          setSnapshots(Array.isArray(snapRows) ? snapRows : []);
          setAdsState('ready');
        }
      })
      .catch(() => {
        if (active) {
          setAds([]);
          setSnapshots([]);
          setAdsState('error');
        }
      });
    return () => { active = false; };
  }, [businessId, organizationId, range]);

  const actualPosts = useMemo(() => posts.filter((p) => inRange(p.publishedAt, range)), [posts, range]);
  const daily = useMemo<DailyPoint[]>(() => {
    const buckets = new Map<string, DailyPoint>();
    actualPosts.forEach((post) => {
      if (!post.publishedAt) return;
      const key = dateKey(post.publishedAt); if (!key) return;
      const current = buckets.get(key) || { date: key, posts: 0, views: 0, likes: 0, comments: 0, shares: 0 };
      current.posts += 1; current.views += post.views || 0; current.likes += post.likes || 0;
      current.comments += post.comments || 0; current.shares += post.shares || 0;
      buckets.set(key, current);
    });
    if (buckets.size === 0 && snapshots.length > 0) {
      snapshots.forEach((snap) => {
        const key = snap.snapshotDate;
        const current = buckets.get(key) || { date: key, posts: 0, views: 0, likes: 0, comments: 0, shares: 0 };
        current.views += snap.reach || snap.impressions || 0;
        current.likes += snap.engagement || 0;
        buckets.set(key, current);
      });
    }
    return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date)).map((v) => ({ ...v, date: new Date(`${v.date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) }));
  }, [actualPosts, snapshots]);

  const channelData = useMemo(() => {
    const grouped = new Map<string, number>();
    actualPosts.forEach((p) => {
      const ch = p.channel || 'unknown';
      grouped.set(ch, (grouped.get(ch) || 0) + 1);
    });
    return [...grouped.entries()].map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));
  }, [actualPosts]);

  const formatData = useMemo(() => {
    const grouped = new Map<string, number>();
    actualPosts.forEach((p) => grouped.set(p.format, (grouped.get(p.format) || 0) + 1));
    return [...grouped.entries()].map(([name, value]) => ({ name, value }));
  }, [actualPosts]);

  const adTotals = useMemo(() => ads.reduce((acc, ad) => ({
    spend: acc.spend + (Number(ad.amountSpent) || 0),
    impressions: acc.impressions + (Number(ad.impressions) || 0),
    clicks: acc.clicks + (Number(ad.clicks) || 0),
    leads: acc.leads + (Number(ad.leadsCount) || 0),
  }), { spend: 0, impressions: 0, clicks: 0, leads: 0 }), [ads]);

  const campaignData = useMemo(() => ads.map((ad) => ({
    campaign: (ad.campaignName || ad.adName || 'Campaign').slice(0, 22),
    spend: Number(ad.amountSpent) || 0,
    clicks: Number(ad.clicks) || 0,
    leads: Number(ad.leadsCount) || 0,
    impressions: Number(ad.impressions) || 0,
  })).sort((a, b) => b.spend - a.spend).slice(0, 8), [ads]);

  const engagementData = useMemo(() => actualPosts.map((p) => ({
    title: (p.title || 'Post').replace(/\s+/g, ' ').slice(0, 24),
    likes: p.likes || 0, comments: p.comments || 0, shares: p.shares || 0,
    engagement: (p.likes || 0) + (p.comments || 0) + (p.shares || 0),
  })).sort((a, b) => b.engagement - a.engagement).slice(0, 6), [actualPosts]);

  const postTotals = useMemo(() => actualPosts.reduce((acc, p) => ({
    views: acc.views + (p.views || 0), likes: acc.likes + (p.likes || 0),
    comments: acc.comments + (p.comments || 0), shares: acc.shares + (p.shares || 0),
  }), { views: 0, likes: 0, comments: 0, shares: 0 }), [actualPosts]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="mb-1 text-[11px] font-bold uppercase tracking-[.14em] text-[#5B5BF6]">Deep-dive analytics</p>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Performance & channel analysis</h2>
          <p className="mt-1 text-xs text-slate-500">Charts are calculated from records returned by your connected sources. Missing history is not estimated.</p></div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400"><Activity size={13} /> {actualPosts.length} post records · {ads.length} ad records</div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Post views / reach', value: number(postTotals.views), icon: Eye },
          { label: 'Likes', value: number(postTotals.likes), icon: TrendingUp },
          { label: 'Comments', value: number(postTotals.comments), icon: Activity },
          { label: 'Shares', value: number(postTotals.shares), icon: Share2 },
        ].map((item) => { const Icon = item.icon; return <div key={item.label} className="rounded-xl border border-slate-200/80 bg-white p-3.5"><div className="flex items-center justify-between"><span className="text-[11px] font-semibold text-slate-500">{item.label}</span><Icon size={15} className="text-[#5B5BF6]" /></div><p className="mt-2 text-xl font-bold text-slate-900">{item.value}</p></div>; })}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Publishing activity & content reach" subtitle={`Actual post records by publish date · ${range}`}>
          {daily.length ? <div className="h-[260px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5B5BF6" stopOpacity={0.24}/><stop offset="95%" stopColor="#5B5BF6" stopOpacity={0.02}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip/><Legend wrapperStyle={{ fontSize: 10 }}/><Area type="monotone" dataKey="views" name="Views / reach" stroke="#5B5BF6" fill="url(#viewsFill)" strokeWidth={2}/><Line type="monotone" dataKey="posts" name="Published posts" stroke="#16a34a" strokeWidth={2} dot={false}/></AreaChart></ResponsiveContainer></div> : <EmptyChart label="No dated published-post records were returned for this period. Sync your social accounts to build a real trend."/>}
        </Panel>

        <Panel title="Engagement trend" subtitle="Likes, comments and shares from published post records">
          {daily.length ? <div className="h-[260px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip/><Legend wrapperStyle={{ fontSize: 10 }}/><Line type="monotone" dataKey="likes" stroke="#5B5BF6" strokeWidth={2} dot={false}/><Line type="monotone" dataKey="comments" stroke="#0ea5e9" strokeWidth={2} dot={false}/><Line type="monotone" dataKey="shares" stroke="#f59e0b" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div> : <EmptyChart label="Engagement history will appear after real post metrics are synced."/>}
        </Panel>

        <Panel title="Channel publishing mix" subtitle="Share of posts by connected social channel">
          {channelData.length ? <div className="h-[240px] w-full"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={channelData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>{channelData.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]}/>)}</Pie><Tooltip/><Legend wrapperStyle={{ fontSize: 10 }}/></PieChart></ResponsiveContainer></div> : <EmptyChart label="No channel publishing records are available for this period."/>}
        </Panel>

        <Panel title="Content format mix" subtitle="Reels, videos, photos and carousels based on saved post records">
          {formatData.length ? <div className="h-[240px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={formatData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="value" name="Posts" fill="#5B5BF6" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div> : <EmptyChart label="Format analytics need published post records with format metadata."/>}
        </Panel>

        <Panel title="Meta Ads campaign spend" subtitle="Campaign-level spend returned by the Meta Ads integration">
          {adsState === 'loading' ? <div className="h-[230px] animate-pulse rounded-xl bg-slate-100"/> : campaignData.length ? <><div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[{ label: 'Spend', value: currency(adTotals.spend) }, { label: 'Impressions', value: number(adTotals.impressions) }, { label: 'Clicks', value: number(adTotals.clicks) }, { label: 'Leads', value: number(adTotals.leads) }].map((x) => <div key={x.label} className="rounded-lg bg-slate-50 p-2"><p className="text-[11px] text-slate-500">{x.label}</p><p className="mt-1 text-sm font-bold text-slate-800">{x.value}</p></div>)}</div><div className="h-[190px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={campaignData} layout="vertical" margin={{ top: 2, right: 12, left: 12, bottom: 2 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#edf0f5"/><XAxis type="number" tick={{ fontSize: 9 }} axisLine={false} tickLine={false}/><YAxis type="category" dataKey="campaign" width={110} tick={{ fontSize: 9 }} axisLine={false} tickLine={false}/><Tooltip formatter={(v: number) => currency(v)}/><Bar dataKey="spend" name="Spend" fill="#5B5BF6" radius={[0,6,6,0]}/></BarChart></ResponsiveContainer></div></> : <EmptyChart label={adsState === 'error' ? 'Meta Ads data could not be loaded. Check account authorization and integration logs.' : 'No Meta campaign data was returned. Connect an authorized ad account to see campaign performance.'}/>}
        </Panel>

        <Panel title="Top content by engagement" subtitle="Sorted by likes + comments + shares; not a prediction of future performance">
          {engagementData.length ? <div className="space-y-3">{engagementData.map((p, i) => <div key={`${p.title}-${i}`}><div className="mb-1 flex items-center justify-between gap-3"><span className="truncate text-[11px] font-semibold text-slate-700">{i + 1}. {p.title}</span><span className="shrink-0 text-[11px] font-bold text-slate-900">{number(p.engagement)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-[#5B5BF6] to-[#a69eff]" style={{ width: `${Math.max(2, (p.engagement / Math.max(1, engagementData[0].engagement)) * 100)}%` }}/></div><p className="mt-1 text-[11px] text-slate-400">{number(p.likes)} likes · {number(p.comments)} comments · {number(p.shares)} shares</p></div>)}</div> : <EmptyChart label="Top content ranking appears when published posts contain engagement metrics."/>}
        </Panel>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-3 text-[11px] leading-5 text-indigo-800"><Target size={14} className="shrink-0"/><span>Ad totals are campaign snapshots returned by the connected Meta integration. They are not a date-by-date spend trend unless the provider supplies dated daily insights. No missing values are fabricated.</span></div>
    </section>
  );
};
