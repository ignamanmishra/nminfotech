import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  Eye,
  Heart,
  MessageSquare,
  RefreshCw,
  Share2,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import {
  SocialPlatform,
  SocialDatePreset,
  SocialPostAnalyticsRow,
  SocialFollowerSnapshotRow,
  resolveDateWindow,
  fetchSocialPostAnalytics,
  fetchSocialFollowerSnapshots,
} from '@/services/saas/socialCenterService';

export type SocialSectionKind =
  | 'dashboard'
  | 'posts'
  | 'reels'
  | 'videos'
  | 'shorts'
  | 'calendar'
  | 'analytics';

interface SocialPlatformDashboardProps {
  platform: SocialPlatform;
  section: SocialSectionKind;
}

const DATE_PRESETS: Array<{ id: SocialDatePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'this_month', label: 'This Month' },
  { id: 'prev_month', label: 'Previous Month' },
  { id: 'this_year', label: 'This Year' },
  { id: 'custom', label: 'Custom Date Range' },
];

const PLATFORM_META: Record<SocialPlatform, { label: string; followerNoun: string }> = {
  facebook: { label: 'Facebook', followerNoun: 'Followers' },
  instagram: { label: 'Instagram', followerNoun: 'Followers' },
  youtube: { label: 'YouTube', followerNoun: 'Subscribers' },
};

