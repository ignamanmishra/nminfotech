import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Facebook,
  Instagram,
  MessageSquareText,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  Youtube,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import { KpiCard } from '@/components/ui/KpiCard';
import { DirectorAnalyticsSection } from './DirectorAnalyticsSection';
import {
  fetchDirectorContentPosts,
  fetchDirectorMetrics,
  type DirectorMetricsSummary,
  type DirectorPostRecord,
} from '@/services/saas/directorDashboardService';
import { PageHero } from '@/components/ui/PageHero';
import { PlanAlerts } from '@/modules/calendar/PlanAlerts';

const EMPTY_METRICS: DirectorMetricsSummary = {
  marketingSpend: 0,
  metaAdSpend: 0,
  inboundLeads: 0,
  avgCpl: 0,
  overdueTasks: 0,
  criticalEscalations: 0,
  inProgressTasks: 0,
};

type LoadState = 'loading' | 'ready' | 'error';
type Range = '7d' | '30d' | '90d';

const money = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

const compactNumber = (value: number) =>
  new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

const channelMeta = {
  instagram: { label: 'Instagram', Icon: Instagram, tone: 'bg-pink-50 text-pink-600' },
  facebook: { label: 'Facebook', Icon: Facebook, tone: 'bg-blue-50 text-blue-600' },
  youtube: { label: 'YouTube', Icon: Youtube, tone: 'bg-red-50 text-red-600' },
} as const;

const SectionHeading: React.FC<{ eyebrow?: string; title: string; description?: string; action?: React.ReactNode }> = ({ eyebrow, title, description, action }) => (
  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
    <div>
      {eyebrow && <p className="mb-1 text-[11px] font-bold uppercase tracking-[.14em] text-[#5B5BF6]">{eyebrow}</p>}
      <h2 className="text-base font-bold tracking-tight text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
    </div>
    {action}
  </div>
);

