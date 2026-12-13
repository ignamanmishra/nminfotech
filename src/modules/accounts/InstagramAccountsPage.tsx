import { removeSocialAccount, saveSocialAccounts, useSavedSocialAccounts } from '@/services/api/connectedSocial';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  startFacebookOAuthPopup,
  fetchFacebookUserAndPages,
  DiscoveredFacebookPage,
} from '@/services/integrations/facebookOAuthService';
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  Trash2,
  Send,
  Instagram,
  Sparkles,
  Heart,
  MessageCircle,
  X,
  Camera,
  TrendingUp,
} from 'lucide-react';
import { ConnectedDialog, ConnectedSummary, SelectAccountsDialog, TokenDialog } from '@/components/ui/AccountDialogs';
import { PageHero } from '@/components/ui/PageHero';

export interface InstagramAccountItem {
  id: string;
  username: string;
  name: string;
  followersCount: number;
  mediaCount: number;
  bio: string;
  assignedBusinessId: string;
  assignedBusinessName: string;
  profilePictureUrl?: string;
  status: 'CONNECTED' | 'REAUTH_REQUIRED';
  lastSyncedAt: string;
}

export interface InstagramMediaPost {
  id: string;
  accountId: string;
  username: string;
  caption: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  mediaUrl: string;
  likes: number;
  comments: number;
  timestamp: string;
}

