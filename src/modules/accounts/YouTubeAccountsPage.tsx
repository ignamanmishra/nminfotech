import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import { launchGoogleLogin, getOrgGoogleToken, YouTubeDiscoveredChannel } from '@/services/integrations/googleAuth';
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
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  Trash2,
  Youtube,
  Play,
  X,
  TrendingUp,
} from 'lucide-react';

export interface YouTubeChannelItem {
  id: string;
  channelTitle: string;
  customUrl?: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
  assignedBusinessId: string;
  assignedBusinessName: string;
  status: 'CONNECTED' | 'REAUTH_REQUIRED';
  lastSyncedAt: string;
}

export interface YouTubeVideoItem {
  id: string;
  title: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  thumbnailUrl: string;
  channelTitle: string;
}

export const YouTubeAccountsPage: React.FC = () => {
  const { businesses, selectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const [unitFilter, setUnitFilter] = useState<string>(selectedBusinessId);
  const [isConnecting, setIsConnecting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const storageKey = `nm_youtube_channels_${user?.organizationId || 'default'}`;
  const [channels, setChannels] = useState<YouTubeChannelItem[]>(() => {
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
      setChannels(saved ? JSON.parse(saved) : []);
    } catch {
      setChannels([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(channels));
    } catch {
      // ignore
    }
  }, [channels, storageKey]);

  const filteredChannels = channels.filter((c) => {
    if (unitFilter === 'all') return true;
    return c.assignedBusinessId === unitFilter;
  });

  // Discovered channels selector modal (no useless manual form)
  const [discoveredChannels, setDiscoveredChannels] = useState<YouTubeDiscoveredChannel[]>([]);
  const [selectedChannelIds, setSelectedChannelIds] = useState<Record<string, boolean>>({});
  const [channelUnitMap, setChannelUnitMap] = useState<Record<string, string>>({});
  const [isSelectorModalOpen, setIsSelectorModalOpen] = useState(false);
  const [youtubeApiError, setYoutubeApiError] = useState<string | null>(null);
  const [isSyncingStats, setIsSyncingStats] = useState(false);
  const [recentVideos, setRecentVideos] = useState<
    Array<{ id: string; title: string; views: number; likes: number; publishedAt: string; isShort: boolean }>
  >([]);
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(isSyncingStats || isConnecting);
    return () => setPageDataLoading(false);
  }, [isSyncingStats, isConnecting, setPageDataLoading]);

  const fetchYouTubeVideos = useCallback(async () => {
    const token = getOrgGoogleToken(user?.organizationId);
    if (!token || filteredChannels.length === 0) {
      setRecentVideos([]);
      return;
    }
    const items: Array<{
      id: string;
      title: string;
      views: number;
      likes: number;
      publishedAt: string;
      isShort: boolean;
    }> = [];
    for (const ch of filteredChannels) {
      try {
        const chRes = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${encodeURIComponent(ch.id)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const chJson = await chRes.json();
        const uploadsId = chJson?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
        if (!uploadsId) continue;
        const plRes = await fetch(
          `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(
            uploadsId
          )}&maxResults=25`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const plJson = await plRes.json();
        const ids = (plJson?.items || []).map((i: any) => i?.contentDetails?.videoId).filter(Boolean);
        if (ids.length === 0) continue;
        const vidRes = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${ids.join(',')}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const vidJson = await vidRes.json();
        for (const v of vidJson?.items || []) {
          const dur = String(v?.contentDetails?.duration || '');
          const isShort =
            /^PT(\d+S|1M0S)$/i.test(dur) ||
            (v?.snippet?.title || '').toLowerCase().includes('#short');
          items.push({
            id: v.id,
            title: v?.snippet?.title || 'YouTube Video',
            views: Number(v?.statistics?.viewCount || 0),
            likes: Number(v?.statistics?.likeCount || 0),
            publishedAt: v?.snippet?.publishedAt || new Date().toISOString(),
            isShort,
          });
        }
      } catch {
        // ignore per-channel error
      }
    }
    items.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
    setRecentVideos(items);
  }, [filteredChannels.length, user?.organizationId]);

  useEffect(() => {
    fetchYouTubeVideos();
  }, [fetchYouTubeVideos]);

  const videoTrendData = useMemo(() => {
    return recentVideos.slice(-15).map((v, idx, arr) => ({
      label: new Date(v.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      title: v.title,
      views: v.views,
      likes: v.likes,
      isUp: idx === 0 ? true : v.views >= arr[idx - 1].views,
    }));
  }, [recentVideos]);

  const handleLaunchGoogleLogin = async () => {
    setIsConnecting(true);
    setYoutubeApiError(null);
    try {
      const res = await launchGoogleLogin(undefined, user?.organizationId);
      if (!res.success) {
        setYoutubeApiError(res.error || 'Google OAuth cancelled or failed.');
        return;
      }

      if (res.youtubeError) {
        setYoutubeApiError(res.youtubeError);
        return;
      }

      const found = res.youtubeChannels || [];
      if (found.length === 0) {
        setYoutubeApiError('No YouTube channels were found on this Google account. Create a YouTube channel on that Google account first, then reconnect.');
        return;
      }

      const defaultUnit = businesses[0]?.id || 'main';
      const initialSelected: Record<string, boolean> = {};
      const initialUnits: Record<string, string> = {};
      found.forEach((ch) => {
        initialSelected[ch.id] = true;
        initialUnits[ch.id] = defaultUnit;
      });

      setDiscoveredChannels(found);
      setSelectedChannelIds(initialSelected);
      setChannelUnitMap(initialUnits);
      setIsSelectorModalOpen(true);
    } catch (err: unknown) {
      setYoutubeApiError(err instanceof Error ? err.message : 'Google Auth Error');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConfirmSelectedChannels = () => {
    const chosen = discoveredChannels.filter((ch) => selectedChannelIds[ch.id]);
    if (chosen.length === 0) return;

    const newItems: YouTubeChannelItem[] = chosen.map((ch) => {
      const unitId = channelUnitMap[ch.id] || businesses[0]?.id || 'main';
      const assignedBiz = businesses.find((b) => b.id === unitId);
      return {
        id: ch.id,
        channelTitle: ch.title,
        customUrl: ch.customUrl || `@${ch.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        subscriberCount: Number(ch.subscriberCount || 0),
        videoCount: Number(ch.videoCount || 0),
        viewCount: Number(ch.viewCount || 0),
        assignedBusinessId: unitId,
        assignedBusinessName: assignedBiz?.name || 'Primary Workspace',
        status: 'CONNECTED',
        lastSyncedAt: new Date().toISOString(),
      };
    });

    setChannels((prev) => {
      const map = new Map(prev.map((c) => [c.id, c]));
      newItems.forEach((item) => map.set(item.id, item));
      return Array.from(map.values());
    });

    setIsSelectorModalOpen(false);
    setSuccessToast(`Connected ${newItems.length} YouTube Channel(s) with live stats!`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleRefreshYouTubeStats = async () => {
    const token = getOrgGoogleToken(user?.organizationId);
    if (!token) {
      handleLaunchGoogleLogin();
      return;
    }
    setIsSyncingStats(true);
    setYoutubeApiError(null);
    try {
      const res = await fetch(
        'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (!res.ok) {
        setYoutubeApiError(data?.error?.message || `YouTube API HTTP ${res.status}`);
        return;
      }
      const liveMap = new Map<string, any>((data.items || []).map((it: any) => [it.id, it]));
      setChannels((prev) =>
        prev.map((ch) => {
          const live = liveMap.get(ch.id);
          if (!live) return ch;
          return {
            ...ch,
            channelTitle: live.snippet?.title || ch.channelTitle,
            subscriberCount: Number(live.statistics?.subscriberCount || ch.subscriberCount),
            videoCount: Number(live.statistics?.videoCount || ch.videoCount),
            viewCount: Number(live.statistics?.viewCount || ch.viewCount),
            lastSyncedAt: new Date().toISOString(),
          };
        })
      );
      setSuccessToast('YouTube channel stats synced live!');
      setTimeout(() => setSuccessToast(null), 3000);
    } finally {
      setIsSyncingStats(false);
    }
  };

  const handleDisconnect = (id: string) => {
    if (!confirm('Disconnect this YouTube Channel from your workspace?')) return;
    setChannels((prev) => prev.filter((c) => c.id !== id));
    setSuccessToast('YouTube Channel disconnected.');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  return (
    <PageContainer>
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold">
              <Youtube className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">YouTube Channels</h1>
            <Badge variant="danger" className="text-xs">
              Google YouTube Data API v3
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Connect verified YouTube Channels, track subscriber growth, and monitor video view analytics per unit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            className="text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="all">All Workspace Units</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            onClick={handleRefreshYouTubeStats}
            isLoading={isSyncingStats}
            className="text-xs flex items-center gap-1.5"
          >
            {!isSyncingStats && <RefreshCw className="w-3.5 h-3.5 text-red-600" />}
            {isSyncingStats ? 'Syncing...' : 'Sync Stats'}
          </Button>

          <Button
            onClick={handleLaunchGoogleLogin}
            isLoading={isConnecting}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white flex items-center gap-2 text-xs font-bold shadow-sm"
          >
            {!isConnecting && <Plus className="w-4 h-4" />}
            {isConnecting ? 'Connecting via Google...' : 'Connect YouTube Channel'}
          </Button>
        </div>
      </div>

      {/* Vibrant Colourful Matrix KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 text-white shadow-md shadow-red-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-50">Connected Channels</div>
          <div className="text-3xl font-black font-mono mt-1">{filteredChannels.length}</div>
          <div className="text-[11px] text-rose-50/90 mt-1">Assigned to units</div>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-50">Total Subscribers</div>
          <div className="text-3xl font-black font-mono mt-1">
            {filteredChannels.reduce((s, c) => s + c.subscriberCount, 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-50/90 mt-1">Live YouTube Data API v3</div>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-orange-400 text-white shadow-md shadow-orange-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-50">Total Videos</div>
          <div className="text-3xl font-black font-mono mt-1">
            {filteredChannels.reduce((s, c) => s + c.videoCount, 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-orange-50/90 mt-1">Uploaded across channels</div>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-500 text-white shadow-md shadow-indigo-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-50">Total Channel Views</div>
          <div className="text-3xl font-black font-mono mt-1">
            {filteredChannels.reduce((s, c) => s + c.viewCount, 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-indigo-50/90 mt-1">Cumulative video views</div>
        </div>
      </div>

      {/* YouTube Views & Uploads Up-Down Live Graph */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-red-600" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
              YouTube Video &amp; Shorts Performance Up-Down Graph (Live API)
            </h3>
          </div>
          <span className="text-[11px] font-bold text-slate-500">
            {recentVideos.length} Recent Uploads • {recentVideos.filter((v) => v.isShort).length} Shorts
          </span>
        </div>
        {videoTrendData.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Connect your YouTube channel or click <b>Sync Stats</b> to load live video &amp; shorts view trends.
          </div>
        ) : (
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={videoTrendData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: any, _name: any, props: any) => [
                    `${Number(value).toLocaleString('en-IN')} views (Likes: ${props?.payload?.likes || 0})`,
                    props?.payload?.title || 'Video',
                  ]}
                />
                <Bar dataKey="views" radius={[5, 5, 0, 0]}>
                  {videoTrendData.map((entry, idx) => (
                    <Cell key={`yt-cell-${idx}`} fill={entry.isUp ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {youtubeApiError && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col gap-1">
          <span className="font-bold">YouTube Data API v3 Notice:</span>
          <span className="font-mono text-[11px] break-all">{youtubeApiError}</span>
          <span className="text-[11px] text-amber-700">
            Ensure <b>YouTube Data API v3</b> is enabled in your Google Cloud Console project and your Google account has a YouTube channel.
          </span>
        </div>
      )}

      {/* Channels Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Connected Channels ({filteredChannels.length})
          </h2>
        </div>

        {filteredChannels.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Youtube className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No YouTube Channels Connected</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
              Connect your official YouTube Channel using Google OAuth to sync video uploads, track subscriber counts, and monitor engagement.
            </p>
            <Button
              onClick={handleLaunchGoogleLogin}
              className="bg-red-600 hover:bg-red-700 text-white text-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Sign in with Google
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredChannels.map((channel) => (
              <Card key={channel.id} className="p-5 border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-red-600 text-white font-bold text-lg flex items-center justify-center flex-shrink-0">
                      <Play className="w-6 h-6 fill-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-tight line-clamp-1">{channel.channelTitle}</h4>
                      <p className="text-[11px] text-slate-500">{channel.customUrl || '@channel'}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Connected
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5 mb-4 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Subscribers</span>
                    <span className="font-bold text-slate-900">{channel.subscriberCount.toLocaleString('en-IN')}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Videos</span>
                    <span className="font-bold text-slate-900">{channel.videoCount}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Total Views</span>
                    <span className="font-bold text-slate-900">{(channel.viewCount / 1000).toFixed(1)}k</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 mb-3 flex items-center justify-between">
                  <span>Unit: <strong className="text-slate-700">{channel.assignedBusinessName}</strong></span>
                  <span className="text-slate-400">Synced just now</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <a
                    href={`https://youtube.com/${channel.customUrl || ''}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" /> View Channel
                  </a>

                  <button
                    onClick={() => handleDisconnect(channel.id)}
                    className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Disconnect Channel"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Select Discovered YouTube Channels */}
      {isSelectorModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold">
                  <Youtube className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Select YouTube Channels to Connect</h3>
                  <p className="text-xs text-slate-500">
                    Found {discoveredChannels.length} channel(s) on your Google account. Assign each to a unit.
                  </p>
                </div>
              </div>
              <button onClick={() => setIsSelectorModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {discoveredChannels.map((ch) => {
                const checked = Boolean(selectedChannelIds[ch.id]);
                return (
                  <div
                    key={ch.id}
                    className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      checked ? 'border-red-300 bg-red-50/40' : 'border-slate-200 bg-slate-50/50 opacity-75'
                    }`}
                  >
                    <label className="flex items-center gap-3 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedChannelIds((prev) => ({ ...prev, [ch.id]: e.target.checked }))
                        }
                        className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                      />
                      {ch.thumbnailUrl ? (
                        <img src={ch.thumbnailUrl} alt={ch.title} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xs">
                          YT
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-xs text-slate-900">{ch.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {Number(ch.subscriberCount).toLocaleString('en-IN')} subscribers • {ch.videoCount} videos • {Number(ch.viewCount).toLocaleString('en-IN')} views
                        </div>
                      </div>
                    </label>

                    <select
                      value={channelUnitMap[ch.id] || businesses[0]?.id || 'main'}
                      onChange={(e) =>
                        setChannelUnitMap((prev) => ({ ...prev, [ch.id]: e.target.value }))
                      }
                      className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white text-slate-700"
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsSelectorModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                type="button"
                onClick={handleConfirmSelectedChannels}
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold"
              >
                Add Selected Channel(s)
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