export const DirectorDashboard: React.FC = () => {
  const { selectedBusiness, selectedBusinessId, isAllBusinesses } = useBusiness();
  const { user } = useAuth();
  const [range, setRange] = useState<Range>('30d');
  const [metrics, setMetrics] = useState<DirectorMetricsSummary>(EMPTY_METRICS);
  const [posts, setPosts] = useState<DirectorPostRecord[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const businessId = isAllBusinesses ? undefined : selectedBusinessId;
  const workspaceLabel = isAllBusinesses ? 'All business units' : selectedBusiness?.name || 'Selected workspace';

  const loadDashboard = useCallback(async () => {
    setLoadState('loading');
    try {
      const [metricResult, postResult] = await Promise.all([
        fetchDirectorMetrics(businessId, 'this_month', user?.organizationId),
        fetchDirectorContentPosts(businessId, 'all', user?.organizationId),
      ]);
      setMetrics(metricResult || EMPTY_METRICS);
      setPosts(postResult || []);
      setLastUpdated(new Date());
      setLoadState('ready');
    } catch (error) {
      console.error('Dashboard data could not be loaded:', error);
      setLoadState('error');
    }
  }, [businessId, user?.organizationId]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredPosts = useMemo(() => {
    if (range === '90d') return posts;
    if (range === '30d') return posts.filter((post) => post.datePeriod !== 'last_month');
    return posts.filter((post) => ['today', 'yesterday', 'last_7_days'].includes(post.datePeriod));
  }, [posts, range]);

  const greetingName = user?.fullName?.split(' ')[0] || user?.email?.split('@')[0] || 'there';
  const roleLabel =
    user?.role === 'viewer'
      ? 'Read-Only Analyst View'
      : user?.role === 'social_media_manager' || user?.role === 'marketing_executive'
      ? 'Social & Content Staff View'
      : user?.role === 'marketing_manager' || user?.role === 'marketing_head'
      ? 'Marketing Manager View'
      : 'Executive Director View';
  const isReadOnlyAnalyst = user?.role === 'viewer';
  const hasMarketingData = metrics.marketingSpend > 0 || metrics.inboundLeads > 0;
  const hasPublishedPosts = filteredPosts.length > 0;

  const recommendations = useMemo(() => {
    const items: { title: string; detail: string; to: string; icon: React.ElementType; tone: string }[] = [];
    if (metrics.overdueTasks > 0) {
      items.push({ title: 'Review overdue tasks', detail: `${metrics.overdueTasks} task${metrics.overdueTasks === 1 ? '' : 's'} need attention.`, to: '/tasks', icon: Clock3, tone: 'text-amber-600 bg-amber-50' });
    }
    if (!hasPublishedPosts) {
      items.push({ title: 'Plan your next social post', detail: 'No published posts were found for this period. Create a draft to get started.', to: '/publishing', icon: CalendarDays, tone: 'text-[#5B5BF6] bg-[#f0efff]' });
    }
    if (!hasMarketingData) {
      items.push({ title: 'Connect a marketing data source', detail: 'Connect an authorized account to populate spend and lead metrics.', to: '/integrations', icon: Activity, tone: 'text-sky-600 bg-sky-50' });
    }
    if (items.length === 0) {
      items.push({ title: 'Review your latest performance', detail: 'Your workspace has data available. Check analytics for channel-level detail.', to: '/analytics', icon: BarChart3, tone: 'text-emerald-600 bg-emerald-50' });
    }
    return items.slice(0, 3);
  }, [metrics.overdueTasks, hasPublishedPosts, hasMarketingData]);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-10 text-slate-900">
      {/* Page intro */}
      <PageHero
        eyebrow={roleLabel}
        title={<>Good day, {greetingName}</>}
        subtitle={<>Here&apos;s what&apos;s happening across {workspaceLabel.toLowerCase()}.</>}
        actions={
          <>
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
            {formatDate(new Date())}
          </div>
          <button onClick={() => void loadDashboard()} disabled={loadState === 'loading'} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-sm hover:border-[#c9c4ff] hover:text-[#4A47E0] disabled:cursor-wait disabled:opacity-60">
            <RefreshCw size={14} className={loadState === 'loading' ? 'animate-spin' : ''} /> Refresh
          </button>
          {!isReadOnlyAnalyst && (
            <Link to="/publishing" className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#4A47E0] px-4 text-xs font-bold text-white shadow-[0_5px_14px_rgba(112,101,240,.22)] hover:shadow-[0_8px_18px_rgba(112,101,240,.3)]">
              <Plus size={15} /> Create content
            </Link>
          )}
        
          </>
        }
      />

      <PlanAlerts />

      {loadState === 'error' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3"><CircleAlert className="mt-0.5 text-rose-600" size={18} /><div><p className="text-sm font-bold text-rose-800">Dashboard data could not be refreshed</p><p className="mt-0.5 text-xs text-rose-700">Check your connection and try again. Existing data may be out of date.</p></div></div>
          <button onClick={() => void loadDashboard()} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700">Try again</button>
        </div>
      )}

      {/* KPI grid: values come from the existing data service; no synthetic chart values */}
      <section>
        <SectionHeading eyebrow="Performance snapshot" title="Your workspace at a glance" description="Metrics are shown only when available from connected sources and workspace records." action={lastUpdated && <span className="text-[11px] font-medium text-slate-400">Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link to="/meta-ads" className="block">
            <KpiCard
              title="Marketing Spend"
              value={loadState === 'loading' ? '—' : money(metrics.marketingSpend)}
              subtitle="Synced Meta Ads spend"
              accent="violet"
              icon={<Target className="w-4 h-4" />}
              loading={loadState === 'loading'}
            />
          </Link>
          <Link to="/leads" className="block">
            <KpiCard
              title="Inbound Leads"
              value={loadState === 'loading' ? '—' : compactNumber(metrics.inboundLeads)}
              subtitle="Recorded workspace leads"
              accent="blue"
              icon={<MessageSquareText className="w-4 h-4" />}
              loading={loadState === 'loading'}
            />
          </Link>
          <Link to="/analytics" className="block">
            <KpiCard
              title="Average Cost Per Lead"
              value={loadState === 'loading' ? '—' : metrics.inboundLeads > 0 ? money(metrics.avgCpl) : '—'}
              subtitle={metrics.inboundLeads > 0 ? 'Spend / recorded leads' : 'Awaiting lead & spend sync'}
              accent="green"
              icon={<BarChart3 className="w-4 h-4" />}
              loading={loadState === 'loading'}
            />
          </Link>
          <Link to="/tasks" className="block">
            <KpiCard
              title="Overdue Tasks"
              value={loadState === 'loading' ? '—' : compactNumber(metrics.overdueTasks)}
              subtitle={`${metrics.inProgressTasks} tasks in progress`}
              accent="orange"
              icon={<Clock3 className="w-4 h-4" />}
              loading={loadState === 'loading'}
            />
          </Link>
        </div>

        {/* RIAVRA AI Assistant Banner + Quick Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
          <div className="lg:col-span-5 rounded-[20px] p-6 bg-gradient-to-br from-[#0B1026] via-[#7C3AED] to-[#5B5BF6] text-white shadow-lg shadow-[#5B5BF6]/20 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[12px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#12BDEB]" /> RIAVRA AI Assistant
              </span>
              <h3 className="text-[20px] font-bold leading-snug">
                Your smart copilot for marketing, sales, automation &amp; reporting.
              </h3>
              <p className="text-[13px] text-purple-100/85">
                Generate campaigns, SEO briefs, and review replies powered by configured AI providers.
              </p>
            </div>
            <div>
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0B1026] text-[13px] font-bold shadow-sm hover:bg-[#EEF0FF] transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#5B5BF6]" /> Ask AI Anything
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[20px] border border-[#E6E8F0] bg-white p-5 shadow-xs">
            <div className="text-[14px] font-bold text-[#0F172A] mb-3">Quick Actions</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Add Lead', to: '/leads', tone: 'bg-[#EEF0FF] text-[#5B5BF6]' },
                { label: 'Create Campaign', to: '/campaigns', tone: 'bg-pink-50 text-[#E83EBC]' },
                { label: 'Schedule Post', to: '/publishing', tone: 'bg-sky-50 text-[#168BFA]' },
                { label: 'New Task', to: '/tasks', tone: 'bg-emerald-50 text-[#13B981]' },
                { label: 'Automate Workflow', to: '/automation/builder/new', tone: 'bg-amber-50 text-[#F59E0B]' },
                { label: 'Generate Report', to: '/reports', tone: 'bg-indigo-50 text-indigo-600' },
              ].map((qa) => (
                <Link
                  key={qa.to}
                  to={qa.to}
                  className="p-3.5 rounded-2xl border border-[#E6E8F0] hover:border-[#5B5BF6] bg-[#F6F7FB]/60 hover:bg-white transition-all flex items-center gap-2.5 text-[13px] font-bold text-[#0F172A]"
                >
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${qa.tone}`}>
                    <Plus className="w-4 h-4" />
                  </span>
                  <span className="truncate">{qa.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Action centre and performance */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_-12px_rgba(15,23,42,.18)] xl:col-span-7 sm:p-6">
          <SectionHeading eyebrow="Action centre" title="Recommended next steps" description="Based on the current data available in your workspace." action={<span className="rounded-lg bg-[#F3F4FF] px-2.5 py-1 text-[11px] font-bold text-[#4A47E0]">Workspace signals</span>} />
          <div className="space-y-2.5">
            {recommendations.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} to={item.to} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3.5 transition-colors hover:border-[#DDE0FF] hover:bg-[#fbfaff]">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}><Icon size={18} /></div>
                  <div className="min-w-0 flex-1"><p className="text-xs font-bold text-slate-800">{item.title}</p><p className="mt-1 text-[11px] leading-5 text-slate-500">{item.detail}</p></div>
                  <ArrowRight size={16} className="shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-[#5B5BF6]" />
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-3 text-[11px] leading-5 text-slate-500">
            <Sparkles size={14} className="shrink-0 text-[#5B5BF6]" /> These are rule-based workspace suggestions, not generated AI recommendations.
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_-12px_rgba(15,23,42,.18)] xl:col-span-5 sm:p-6">
          <SectionHeading eyebrow="Operations" title="Task health" description="Live task counts from your workspace." action={<Link to="/tasks" className="text-[11px] font-bold text-[#4A47E0] hover:text-[#4A47E0]">Open tasks <ArrowRight size={12} className="ml-1 inline" /></Link>} />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-amber-50 p-4"><div className="flex items-center justify-between"><Clock3 size={17} className="text-amber-600" /><span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Overdue</span></div><p className="mt-3 text-2xl font-bold text-amber-800">{loadState === 'loading' ? '—' : metrics.overdueTasks}</p><p className="mt-1 text-[11px] text-amber-700">Need follow-up</p></div>
            <div className="rounded-xl bg-[#f2f1ff] p-4"><div className="flex items-center justify-between"><Activity size={17} className="text-[#5B5BF6]" /><span className="text-[11px] font-bold uppercase tracking-wider text-[#4A47E0]">In progress</span></div><p className="mt-3 text-2xl font-bold text-[#4A47E0]">{loadState === 'loading' ? '—' : metrics.inProgressTasks}</p><p className="mt-1 text-[11px] text-[#4A47E0]">Being worked on</p></div>
          </div>
          <div className="mt-4 rounded-xl border border-slate-100 p-3.5">
            <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500" /><p className="text-xs font-bold text-slate-800">Keep work moving</p></div>
            <p className="mt-1.5 text-[11px] leading-5 text-slate-500">Use task ownership and due dates to keep pending work visible to the team.</p>
            <Link to="/tasks" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#4A47E0]">Manage tasks <ArrowRight size={12} /></Link>
          </div>
        </section>
      </div>

      {/* Published content */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_-12px_rgba(15,23,42,.18)] sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="Social publishing" title="Published content" description="Posts retrieved from connected provider sync or saved publishing records." />
          <div className="mb-4 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(['7d', '30d', '90d'] as Range[]).map((item) => <button key={item} onClick={() => setRange(item)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${range === item ? 'bg-white text-[#4A47E0] shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{item}</button>)}
          </div>
        </div>
        {loadState === 'loading' ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><div className="h-24 animate-pulse rounded-xl bg-slate-100" /><div className="h-24 animate-pulse rounded-xl bg-slate-100" /><div className="h-24 animate-pulse rounded-xl bg-slate-100" /></div>
        ) : hasPublishedPosts ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredPosts.slice(0, 6).map((post) => {
              const channel = channelMeta[post.channel] || channelMeta.instagram;
              const Icon = channel.Icon;
              return (
                <article key={post.id} className="rounded-xl border border-slate-100 p-4 transition-colors hover:border-[#DDE0FF]">
                  <div className="flex items-center justify-between gap-2"><span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold ${channel.tone}`}><Icon size={12} /> {channel.label}</span><span className="text-[11px] text-slate-400">{post.dateFormatted}</span></div>
                  <h3 className="mt-3 line-clamp-2 text-xs font-bold leading-5 text-slate-800">{post.title}</h3>
                  <p className="mt-1 text-[11px] text-slate-400">{post.unitName} · {post.format}</p>
                  <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-500"><span>{compactNumber(post.views)} views</span><span>{compactNumber(post.likes)} likes</span><span>{compactNumber(post.comments)} comments</span></div>
                  {post.liveUrl && post.liveUrl !== '#' && <a href={post.liveUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#4A47E0]">View post <ArrowUpRight size={12} /></a>}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><CalendarDays size={21} /></div>
            <h3 className="mt-3 text-sm font-bold text-slate-800">No published posts found</h3>
            <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">When posts are published and synced, they will appear here. You can create a draft or connect a social account to begin.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2"><Link to="/publishing" className="rounded-lg bg-[#5B5BF6] px-3.5 py-2 text-[11px] font-bold text-white">Open Content Studio</Link><Link to="/social" className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-700">Connect accounts</Link></div>
          </div>
        )}
      </section>

      <DirectorAnalyticsSection posts={filteredPosts} businessId={businessId} organizationId={user?.organizationId} range={range} />

      {/* Quick launch */}
      <section>
        <SectionHeading eyebrow="Quick access" title="Continue where you left off" description="Shortcuts to the main workspace tools." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            { label: 'AI Assistant', detail: 'Ask and create', to: '/ai-assistant', icon: Sparkles, tone: 'bg-violet-50 text-violet-600' },
            { label: 'Reviews', detail: 'Manage feedback', to: '/reviews', icon: Star, tone: 'bg-amber-50 text-amber-600' },
            { label: 'Inbox', detail: 'Messages & comments', to: '/inbox', icon: MessageSquareText, tone: 'bg-sky-50 text-sky-600' },
            { label: 'Calendar', detail: 'Plan publishing', to: '/calendar', icon: CalendarDays, tone: 'bg-emerald-50 text-emerald-600' },
            { label: 'Automation', detail: 'Workflow tools', to: '/automation', icon: Zap, tone: 'bg-orange-50 text-orange-600' },
            { label: 'Analytics', detail: 'Measure results', to: '/analytics', icon: BarChart3, tone: 'bg-indigo-50 text-indigo-600' },
          ].map((item) => {
            const Icon = item.icon;
            return <Link key={item.label} to={item.to} className="group rounded-xl border border-slate-200/80 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#d9d5ff] hover:shadow-md"><div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`}><Icon size={17} /></div><p className="text-xs font-bold text-slate-800">{item.label}</p><p className="mt-1 text-[11px] text-slate-400">{item.detail}</p><ArrowDownRight size={14} className="mt-2 text-slate-300 transition-colors group-hover:text-[#5B5BF6]" /></Link>;
          })}
        </div>
      </section>

      <p className="text-center text-[11px] text-slate-400">Workspace: {workspaceLabel} · Figures are sourced from available records; unavailable data is not estimated.</p>
    </div>
  );
};