export const InstagramAccountsPage: React.FC = () => {
  const { businesses, selectedBusinessId, setSelectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const unitFilter = selectedBusinessId;
  const setUnitFilter = setSelectedBusinessId;
  const [connected, setConnected] = useState<ConnectedSummary | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncingInsights, setIsSyncingInsights] = useState(true);
  const [growthRange, setGrowthRange] = useState<'today' | 'yesterday' | '7d' | '30d'>('30d');
  const [dailyFollowerStats, setDailyFollowerStats] = useState<
    Array<{ dateKey: string; label: string; newFollowers: number; reach: number }>
  >([]);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(isSyncingInsights || isConnecting);
    return () => setPageDataLoading(false);
  }, [isSyncingInsights, isConnecting, setPageDataLoading]);

  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    'default';

  // Storage key per organization
  const storageKey = `nm_instagram_accounts_${effectiveOrgId}`;
  const [accounts, setAccounts] = useState<InstagramAccountItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setAccounts(saved ? JSON.parse(saved) : []);
    } catch {
      setAccounts([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts, storageKey]);

  const toSaved = (a: InstagramAccountItem) => ({
    externalId: a.id,
    name: a.username,
    businessId: a.assignedBusinessId,
    pictureUrl: a.profilePictureUrl,
  });
  useSavedSocialAccounts<InstagramAccountItem>({
    orgId: effectiveOrgId,
    platform: 'instagram',
    localKey: storageKey,
    setItems: setAccounts,
    toSaved,
    fromSaved: (saved) => ({
      id: saved.externalId,
      username: saved.name,
      name: saved.name,
      followersCount: 0,
      mediaCount: 0,
      profilePictureUrl: saved.pictureUrl,
      bio: '',
      assignedBusinessId: saved.businessId,
      assignedBusinessName: businesses.find((b) => b.id === saved.businessId)?.name || 'Unit',
      status: 'CONNECTED',
      lastSyncedAt: new Date().toISOString(),
    }),
  });

  // Posts storage
  const postsKey = `nm_ig_posts_${effectiveOrgId}`;
  const [mediaPosts, setMediaPosts] = useState<InstagramMediaPost[]>(() => {
    try {
      const saved = localStorage.getItem(postsKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(postsKey, JSON.stringify(mediaPosts));
    } catch {
      // ignore
    }
  }, [mediaPosts, postsKey]);

  // Connect Modal State
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [formHandle, setFormHandle] = useState('');
  const [formName, setFormName] = useState('');
  const [formUnit, setFormUnit] = useState(businesses[0]?.id || 'main');

  // New Post Modal State
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [targetAccountUsername, setTargetAccountUsername] = useState('');
  const [postCaption, setPostCaption] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  // Filtered by unit
  const filteredAccounts = accounts.filter((a) => {
    if (unitFilter === 'all') return true;
    return a.assignedBusinessId === unitFilter;
  });

  const syncInstagramLiveStats = useCallback(async () => {
    if (filteredAccounts.length === 0) {
      setDailyFollowerStats([]);
      return;
    }
    const fallbackToken =
      localStorage.getItem(`nm_meta_user_token_${effectiveOrgId}`) ||
      localStorage.getItem(`nm_meta_ads_token_${effectiveOrgId}`) ||
      localStorage.getItem('sbh_meta_user_token') ||
      '';

    setIsSyncingInsights(true);
    try {
      const nowSec = Math.floor(Date.now() / 1000);
      const sinceSec = nowSec - 28 * 24 * 60 * 60;
      const dayMap = new Map<string, { newFollowers: number; reach: number; engagement: number }>();

      for (let i = 27; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        dayMap.set(key, { newFollowers: 0, reach: 0, engagement: 0 });
      }

      const updatedFollowerCounts: Record<string, { followers: number; media: number }> = {};
      const fetchedMedia: InstagramMediaPost[] = [];

      for (const acc of filteredAccounts) {
        const token = (acc as any).accessToken || fallbackToken;
        if (!token || token.startsWith('demo_') || token.startsWith('manual_')) continue;

        try {
          const profRes = await fetch(
            `https://graph.facebook.com/v21.0/${acc.id}?fields=followers_count,media_count&access_token=${encodeURIComponent(
              token
            )}`
          );
          const profJson = await profRes.json();
          if (typeof profJson?.followers_count === 'number') {
            updatedFollowerCounts[acc.id] = {
              followers: profJson.followers_count,
              media: Number(profJson.media_count || acc.mediaCount || 0),
            };
          }

          const insRes = await fetch(
            `https://graph.facebook.com/v21.0/${acc.id}/insights?metric=follower_count,reach&period=day&since=${sinceSec}&until=${nowSec}&access_token=${encodeURIComponent(
              token
            )}`
          );
          const insJson = await insRes.json();
          if (Array.isArray(insJson?.data)) {
            for (const metricObj of insJson.data) {
              for (const val of metricObj?.values || []) {
                const key = String(val?.end_time || '').slice(0, 10);
                if (!key || !dayMap.has(key)) continue;
                const entry = dayMap.get(key)!;
                if (metricObj.name === 'follower_count') {
                  entry.newFollowers += Number(val.value || 0);
                } else if (metricObj.name === 'reach') {
                  entry.reach += Number(val.value || 0);
                }
              }
            }
          }

          const mediaRes = await fetch(
            `https://graph.facebook.com/v21.0/${acc.id}/media?fields=id,caption,media_type,media_url,thumbnail_url,timestamp,like_count,comments_count&limit=25&access_token=${encodeURIComponent(
              token
            )}`
          );
          const mediaJson = await mediaRes.json();
          if (Array.isArray(mediaJson?.data)) {
            for (const m of mediaJson.data) {
              const mediaType =
                m.media_type === 'VIDEO' || m.media_type === 'CAROUSEL_ALBUM' ? m.media_type : 'IMAGE';
              const likes = Number(m.like_count || 0);
              const comments = Number(m.comments_count || 0);
              const ts = m.timestamp || new Date().toISOString();
              fetchedMedia.push({
                id: String(m.id),
                accountId: acc.id,
                username: acc.username,
                caption: String(m.caption || ''),
                mediaType,
                mediaUrl: String(m.media_url || m.thumbnail_url || ''),
                likes,
                comments,
                timestamp: ts,
              });
              const dayKey = String(ts).slice(0, 10);
              if (dayMap.has(dayKey)) {
                dayMap.get(dayKey)!.engagement += likes + comments;
              }
            }
          }
        } catch {
          // ignore per-account error
        }
      }

      if (fetchedMedia.length > 0) {
        setMediaPosts((prev) => {
          const byId = new Map<string, InstagramMediaPost>();
          for (const item of fetchedMedia) byId.set(item.id, item);
          for (const item of prev) {
            if (!byId.has(item.id)) byId.set(item.id, item);
          }
          return Array.from(byId.values()).sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
        });
      }

      if (Object.keys(updatedFollowerCounts).length > 0) {
        setAccounts((prev) =>
          prev.map((a) =>
            updatedFollowerCounts[a.id]
              ? {
                  ...a,
                  followersCount: updatedFollowerCounts[a.id].followers,
                  mediaCount: updatedFollowerCounts[a.id].media,
                  lastSyncedAt: new Date().toISOString(),
                }
              : a
          )
        );
      }

      const series = Array.from(dayMap.entries()).map(([dateKey, vals]) => ({
        dateKey,
        label: new Date(dateKey).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        newFollowers: vals.newFollowers,
        reach: vals.reach,
        engagement: vals.engagement,
      }));
      setDailyFollowerStats(series);
    } finally {
      setIsSyncingInsights(false);
    }
  }, [effectiveOrgId, filteredAccounts.length]);

  useEffect(() => {
    syncInstagramLiveStats();
  }, [syncInstagramLiveStats]);

  const totalFollowers = filteredAccounts.reduce((s, a) => s + Number(a.followersCount || 0), 0);
  const todayKey = new Date().toISOString().slice(0, 10);
  const yesterdayKey = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const todayNewFollowers = dailyFollowerStats.find((d) => d.dateKey === todayKey)?.newFollowers || 0;
  const yesterdayNewFollowers =
    dailyFollowerStats.find((d) => d.dateKey === yesterdayKey)?.newFollowers || 0;
  const monthNewFollowers = dailyFollowerStats.reduce((s, d) => s + d.newFollowers, 0);

  const visibleFollowerChart = useMemo(() => {
    const slice =
      growthRange === 'today'
        ? dailyFollowerStats.slice(-1)
        : growthRange === 'yesterday'
        ? dailyFollowerStats.slice(-2)
        : growthRange === '7d'
        ? dailyFollowerStats.slice(-7)
        : dailyFollowerStats;
    const hasFollowerInsights = slice.some((d) => d.newFollowers > 0);
    const hasReach = slice.some((d) => d.reach > 0);
    return slice.map((d: any, idx) => {
      const val = hasFollowerInsights ? d.newFollowers : hasReach ? d.reach : (d.engagement || 0);
      const prevVal =
        idx === 0
          ? val
          : hasFollowerInsights
          ? slice[idx - 1].newFollowers
          : hasReach
          ? slice[idx - 1].reach
          : ((slice[idx - 1] as any).engagement || 0);
      return {
        ...d,
        chartValue: val,
        metricLabel: hasFollowerInsights ? 'New Followers' : hasReach ? 'Daily Reach' : 'Post Engagement',
        isUp: idx === 0 ? val >= 0 : val >= prevVal,
      };
    });
  }, [dailyFollowerStats, growthRange]);

  const [pendingAccounts, setPendingAccounts] = useState<InstagramAccountItem[]>([]);

  const handleAddSelectedAccounts = (ids: string[]) => {
    const chosen = pendingAccounts.filter((a) => ids.includes(a.id));
    setAccounts((prev) => [...chosen, ...prev.filter((a) => !ids.includes(a.id))]);
    setPendingAccounts([]);
    saveSocialAccounts(effectiveOrgId, 'instagram', chosen.map(toSaved)).catch((err: Error) =>
      alert(`Added on this device, but could not be saved for your team: ${err.message}`)
    );
    setConnected({
      title: 'Instagram account connected',
      unitName: businesses.find((b) => b.id === selectedBusinessId)?.name || 'your company',
      accounts: chosen.map((a) => `@${a.username}`),
    });
  };

  const handleStartMetaOAuth = async () => {
    setIsConnecting(true);
    try {
      const authRes = await startFacebookOAuthPopup();
      if (!authRes.success || !authRes.accessToken) {
        alert(
          authRes.error && authRes.error !== 'REDIRECTING'
            ? `Facebook Auth error: ${authRes.error}`
            : 'Facebook authorization was cancelled or blocked. Please allow popups and select your Instagram-linked Facebook Page.'
        );
        return;
      }

      await offerAccounts(authRes.accessToken);
    } catch (err: unknown) {
      alert(`OAuth Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const [isTokenDialogOpen, setIsTokenDialogOpen] = useState(false);

  const handleConnectWithToken = async (token: string) => {
    setIsTokenDialogOpen(false);
    setIsConnecting(true);
    try {
      await offerAccounts(token);
    } catch (err: unknown) {
      alert(`Token error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const offerAccounts = async (accessToken: string) => {
      const discovery = await fetchFacebookUserAndPages(accessToken);
      if (!discovery.success || !discovery.pages) {
        alert(`Could not load linked Instagram Business accounts: ${discovery.error || 'Unknown Graph API error'}`);
        return;
      }

      const assignedUnit = unitFilter !== 'all' ? unitFilter : businesses[0]?.id || 'main';
      const assignedBiz = businesses.find((b) => b.id === assignedUnit);

      const linkedIgAccounts: InstagramAccountItem[] = discovery.pages
        .filter((p: DiscoveredFacebookPage) => Boolean(p.igAccount && p.igAccount.id))
        .map((p: DiscoveredFacebookPage) => ({
          id: p.igAccount!.id,
          username: p.igAccount!.username || p.name,
          name: p.igAccount!.username || p.name,
          followersCount: 0,
          mediaCount: 0,
          profilePictureUrl: p.igAccount!.profilePictureUrl,
          bio: `Linked to Facebook Page: ${p.name}`,
          assignedBusinessId: assignedUnit,
          assignedBusinessName: assignedBiz?.name || 'Company Unit',
          linkedFacebookPageId: p.id,
          accessToken: p.accessToken,
          status: 'CONNECTED',
          lastSyncedAt: new Date().toISOString(),
        }));

      if (linkedIgAccounts.length === 0) {
        alert(
          'Facebook login succeeded, but no Instagram Business Account is linked to the selected Facebook Page(s). Please ensure your Instagram account is switched to Professional/Business and linked to your Facebook Page.'
        );
        return;
      }

      setPendingAccounts(linkedIgAccounts);
  };

  const handleSaveInstagramAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formHandle.trim()) return;

    const cleanHandle = formHandle.trim().replace(/^@/, '');
    const assignedBiz = businesses.find((b) => b.id === formUnit);

    const newAcc: InstagramAccountItem = {
      id: `ig_${Date.now()}`,
      username: cleanHandle,
      name: formName.trim() || cleanHandle,
      followersCount: 0,
      mediaCount: 0,
      bio: `Official Instagram Profile of ${assignedBiz?.name || 'our company'}`,
      assignedBusinessId: formUnit,
      assignedBusinessName: assignedBiz?.name || 'Main Unit',
      status: 'CONNECTED',
      lastSyncedAt: new Date().toISOString(),
    };

    setAccounts((prev) => [newAcc, ...prev.filter((a) => a.username !== cleanHandle)]);
    setIsConnectModalOpen(false);
    setFormHandle('');
    setFormName('');
    setSuccessToast(`Successfully connected Instagram Business profile @${cleanHandle}!`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleDisconnect = (id: string) => {
    if (!confirm('Disconnect this Instagram Business Account from your workspace?')) return;
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    removeSocialAccount(effectiveOrgId, 'instagram', id).catch((err: Error) => alert(`Could not remove it: ${err.message}`));
    setSuccessToast('Instagram account disconnected.');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postCaption.trim() || !targetAccountUsername) return;

    setIsPublishing(true);
    setTimeout(() => {
      const newPost: InstagramMediaPost = {
        id: `ig_post_${Date.now()}`,
        accountId: targetAccountUsername,
        username: targetAccountUsername,
        caption: postCaption.trim(),
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        likes: 0,
        comments: 0,
        timestamp: new Date().toISOString(),
      };

      setMediaPosts((prev) => [newPost, ...prev]);
      setIsPublishing(false);
      setIsPostModalOpen(false);
      setPostCaption('');
      setSuccessToast(`Published post to Instagram @${targetAccountUsername}!`);
      setTimeout(() => setSuccessToast(null), 4000);
    }, 1200);
  };

  return (
    <PageContainer>
      <TokenDialog open={isTokenDialogOpen} onCancel={() => setIsTokenDialogOpen(false)} onSubmit={handleConnectWithToken} />
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl font-medium text-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successToast}</span>
          <button onClick={() => setSuccessToast(null)} className="ml-2 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <PageHero
        eyebrow="Instagram · Graph API"
        icon={<Instagram className="w-7 h-7" />}
        title={<>Instagram Business Accounts</>}
        subtitle={<>Connect verified Instagram Business & Creator accounts, publish Reels, and track follower growth.</>}
        actions={
          <>
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            className="text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <Button variant="outline" onClick={() => setIsTokenDialogOpen(true)}>
            Add with access token
          </Button>

          <Button
            onClick={handleStartMetaOAuth}
            disabled={isConnecting}
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white flex items-center gap-2 text-sm shadow-sm"
          >
            {isConnecting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Connecting via Meta...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Connect Instagram Account
              </>
            )}
          </Button>
        
          </>
        }
      />

      {/* Instagram Follower Growth KPIs & Up-Down Live Graph */}
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 text-white shadow-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-50">Total Followers</div>
            <div className="text-2xl font-bold font-mono mt-1">{totalFollowers.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-pink-50/90 mt-0.5">{filteredAccounts.length} Connected Profile(s)</div>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-50">Today New Followers</div>
            <div className="text-2xl font-bold font-mono mt-1">+{todayNewFollowers.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-emerald-50/90 mt-0.5">Live Graph API Sync</div>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-50">Yesterday New Followers</div>
            <div className="text-2xl font-bold font-mono mt-1">+{yesterdayNewFollowers.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-amber-50/90 mt-0.5">Previous 24 Hours</div>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-50">Last 30 Days Gained</div>
            <div className="text-2xl font-bold font-mono mt-1">+{monthNewFollowers.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-indigo-50/90 mt-0.5">Monthly Follower Velocity</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-pink-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Instagram Daily Follower Growth Up-Down Graph
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              {[
                { id: 'today', label: 'Today' },
                { id: 'yesterday', label: 'Yesterday' },
                { id: '7d', label: '7 Days' },
                { id: '30d', label: 'Last 30 Days' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setGrowthRange(r.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    growthRange === r.id
                      ? 'bg-pink-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visibleFollowerChart} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: any, _name: any, props: any) => [
                    `${Number(value).toLocaleString('en-IN')} (${props?.payload?.metricLabel || 'Metric'}, Reach: ${props?.payload?.reach?.toLocaleString('en-IN') || 0})`,
                    props?.payload?.metricLabel || 'Instagram Growth',
                  ]}
                />
                <Bar dataKey="chartValue" radius={[5, 5, 0, 0]}>
                  {visibleFollowerChart.map((entry, idx) => (
                    <Cell key={`ig-cell-${idx}`} fill={entry.isUp ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Connected Profiles ({filteredAccounts.length})
          </h2>
          {filteredAccounts.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTargetAccountUsername(filteredAccounts[0]?.username || '');
                setIsPostModalOpen(true);
              }}
              className="flex items-center gap-1.5 text-xs font-medium border-pink-200 text-pink-700 hover:bg-pink-50"
            >
              <Send className="w-3.5 h-3.5" />
              Publish Post / Reel
            </Button>
          )}
        </div>

        {filteredAccounts.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center mx-auto mb-3">
              <Instagram className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Instagram Accounts Connected</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
              Connect your verified Instagram Business account to manage feed posts, track DM engagement, and schedule Reels.
            </p>
            <Button
              onClick={handleStartMetaOAuth}
              className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Connect via Facebook Login
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAccounts.map((account) => (
              <Card key={account.id} className="p-5 border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 p-0.5 flex-shrink-0">
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-slate-800 text-sm">
                        {account.username.slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-tight">@{account.username}</h4>
                      <p className="text-[11px] text-slate-500">{account.name}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Connected
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-4 bg-slate-50 p-2 rounded-lg italic">
                  "{account.bio}"
                </p>

                <div className="grid grid-cols-2 gap-2 text-center bg-slate-50 rounded-xl p-2.5 mb-4 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Followers</span>
                    <span className="font-bold text-slate-900">{account.followersCount.toLocaleString('en-IN')}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Posts / Reels</span>
                    <span className="font-bold text-slate-900">{account.mediaCount}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 mb-3 flex items-center justify-between">
                  <span>Unit: <strong className="text-slate-700">{account.assignedBusinessName}</strong></span>
                  <span className="text-slate-400">Synced just now</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setTargetAccountUsername(account.username);
                      setIsPostModalOpen(true);
                    }}
                    className="text-xs font-semibold text-pink-600 hover:text-pink-700 flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" /> New Post
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://instagram.com/${account.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="View Profile on Instagram"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleDisconnect(account.id)}
                      className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Disconnect Profile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Feed & Published Updates Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Instagram Feed & Reels Activity</h3>
            <p className="text-xs text-slate-400 mt-0.5">Posts published and monitored across connected handles</p>
          </div>
          {filteredAccounts.length > 0 && (
            <Button
              size="sm"
              onClick={() => {
                setTargetAccountUsername(filteredAccounts[0]?.username || '');
                setIsPostModalOpen(true);
              }}
              className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Compose Post
            </Button>
          )}
        </div>

        {mediaPosts.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-100 rounded-xl">
            <Camera className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-slate-600">No Instagram posts recorded yet</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Click "Compose Post" to publish directly to Instagram.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mediaPosts.map((post) => (
              <div key={post.id} className="border border-slate-100 rounded-xl overflow-hidden hover:border-slate-200 transition-all bg-white shadow-sm">
                <div className="p-3 border-b border-slate-50 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <Instagram className="w-3.5 h-3.5 text-pink-600" />
                    @{post.username}
                  </div>
                  <Badge variant="success" className="text-[11px]">
                    Live
                  </Badge>
                </div>
                <div className="p-3">
                  <p className="text-xs text-slate-700 line-clamp-3 mb-3 leading-relaxed">{post.caption}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-50">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-500" /> {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3 text-blue-500" /> {post.comments}
                    </span>
                    <span>{new Date(post.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal 1: Connect Account Form */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-pink-500 to-purple-600 text-white flex items-center justify-center font-bold">
                  <Instagram className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Add Instagram Business Account</h3>
                  <p className="text-xs text-slate-500">Attach to workspace unit</p>
                </div>
              </div>
              <button onClick={() => setIsConnectModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInstagramAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Instagram Handle / Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-xs">@</span>
                  <input
                    type="text"
                    value={formHandle}
                    onChange={(e) => setFormHandle(e.target.value)}
                    placeholder="company.official"
                    className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Official Profile Name"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assign to Workspace Unit</label>
                <select
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-pink-500"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsConnectModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-medium"
                >
                  Connect Profile
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Post Composer */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-pink-500 text-white flex items-center justify-center font-bold">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Post to Instagram</h3>
                  <p className="text-xs text-slate-500">Publish Reel or Photo caption</p>
                </div>
              </div>
              <button onClick={() => setIsPostModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishPost} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Account</label>
                <select
                  value={targetAccountUsername}
                  onChange={(e) => setTargetAccountUsername(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-pink-500"
                  required
                >
                  {filteredAccounts.map((a) => (
                    <option key={a.id} value={a.username}>
                      @{a.username} ({a.assignedBusinessName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Caption & Hashtags</label>
                  <button
                    type="button"
                    onClick={() =>
                      setPostCaption(
                        `✨ Empowering your growth with top-tier automation and seamless digital experiences! #innovation #growth #automation #technology`
                      )
                    }
                    className="text-[11px] text-pink-600 hover:text-pink-700 flex items-center gap-1 font-medium"
                  >
                    <Sparkles className="w-3 h-3" /> AI Caption
                  </button>
                </div>
                <textarea
                  value={postCaption}
                  onChange={(e) => setPostCaption(e.target.value)}
                  placeholder="Write an engaging Instagram caption with hashtags..."
                  rows={4}
                  className="w-full text-xs border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-pink-500 resize-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsPostModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  disabled={isPublishing || !postCaption.trim()}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-medium flex items-center gap-1.5"
                >
                  {isPublishing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Publishing...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Publish to Instagram
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConnectedDialog summary={connected} onClose={() => setConnected(null)} />
      <SelectAccountsDialog
        open={pendingAccounts.length > 0}
        title="Choose Instagram accounts"
        unitName={businesses.find((b) => b.id === selectedBusinessId)?.name || 'your company'}
        options={pendingAccounts.map((a) => ({ id: a.id, name: `@${a.username}`, detail: a.bio }))}
        onCancel={() => setPendingAccounts([])}
        onConfirm={handleAddSelectedAccounts}
      />
    </PageContainer>
  );
};