export const SocialPlatformDashboard: React.FC<SocialPlatformDashboardProps> = ({
  platform,
  section,
}) => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [preset, setPreset] = useState<SocialDatePreset>('30d');
  const autoSyncedRef = React.useRef(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'likes' | 'comments' | 'reach'>('date');
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'day' | 'list'>('month');
  const [selectedPost, setSelectedPost] = useState<SocialPostAnalyticsRow | null>(null);

  const [posts, setPosts] = useState<SocialPostAnalyticsRow[]>([]);
  const [snapshots, setSnapshots] = useState<SocialFollowerSnapshotRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const window = useMemo(
    () => resolveDateWindow(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [postRows, snapRows] = await Promise.all([
        fetchSocialPostAnalytics(effectiveOrgId, platform, window, accountFilter),
        fetchSocialFollowerSnapshots(effectiveOrgId, platform, window, accountFilter),
      ]);
      setPosts(postRows);
      setSnapshots(snapRows);
      if (postRows.length === 0 && !autoSyncedRef.current) {
        autoSyncedRef.current = true;
        supabase.functions
          .invoke('social-analytics-sync', {
            body: { organizationId: effectiveOrgId, platform, accountId: accountFilter },
          })
          .then(async () => {
            const refreshed = await fetchSocialPostAnalytics(effectiveOrgId, platform, window, accountFilter);
            if (refreshed.length > 0) setPosts(refreshed);
          })
          .catch(() => {
            // ignore background auto-sync errors
          });
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load platform analytics.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId, platform, window, accountFilter]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleTriggerSync = async () => {
    if (!effectiveOrgId) return;
    setSyncing(true);
    try {
      await supabase.functions.invoke('social-analytics-sync', {
        body: { organizationId: effectiveOrgId, platform, accountId: accountFilter },
      });
      await loadAnalytics();
    } finally {
      setSyncing(false);
    }
  };

  // Filter content by section (Reels, Shorts, Posts, Videos)
  const visiblePosts = useMemo(() => {
    let list = [...posts];
    if (section === 'reels') {
      list = list.filter((p) => p.contentType.toUpperCase() === 'REEL');
    } else if (section === 'shorts') {
      list = list.filter((p) => p.contentType.toUpperCase() === 'SHORT');
    } else if (section === 'videos') {
      list = list.filter((p) => p.contentType.toUpperCase() === 'VIDEO');
    } else if (section === 'posts') {
      list = list.filter((p) => !['REEL', 'SHORT'].includes(p.contentType.toUpperCase()));
    }

    list.sort((a, b) => {
      if (sortBy === 'likes') return b.likes - a.likes;
      if (sortBy === 'comments') return b.comments - a.comments;
      if (sortBy === 'reach') return b.reach - a.reach;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
    return list;
  }, [posts, section, sortBy]);

  // Distinct accounts from snapshots/posts
  const accountOptions = useMemo(() => {
    const ids = new Set<string>();
    snapshots.forEach((s) => ids.add(s.accountId));
    posts.forEach((p) => ids.add(p.accountId));
    return Array.from(ids);
  }, [snapshots, posts]);

  // Data-accurate KPIs: lifetime follower count comes from latest snapshot (never summed across days!)
  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const newFollowers = snapshots.reduce((s, r) => s + r.newFollowers, 0);
  const lostFollowers = snapshots.reduce((s, r) => s + r.lostFollowers, 0);
  const netGrowth = newFollowers - lostFollowers;

  const totalLikes = visiblePosts.reduce((s, p) => s + p.likes, 0);
  const totalComments = visiblePosts.reduce((s, p) => s + p.comments, 0);
  const totalShares = visiblePosts.reduce((s, p) => s + p.shares, 0);
  const totalReach = visiblePosts.reduce((s, p) => s + p.reach, 0);
  const totalViews = visiblePosts.reduce((s, p) => s + p.views, 0);
  const engagementDenominator = totalReach > 0 ? totalReach : totalViews;
  const engagementRate =
    engagementDenominator > 0
      ? (((totalLikes + totalComments + totalShares) / engagementDenominator) * 100).toFixed(2)
      : '—';

  const meta = PLATFORM_META[platform];
  const sectionTitles: Record<SocialSectionKind, string> = {
    dashboard: `${meta.label} Dashboard`,
    posts: `${meta.label} Posts`,
    reels: `${meta.label} Reels`,
    videos: `${meta.label} Videos`,
    shorts: `${meta.label} Shorts`,
    calendar: `${meta.label} Content Calendar`,
    analytics: `${meta.label} Growth & Analytics`,
  };

  const postCols: ColumnDef<SocialPostAnalyticsRow>[] = [
    {
      key: 'post',
      header: 'Content',
      render: (r) => (
        <div className="flex items-center gap-3 max-w-xs">
          {r.thumbnailUrl ? (
            <img src={r.thumbnailUrl} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#E6E8F0]" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center shrink-0">
              <Video className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="font-bold text-[#0F172A] truncate">{r.title || r.caption || 'Untitled Post'}</div>
            <div className="text-[12px] text-[#5B647A]">
              {new Date(r.publishedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (r) => <Badge variant="primary">{r.contentType}</Badge> },
    { key: 'likes', header: 'Likes', align: 'right', render: (r) => r.likes.toLocaleString('en-IN') },
    { key: 'comments', header: 'Comments', align: 'right', render: (r) => r.comments.toLocaleString('en-IN') },
    { key: 'shares', header: 'Shares', align: 'right', render: (r) => r.shares.toLocaleString('en-IN') },
    {
      key: 'reach',
      header: platform === 'youtube' ? 'Views' : 'Reach / Views',
      align: 'right',
      render: (r) => (r.reach || r.views).toLocaleString('en-IN'),
    },
    {
      key: 'link',
      header: 'Action',
      align: 'right',
      render: (r) =>
        r.permalink ? (
          <a
            href={r.permalink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-[#5B5BF6]"
          >
            Open <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <PageContainer
      title={sectionTitles[section]}
      subtitle={`Timezone: ${window.timezone} • Range: ${window.label} (${window.startIso.slice(0, 10)} to ${window.endIso.slice(0, 10)})`}
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Social Media', href: '/social' },
        { label: sectionTitles[section] },
      ]}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {accountOptions.length > 0 && (
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-[13px] font-semibold text-[#0F172A]"
            >
              <option value="all">All Connected Accounts</option>
              {accountOptions.map((id) => (
                <option key={id} value={id}>{id}</option>
              ))}
            </select>
          )}
          <Button variant="outline" size="sm" onClick={handleTriggerSync} isLoading={syncing}>
            <RefreshCw className="w-3.5 h-3.5" /> Sync Now
          </Button>
        </div>
      }
    >
      {/* Common Date Filter Bar */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {DATE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={`px-3 py-1.5 rounded-xl text-[12px] font-bold transition-colors cursor-pointer ${
                preset === p.id
                  ? 'bg-[#5B5BF6] text-white shadow-xs'
                  : 'bg-[#F6F7FB] text-[#5B647A] hover:text-[#0F172A]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E6E8F0] text-[12px]"
            />
            <span className="text-[12px] text-[#5B647A]">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E6E8F0] text-[12px]"
            />
          </div>
        )}
      </Card>

      {error && <ErrorState message={error} onRetry={loadAnalytics} />}

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title={`Total ${meta.followerNoun}`}
          value={latestSnapshot ? latestSnapshot.totalFollowers.toLocaleString('en-IN') : '—'}
          subtitle="Latest verified snapshot (lifetime)"
          accent="violet"
          icon={<Users className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title={`Net ${meta.followerNoun} Growth`}
          value={snapshots.length > 0 ? `${netGrowth >= 0 ? '+' : ''}${netGrowth}` : '—'}
          subtitle={`+${newFollowers} gained / -${lostFollowers} lost`}
          accent="green"
          icon={<TrendingUp className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title="Reach & Views"
          value={(totalReach || totalViews).toLocaleString('en-IN')}
          subtitle={`Engagement rate: ${engagementRate === '—' ? 'N/A' : `${engagementRate}%`}`}
          accent="blue"
          icon={<Eye className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title="Total Interactions"
          value={(totalLikes + totalComments + totalShares).toLocaleString('en-IN')}
          subtitle={`${totalLikes} likes • ${totalComments} comments • ${totalShares} shares`}
          accent="orange"
          icon={<Heart className="w-4 h-4" />}
          loading={loading}
        />
      </div>

      {/* Calendar View Section */}
      {section === 'calendar' ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-bold text-[16px] text-[#0F172A]">
              <CalendarIcon className="w-4 h-4 text-[#5B5BF6]" />
              <span>{meta.label} Content Calendar</span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['month', 'week', 'day', 'list'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setCalendarView(v)}
                  className={`px-3 py-1 rounded-lg text-[12px] font-bold uppercase cursor-pointer ${
                    calendarView === v ? 'bg-[#5B5BF6] text-white' : 'bg-[#F6F7FB] text-[#5B647A]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {visiblePosts.length === 0 ? (
            <EmptyState
              title={`No ${meta.label} Entries in ${window.label}`}
              description="Scheduled and published posts for this platform will appear here once synced."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {visiblePosts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPost(p)}
                  className="p-4 rounded-2xl border border-[#E6E8F0] hover:border-[#5B5BF6] bg-[#F6F7FB]/60 text-left space-y-2 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="primary">{p.contentType}</Badge>
                    <Badge variant="success">Published</Badge>
                  </div>
                  <div className="font-bold text-[14px] text-[#0F172A] line-clamp-2">
                    {p.title || p.caption || 'Social Post'}
                  </div>
                  <div className="text-[12px] text-[#5B647A] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(p.publishedAt).toLocaleString('en-IN')}
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      ) : (
        <>
          {/* Follower Growth & Daily Engagement Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="space-y-3">
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  Date-wise {meta.followerNoun} Growth
                </h3>
                <p className="text-[12px] text-[#5B647A]">
                  Official daily new vs lost snapshots (no fabricated post-to-follower attribution)
                </p>
              </div>
              {snapshots.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-[13px] text-[#5B647A]">
                  No daily follower snapshots recorded for {window.label}.
                </div>
              ) : (
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={snapshots} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E6E8F0" />
                      <XAxis dataKey="snapshotDate" tick={{ fontSize: 11, fill: '#5B647A' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5B647A' }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="newFollowers" stroke="#13B981" fill="#13B981" fillOpacity={0.2} />
                      <Area type="monotone" dataKey="netGrowth" stroke="#5B5BF6" fill="#5B5BF6" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="space-y-3">
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A]">Post Engagement Breakdown</h3>
                <p className="text-[12px] text-[#5B647A]">Likes, comments, and shares per content item</p>
              </div>
              {visiblePosts.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-[13px] text-[#5B647A]">
                  No posts synced for {window.label}.
                </div>
              ) : (
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visiblePosts.slice(0, 12)} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E6E8F0" />
                      <XAxis dataKey="contentType" tick={{ fontSize: 11, fill: '#5B647A' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5B647A' }} />
                      <Tooltip />
                      <Bar dataKey="likes" fill="#5B5BF6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="comments" fill="#168BFA" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="shares" fill="#13B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          {/* Sort Controls & Post Performance Table */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[16px] font-bold text-[#0F172A]">
                {meta.label} Content Performance ({visiblePosts.length})
              </h3>
              <div className="flex items-center gap-2 text-[12px]">
                <span className="text-[#5B647A] font-semibold">Sort by:</span>
                {(['date', 'likes', 'comments', 'reach'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSortBy(s)}
                    className={`px-2.5 py-1 rounded-lg font-bold capitalize cursor-pointer ${
                      sortBy === s ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-[#5B647A]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <DataTable
              columns={postCols}
              data={visiblePosts}
              rowKey={(r) => r.id}
              loading={loading}
              onRowClick={(row) => setSelectedPost(row)}
              emptyTitle={`No ${meta.label} Content Found`}
              emptyDescription={`Connect your ${meta.label} account and click Sync Now to populate post analytics for ${window.label}.`}
            />
          </div>
        </>
      )}

      <Drawer
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        title={selectedPost?.title || selectedPost?.contentType || 'Content Details'}
        subtitle={selectedPost ? new Date(selectedPost.publishedAt).toLocaleString('en-IN') : ''}
      >
        {selectedPost && (
          <div className="space-y-4 text-[14px]">
            <p className="text-[#0F172A] whitespace-pre-line">{selectedPost.caption || 'No caption'}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
                <div className="text-[12px] text-[#5B647A] flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> Likes</div>
                <div className="text-[18px] font-bold">{selectedPost.likes.toLocaleString('en-IN')}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
                <div className="text-[12px] text-[#5B647A] flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Comments</div>
                <div className="text-[18px] font-bold">{selectedPost.comments.toLocaleString('en-IN')}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
                <div className="text-[12px] text-[#5B647A] flex items-center gap-1"><Share2 className="w-3.5 h-3.5" /> Shares</div>
                <div className="text-[18px] font-bold">{selectedPost.shares.toLocaleString('en-IN')}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
                <div className="text-[12px] text-[#5B647A] flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Reach / Views</div>
                <div className="text-[18px] font-bold">{(selectedPost.reach || selectedPost.views).toLocaleString('en-IN')}</div>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </PageContainer>
  );
};
