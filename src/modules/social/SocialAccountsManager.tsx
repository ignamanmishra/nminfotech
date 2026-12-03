import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import { launchGoogleLogin, getOrgGoogleToken } from '@/services/integrations/googleAuth';
import {
  startFacebookOAuthPopup,
  fetchFacebookUserAndPages,
} from '@/services/integrations/facebookOAuthService';
import { getOrgGmbStateFromSupabase } from '@/services/saas/superAdminService';
import { CompanyEscalationModal } from '@/components/settings/CompanyEscalationModal';
import {
  detectTwoDayInactivity,
  dispatchEscalationAlert,
  isNegativeSocialComment,
} from '@/services/integrations/escalationService';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Share2,
  CheckCircle2,
  Trash2,
  Youtube,
  Instagram,
  RefreshCw,
  ExternalLink,
  MapPin,
  Heart,
  MessageCircle,
  Film,
  Image as ImageIcon,
  TrendingUp,
  Calendar,
  Sparkles,
  AlertTriangle,
  Settings,
} from 'lucide-react';

export interface ConnectedSocialAccount {
  id: string;
  platform: 'facebook_page' | 'instagram' | 'youtube' | 'google_business';
  externalId: string;
  name: string;
  details: string;
  metrics: string;
  assignedBusinessId: string;
  accessToken?: string;
  liveUrl: string;
}

export interface LiveSocialPost {
  id: string;
  platform: 'facebook' | 'instagram' | 'youtube';
  kind: 'reel' | 'post' | 'short' | 'video';
  accountName: string;
  assignedBusinessId: string;
  caption: string;
  mediaUrl?: string;
  permalink: string;
  publishedAt: string;
  likes: number;
  commentsCount: number;
  shares: number;
  reach: number;
  latestComments: Array<{ id: string; author: string; text: string; createdAt?: string }>;
}

export const INITIAL_META_LIVE_ASSETS: ConnectedSocialAccount[] = [];

export const SocialAccountsManager: React.FC = () => {
  const { user } = useAuth();
  const { businesses, selectedBusinessId } = useBusiness();

  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    'default';

  const [unitFilter, setUnitFilter] = useState<string>(selectedBusinessId || 'all');
  const [platformTab, setPlatformTab] = useState<'all' | 'facebook' | 'instagram' | 'youtube' | 'accounts'>('all');
  const [accounts, setAccounts] = useState<ConnectedSocialAccount[]>([]);
  const [posts, setPosts] = useState<LiveSocialPost[]>([]);
  const [fbReachTotal, setFbReachTotal] = useState<number>(0);
  const [igReachTotal, setIgReachTotal] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(isLoading);
    return () => setPageDataLoading(false);
  }, [isLoading, setPageDataLoading]);

  useEffect(() => {
    setUnitFilter(selectedBusinessId || 'all');
  }, [selectedBusinessId]);

  const loadConnectedAccountsAndPosts = useCallback(async () => {
    setIsLoading(true);
    const mergedAccounts: ConnectedSocialAccount[] = [];
    const livePosts: LiveSocialPost[] = [];
    let totalFbReach = 0;
    let totalIgReach = 0;

    // 1. Load Facebook Pages for this company
    let fbPages: any[] = [];
    try {
      const rawFb = localStorage.getItem(`nm_facebook_pages_${effectiveOrgId}`);
      fbPages = rawFb ? JSON.parse(rawFb) : [];
      if (!Array.isArray(fbPages)) fbPages = [];
    } catch {
      fbPages = [];
    }

    for (const p of fbPages) {
      mergedAccounts.push({
        id: `fb-${p.id}`,
        platform: 'facebook_page',
        externalId: p.id,
        name: p.name,
        details: p.category || 'Facebook Page',
        metrics: `${Number(p.fanCount || 0).toLocaleString('en-IN')} Followers`,
        assignedBusinessId: p.assignedBusinessId || 'all',
        accessToken: p.accessToken,
        liveUrl: `https://facebook.com/${p.id}`,
      });

      const globalMetaToken =
        localStorage.getItem(`nm_meta_user_token_${effectiveOrgId}`) ||
        localStorage.getItem(`nm_meta_ads_token_${effectiveOrgId}`) ||
        localStorage.getItem('sbh_meta_user_token') ||
        '';
      const fbToken = p.accessToken || globalMetaToken;
      if (fbToken) {
        try {
          const postsRes = await fetch(
            `https://graph.facebook.com/v21.0/${p.id}/posts?fields=id,message,created_time,permalink_url,full_picture,attachments{media_type},likes.summary(true),comments.summary(true){id,from,message,created_time},shares&limit=25&access_token=${encodeURIComponent(
              fbToken
            )}`
          );
          const postsJson = await postsRes.json();
          const seenFbIds = new Set<string>();
          if (Array.isArray(postsJson?.data)) {
            for (const post of postsJson.data) {
              seenFbIds.add(post.id);
              const attachType = post?.attachments?.data?.[0]?.media_type;
              const isReel = Boolean(
                post?.permalink_url?.includes('/reel/') || attachType === 'video'
              );
              const likes = Number(post?.likes?.summary?.total_count || 0);
              const commentsCount = Number(post?.comments?.summary?.total_count || 0);
              const shares = Number(post?.shares?.count || 0);
              const commentsArr = Array.isArray(post?.comments?.data)
                ? post.comments.data.slice(0, 3).map((c: any) => ({
                    id: c.id || String(Math.random()),
                    author: c.from?.name || 'Facebook User',
                    text: c.message || '',
                    createdAt: c.created_time,
                  }))
                : [];

              livePosts.push({
                id: `fb-post-${post.id}`,
                platform: 'facebook',
                kind: isReel ? 'reel' : 'post',
                accountName: p.name,
                assignedBusinessId: p.assignedBusinessId || 'all',
                caption: post.message || `${p.name} ${isReel ? 'Reel' : 'Post'}`,
                mediaUrl: post.full_picture || undefined,
                permalink: post.permalink_url || `https://facebook.com/${post.id}`,
                publishedAt: post.created_time || new Date().toISOString(),
                likes,
                commentsCount,
                shares,
                reach: Number(p.fanCount || 0) > 0 ? Math.max(likes * 4 + commentsCount * 6, 0) : 0,
                latestComments: commentsArr,
              });
            }
          }

          // Also fetch Facebook Reels explicitly (video_reels endpoint)
          try {
            const reelsRes = await fetch(
              `https://graph.facebook.com/v21.0/${p.id}/video_reels?fields=id,description,created_time,permalink_url,picture&limit=20&access_token=${encodeURIComponent(
                fbToken
              )}`
            );
            const reelsJson = await reelsRes.json();
            if (Array.isArray(reelsJson?.data)) {
              for (const reel of reelsJson.data) {
                if (seenFbIds.has(reel.id)) continue;
                livePosts.push({
                  id: `fb-reel-${reel.id}`,
                  platform: 'facebook',
                  kind: 'reel',
                  accountName: p.name,
                  assignedBusinessId: p.assignedBusinessId || 'all',
                  caption: reel.description || `${p.name} Facebook Reel`,
                  mediaUrl: reel.picture || undefined,
                  permalink: reel.permalink_url || `https://facebook.com/${p.id}/reels`,
                  publishedAt: reel.created_time || new Date().toISOString(),
                  likes: 0,
                  commentsCount: 0,
                  shares: 0,
                  reach: 0,
                  latestComments: [],
                });
              }
            }
          } catch {
            // ignore if video_reels is not permitted
          }

          // Fetch Page Reach insight (last 28 days / day)
          const insightRes = await fetch(
            `https://graph.facebook.com/v21.0/${p.id}/insights?metric=page_impressions_unique&period=days_28&access_token=${encodeURIComponent(
              fbToken
            )}`
          );
          const insightJson = await insightRes.json();
          const val = insightJson?.data?.[0]?.values?.[0]?.value;
          if (typeof val === 'number') totalFbReach += val;
        } catch {
          // ignore per-page API error
        }
      }
    }

    // 2. Load Instagram Business Accounts for this company
    let igAccounts: any[] = [];
    try {
      const rawIg = localStorage.getItem(`nm_instagram_accounts_${effectiveOrgId}`);
      igAccounts = rawIg ? JSON.parse(rawIg) : [];
      if (!Array.isArray(igAccounts)) igAccounts = [];
    } catch {
      igAccounts = [];
    }

    for (const ig of igAccounts) {
      mergedAccounts.push({
        id: `ig-${ig.id}`,
        platform: 'instagram',
        externalId: ig.id,
        name: `@${ig.username || ig.name}`,
        details: ig.bio || 'Instagram Business',
        metrics: `${Number(ig.followersCount || 0).toLocaleString('en-IN')} Followers`,
        assignedBusinessId: ig.assignedBusinessId || 'all',
        accessToken: ig.accessToken,
        liveUrl: `https://instagram.com/${ig.username || ''}`,
      });

      const globalIgMetaToken =
        localStorage.getItem(`nm_meta_user_token_${effectiveOrgId}`) ||
        localStorage.getItem(`nm_meta_ads_token_${effectiveOrgId}`) ||
        localStorage.getItem('sbh_meta_user_token') ||
        '';
      const igToken = ig.accessToken || globalIgMetaToken;
      if (igToken) {
        try {
          const mediaRes = await fetch(
            `https://graph.facebook.com/v21.0/${ig.id}/media?fields=id,caption,media_type,media_product_type,permalink,thumbnail_url,media_url,timestamp,like_count,comments_count,comments.limit(3){id,username,text,timestamp}&limit=25&access_token=${encodeURIComponent(
              igToken
            )}`
          );
          const mediaJson = await mediaRes.json();
          if (Array.isArray(mediaJson?.data)) {
            for (const m of mediaJson.data) {
              const isReel = m.media_product_type === 'REELS' || m.media_type === 'VIDEO';
              const likes = Number(m.like_count || 0);
              const commentsCount = Number(m.comments_count || 0);
              const commentsArr = Array.isArray(m.comments?.data)
                ? m.comments.data.slice(0, 3).map((c: any) => ({
                    id: c.id || String(Math.random()),
                    author: c.username ? `@${c.username}` : 'Instagram User',
                    text: c.text || '',
                    createdAt: c.timestamp,
                  }))
                : [];

              livePosts.push({
                id: `ig-post-${m.id}`,
                platform: 'instagram',
                kind: isReel ? 'reel' : 'post',
                accountName: `@${ig.username || ig.name}`,
                assignedBusinessId: ig.assignedBusinessId || 'all',
                caption: m.caption || `Instagram ${isReel ? 'Reel' : 'Post'}`,
                mediaUrl: m.thumbnail_url || m.media_url || undefined,
                permalink: m.permalink || `https://instagram.com/${ig.username || ''}`,
                publishedAt: m.timestamp || new Date().toISOString(),
                likes,
                commentsCount,
                shares: 0,
                reach: likes * 5 + commentsCount * 8,
                latestComments: commentsArr,
              });
            }
          }

          const igInsightRes = await fetch(
            `https://graph.facebook.com/v21.0/${ig.id}/insights?metric=reach&period=days_28&access_token=${encodeURIComponent(
              igToken
            )}`
          );
          const igInsightJson = await igInsightRes.json();
          const val = igInsightJson?.data?.[0]?.values?.[0]?.value;
          if (typeof val === 'number') totalIgReach += val;
        } catch {
          // ignore per-IG error
        }
      }
    }

    // 3. Load YouTube Channels & Fetch Videos/Shorts for this company
    try {
      const rawYt =
        localStorage.getItem(`nm_youtube_channels_${effectiveOrgId}`) ||
        localStorage.getItem(`nm_youtube_channels_${user?.organizationId || 'default'}`);
      const ytList = rawYt ? JSON.parse(rawYt) : [];
      const googleToken =
        getOrgGoogleToken(effectiveOrgId) || getOrgGoogleToken(user?.organizationId);

      if (Array.isArray(ytList)) {
        for (const c of ytList) {
          mergedAccounts.push({
            id: `yt-${c.id}`,
            platform: 'youtube',
            externalId: c.id,
            name: c.channelTitle || 'YouTube Channel',
            details: c.customUrl || 'YouTube Data API v3',
            metrics: `${Number(c.subscriberCount || 0).toLocaleString('en-IN')} Subscribers`,
            assignedBusinessId: c.assignedBusinessId || 'all',
            liveUrl: `https://youtube.com/${c.customUrl || `channel/${c.id}`}`,
          });

          if (googleToken && c.id) {
            try {
              const chRes = await fetch(
                `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${encodeURIComponent(
                  c.id
                )}`,
                { headers: { Authorization: `Bearer ${googleToken}` } }
              );
              const chJson = await chRes.json();
              const uploadsId =
                chJson?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
              if (uploadsId) {
                const plRes = await fetch(
                  `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(
                    uploadsId
                  )}&maxResults=25`,
                  { headers: { Authorization: `Bearer ${googleToken}` } }
                );
                const plJson = await plRes.json();
                const videoIds = (plJson?.items || [])
                  .map((it: any) => it?.contentDetails?.videoId)
                  .filter(Boolean);

                if (videoIds.length > 0) {
                  const vidRes = await fetch(
                    `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoIds.join(
                      ','
                    )}`,
                    { headers: { Authorization: `Bearer ${googleToken}` } }
                  );
                  const vidJson = await vidRes.json();
                  for (const v of vidJson?.items || []) {
                    const dur = String(v?.contentDetails?.duration || '');
                    const isShort =
                      /^PT(\d+S|1M0S)$/i.test(dur) ||
                      (v?.snippet?.title || '').toLowerCase().includes('#short');
                    const likes = Number(v?.statistics?.likeCount || 0);
                    const commentsCount = Number(v?.statistics?.commentCount || 0);
                    const views = Number(v?.statistics?.viewCount || 0);

                    livePosts.push({
                      id: `yt-vid-${v.id}`,
                      platform: 'youtube',
                      kind: isShort ? 'short' : 'video',
                      accountName: c.channelTitle || 'YouTube Channel',
                      assignedBusinessId: c.assignedBusinessId || 'all',
                      caption: v?.snippet?.title || 'YouTube Video',
                      mediaUrl:
                        v?.snippet?.thumbnails?.medium?.url ||
                        v?.snippet?.thumbnails?.default?.url,
                      permalink: isShort
                        ? `https://www.youtube.com/shorts/${v.id}`
                        : `https://www.youtube.com/watch?v=${v.id}`,
                      publishedAt: v?.snippet?.publishedAt || new Date().toISOString(),
                      likes,
                      commentsCount,
                      shares: 0,
                      reach: views,
                      latestComments: [],
                    });
                  }
                }
              }
            } catch {
              // ignore per-channel YouTube fetch error
            }
          }
        }
      }
    } catch {
      // ignore
    }

    // 3b. Merge any cached FB/IG posts saved from FacebookAccountsPage / InstagramAccountsPage if not already fetched live
    try {
      const seenPostIds = new Set(livePosts.map((lp) => lp.id));
      const rawFbPosts =
        localStorage.getItem(`nm_facebook_posts_${effectiveOrgId}`) ||
        localStorage.getItem(`nm_fb_posts_${effectiveOrgId}`);
      if (rawFbPosts) {
        const parsed = JSON.parse(rawFbPosts);
        if (Array.isArray(parsed)) {
          for (const fp of parsed) {
            const id = `fb-post-${fp.id}`;
            if (seenPostIds.has(id)) continue;
            seenPostIds.add(id);
            const matchedAcc = mergedAccounts.find((a) => a.platform === 'facebook_page' && (a.externalId === fp.pageId || a.name === fp.pageName));
            livePosts.push({
              id,
              platform: 'facebook',
              kind: fp.isReel ? 'reel' : 'post',
              accountName: fp.pageName || matchedAcc?.name || 'Facebook Page',
              assignedBusinessId: matchedAcc?.assignedBusinessId || 'all',
              caption: fp.message || fp.caption || 'Facebook Post',
              mediaUrl: fp.imageUrl || fp.full_picture,
              permalink: fp.permalink || `https://facebook.com/${fp.pageId || ''}`,
              publishedAt: fp.createdAt || fp.timestamp || new Date().toISOString(),
              likes: Number(fp.likes || 0),
              commentsCount: Number(fp.comments || 0),
              shares: Number(fp.shares || 0),
              reach: Number(fp.reach || 0),
              latestComments: [],
            });
          }
        }
      }

      const rawIgPosts =
        localStorage.getItem(`nm_ig_posts_${effectiveOrgId}`) ||
        localStorage.getItem(`nm_ig_posts_${user?.organizationId || 'default'}`);
      if (rawIgPosts) {
        const parsed = JSON.parse(rawIgPosts);
        if (Array.isArray(parsed)) {
          for (const ip of parsed) {
            const id = `ig-post-${ip.id}`;
            if (seenPostIds.has(id)) continue;
            seenPostIds.add(id);
            const matchedAcc = mergedAccounts.find((a) => a.platform === 'instagram' && a.externalId === ip.accountId);
            livePosts.push({
              id,
              platform: 'instagram',
              kind: ip.mediaType === 'VIDEO' ? 'reel' : 'post',
              accountName: `@${ip.username || 'instagram'}`,
              assignedBusinessId: matchedAcc?.assignedBusinessId || 'all',
              caption: ip.caption || 'Instagram Post',
              mediaUrl: ip.mediaUrl,
              permalink: `https://instagram.com/${ip.username || ''}`,
              publishedAt: ip.timestamp || new Date().toISOString(),
              likes: Number(ip.likes || 0),
              commentsCount: Number(ip.comments || 0),
              shares: 0,
              reach: Number(ip.likes || 0) * 5 + Number(ip.comments || 0) * 8,
              latestComments: [],
            });
          }
        }
      }
    } catch {
      // ignore cache parse errors
    }

    // 4. Load GMB Locations strictly from Supabase
    try {
      const sbGmb = await getOrgGmbStateFromSupabase(effectiveOrgId);
      for (const loc of sbGmb.gmbLocations || []) {
        mergedAccounts.push({
          id: `gmb-${loc.id}`,
          platform: 'google_business',
          externalId: loc.externalLocationId || loc.id,
          name: loc.locationName,
          details: loc.address || 'Google Business Profile',
          metrics: 'Verified GMB Profile',
          assignedBusinessId: loc.assignedBusinessId || 'all',
          liveUrl: 'https://business.google.com',
        });
      }
    } catch {
      // ignore
    }

    livePosts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    setAccounts(mergedAccounts);
    setPosts(livePosts);
    setFbReachTotal(
      totalFbReach > 0
        ? totalFbReach
        : livePosts.filter((p) => p.platform === 'facebook').reduce((s, p) => s + p.reach, 0)
    );
    setIgReachTotal(
      totalIgReach > 0
        ? totalIgReach
        : livePosts.filter((p) => p.platform === 'instagram').reduce((s, p) => s + p.reach, 0)
    );
    setIsLoading(false);
  }, [effectiveOrgId]);

  useEffect(() => {
    loadConnectedAccountsAndPosts();
  }, [loadConnectedAccountsAndPosts]);

  const handleConnectMeta = async () => {
    setIsConnecting(true);
    try {
      const authRes = await startFacebookOAuthPopup();
      if (!authRes.success || !authRes.accessToken) {
        setNotice(authRes.error || 'Facebook login cancelled.');
        return;
      }
      const discovery = await fetchFacebookUserAndPages(authRes.accessToken);
      if (discovery.success && discovery.pages) {
        const targetUnit = unitFilter !== 'all' ? unitFilter : businesses[0]?.id || 'all';
        const targetBiz = businesses.find((b) => b.id === targetUnit);

        const fbItems = discovery.pages.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category || 'Facebook Page',
          fanCount: p.fanCount || 0,
          assignedBusinessId: targetUnit,
          assignedBusinessName: targetBiz?.name || 'All Units',
          accessToken: p.accessToken || authRes.accessToken!,
          status: 'CONNECTED',
          lastSyncedAt: new Date().toISOString(),
          igAccount: p.igAccount,
        }));

        const rawFb = localStorage.getItem(`nm_facebook_pages_${effectiveOrgId}`);
        const prevFb = rawFb ? JSON.parse(rawFb) : [];
        const fbIds = new Set(fbItems.map((i) => i.id));
        localStorage.setItem(
          `nm_facebook_pages_${effectiveOrgId}`,
          JSON.stringify([...fbItems, ...(Array.isArray(prevFb) ? prevFb.filter((p: any) => !fbIds.has(p.id)) : [])])
        );

        const igItems = discovery.pages
          .filter((p) => p.igAccount?.id)
          .map((p) => ({
            id: p.igAccount!.id,
            username: p.igAccount!.username || p.name,
            name: p.igAccount!.username || p.name,
            followersCount: 0,
            mediaCount: 0,
            profilePictureUrl: p.igAccount!.profilePictureUrl,
            bio: `Linked to ${p.name}`,
            assignedBusinessId: targetUnit,
            assignedBusinessName: targetBiz?.name || 'All Units',
            accessToken: p.accessToken || authRes.accessToken!,
            status: 'CONNECTED',
            lastSyncedAt: new Date().toISOString(),
          }));

        if (igItems.length > 0) {
          const rawIg = localStorage.getItem(`nm_instagram_accounts_${effectiveOrgId}`);
          const prevIg = rawIg ? JSON.parse(rawIg) : [];
          const igIds = new Set(igItems.map((i) => i.id));
          localStorage.setItem(
            `nm_instagram_accounts_${effectiveOrgId}`,
            JSON.stringify([...igItems, ...(Array.isArray(prevIg) ? prevIg.filter((a: any) => !igIds.has(a.id)) : [])])
          );
        }

        setNotice(`Connected ${fbItems.length} Facebook Page(s) and ${igItems.length} Instagram account(s)!`);
        await loadConnectedAccountsAndPosts();
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnectAccount = (acc: ConnectedSocialAccount) => {
    if (!confirm(`Disconnect "${acc.name}" from this workspace?`)) return;
    if (acc.platform === 'facebook_page') {
      const prev = JSON.parse(localStorage.getItem(`nm_facebook_pages_${effectiveOrgId}`) || '[]');
      localStorage.setItem(
        `nm_facebook_pages_${effectiveOrgId}`,
        JSON.stringify(prev.filter((p: any) => p.id !== acc.externalId))
      );
    } else if (acc.platform === 'instagram') {
      const prev = JSON.parse(localStorage.getItem(`nm_instagram_accounts_${effectiveOrgId}`) || '[]');
      localStorage.setItem(
        `nm_instagram_accounts_${effectiveOrgId}`,
        JSON.stringify(prev.filter((a: any) => a.id !== acc.externalId))
      );
    } else if (acc.platform === 'youtube') {
      const prev = JSON.parse(localStorage.getItem(`nm_youtube_channels_${effectiveOrgId}`) || '[]');
      localStorage.setItem(
        `nm_youtube_channels_${effectiveOrgId}`,
        JSON.stringify(prev.filter((c: any) => c.id !== acc.externalId))
      );
    }
    loadConnectedAccountsAndPosts();
  };

  // Strict Unit Filtering
  const unitAccounts = accounts.filter(
    (a) => unitFilter === 'all' || a.assignedBusinessId === unitFilter
  );
  const unitPosts = posts.filter(
    (p) => unitFilter === 'all' || p.assignedBusinessId === unitFilter
  );

  const visiblePosts = unitPosts.filter((p) => {
    if (platformTab === 'facebook') return p.platform === 'facebook';
    if (platformTab === 'instagram') return p.platform === 'instagram';
    if (platformTab === 'youtube') return p.platform === 'youtube';
    return true;
  });

  const ytVideos = unitPosts.filter((p) => p.platform === 'youtube' && p.kind === 'video').length;
  const ytShorts = unitPosts.filter((p) => p.platform === 'youtube' && p.kind === 'short').length;

  const inactivityAlerts = useMemo(
    () =>
      detectTwoDayInactivity({
        hasFacebookAccount: unitAccounts.some((a) => a.platform === 'facebook_page'),
        hasInstagramAccount: unitAccounts.some((a) => a.platform === 'instagram'),
        hasYoutubeAccount: unitAccounts.some((a) => a.platform === 'youtube'),
        posts: unitPosts.map((p) => ({ platform: p.platform, publishedAt: p.publishedAt })),
      }),
    [unitAccounts, unitPosts]
  );

  const negativeCommentPosts = useMemo(
    () =>
      unitPosts.filter((p) =>
        p.latestComments.some((c) => isNegativeSocialComment(c.text))
      ),
    [unitPosts]
  );

  const monthlyPlatformTrend = useMemo(() => {
    const buckets: Array<{
      key: string;
      label: string;
      facebook: number;
      instagram: number;
      youtube: number;
    }> = [];
    const nowDate = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(nowDate.getFullYear(), nowDate.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      buckets.push({ key, label, facebook: 0, instagram: 0, youtube: 0 });
    }
    unitPosts.forEach((p) => {
      const d = new Date(p.publishedAt);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const b = buckets.find((x) => x.key === key);
      if (b) {
        b[p.platform] += 1;
      }
    });
    return buckets;
  }, [unitPosts]);

  const handleTriggerSocialEscalation = async () => {
    const inactivityText = inactivityAlerts
      .map((a) =>
        a.daysSinceLastPost === null
          ? `- ${a.label}: No uploads found yet`
          : `- ${a.label}: ${a.daysSinceLastPost} days since last upload`
      )
      .join('\n');
    const negText = negativeCommentPosts
      .slice(0, 5)
      .map((p) => {
        const bad = p.latestComments.find((c) => isNegativeSocialComment(c.text));
        return `- [${p.platform.toUpperCase()}] ${bad?.author || 'User'}: "${bad?.text || ''}"`;
      })
      .join('\n');

    const res = await dispatchEscalationAlert({
      organizationId: effectiveOrgId,
      type: inactivityAlerts.length > 0 ? 'inactivity_2days' : 'negative_comment',
      platform: inactivityAlerts[0]?.platform || negativeCommentPosts[0]?.platform || 'facebook',
      subject: `[Social Media Escalation] Inactivity & Negative Comments Alert`,
      bodyText:
        `Social Hub Escalation Report\n\n` +
        (inactivityText ? `2-Day Inactivity Alerts:\n${inactivityText}\n\n` : '') +
        (negText ? `Negative Comments Detected:\n${negText}\n` : ''),
      title: 'Social Media Inactivity / Negative Comment Escalation',
      details: `${inactivityAlerts.length} inactivity alert(s), ${negativeCommentPosts.length} negative comment post(s)`,
      fallbackEmail: user?.email,
    });

    setNotice(
      res.sentViaGmail
        ? `Escalation email sent via verified Gmail to: ${res.recipients.join(', ')}`
        : `Escalation logged for ${res.recipients.join(', ') || user?.email || 'company admin'}.`
    );
  };

  // Day, Month, Year Upload Counts & Reels vs Posts Breakdown
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const monthStr = now.toISOString().slice(0, 7);
  const yearStr = now.toISOString().slice(0, 4);

  const dayUploads = unitPosts.filter((p) => p.publishedAt.slice(0, 10) === todayStr).length;
  const monthUploads = unitPosts.filter((p) => p.publishedAt.slice(0, 7) === monthStr).length;
  const yearUploads = unitPosts.filter((p) => p.publishedAt.slice(0, 4) === yearStr).length;

  const fbPosts = unitPosts.filter((p) => p.platform === 'facebook' && p.kind === 'post').length;
  const fbReels = unitPosts.filter((p) => p.platform === 'facebook' && p.kind === 'reel').length;
  const igPosts = unitPosts.filter((p) => p.platform === 'instagram' && p.kind === 'post').length;
  const igReels = unitPosts.filter((p) => p.platform === 'instagram' && p.kind === 'reel').length;

  const latestPost = visiblePosts[0] || null;

  return (
    <div className="space-y-5 pb-10">
      {/* Clean Header Bar */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-orange-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Social Media Hub &amp; Live Content Analytics
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Connected Facebook, Instagram, YouTube &amp; GMB insights — Day / Month / Year posts, Reels &amp; Reach
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            aria-label="Filter Social Hub by Business Unit"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Business Units</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleConnectMeta}
            disabled={isConnecting}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            {isConnecting ? 'Connecting...' : '+ Connect FB / IG'}
          </button>

          <button
            type="button"
            onClick={async () => {
              const res = await launchGoogleLogin(undefined, effectiveOrgId);
              if (res.success) loadConnectedAccountsAndPosts();
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            + Connect Google / YT
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Escalation Settings</span>
          </button>
          <button
            type="button"
            onClick={loadConnectedAccountsAndPosts}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Live</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Analytics Matrix Cards: Day / Month / Year + FB Reels/Posts + IG Reels/Posts + Reach */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-50">
            <span>Uploads (Day / Month / Year)</span>
            <Calendar className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {dayUploads} <span className="text-xs font-medium opacity-85">Today</span> • {monthUploads}{' '}
            <span className="text-xs font-medium opacity-85">Mo</span> • {yearUploads}{' '}
            <span className="text-xs font-medium opacity-85">Yr</span>
          </div>
          <div className="text-[11px] text-emerald-50/90 font-medium">
            {unitAccounts.length} connected channel(s)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-blue-50">
            <span>Facebook Posts &amp; Reels</span>
            <Film className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {fbPosts} <span className="text-xs font-medium opacity-85">Posts</span> • {fbReels}{' '}
            <span className="text-xs font-medium opacity-85">Reels</span>
          </div>
          <div className="text-[11px] text-blue-50/90 font-medium">
            Reach: {fbReachTotal.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500 via-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/20 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-pink-50">
            <span>Instagram Posts &amp; Reels</span>
            <Instagram className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {igPosts} <span className="text-xs font-medium opacity-85">Posts</span> • {igReels}{' '}
            <span className="text-xs font-medium opacity-85">Reels</span>
          </div>
          <div className="text-[11px] text-pink-50/90 font-medium">
            Reach: {igReachTotal.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/20 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-50">
            <span>Total Engagement &amp; Reach</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {(fbReachTotal + igReachTotal).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-amber-50/90 font-medium">
            {unitPosts.reduce((s, p) => s + p.likes, 0).toLocaleString('en-IN')} Likes •{' '}
            {unitPosts.reduce((s, p) => s + p.commentsCount, 0).toLocaleString('en-IN')} Comments
          </div>
        </div>
      </div>

      {/* 2-Day Inactivity & Negative Comments Escalation Banner */}
      {(inactivityAlerts.length > 0 || negativeCommentPosts.length > 0) && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-900 space-y-1">
              <div className="font-bold">
                Social Escalation Alert: {inactivityAlerts.length} Channel(s) Inactive &gt;2 Days •{' '}
                {negativeCommentPosts.length} Post(s) with Negative Comments
              </div>
              <div className="text-[11px] text-rose-700 flex flex-wrap gap-2">
                {inactivityAlerts.map((a) => (
                  <span key={a.platform} className="px-2 py-0.5 rounded-full bg-white border border-rose-200 font-semibold">
                    {a.label}: {a.daysSinceLastPost === null ? 'No uploads yet' : `${a.daysSinceLastPost}d since last upload`}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTriggerSocialEscalation}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Dispatch Escalation Email
          </button>
        </div>
      )}

      {/* 12-Month Facebook, Instagram & YouTube Upload Trend Graph */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
              12-Month Upload Volume Comparison (Facebook vs Instagram vs YouTube)
            </h3>
            <p className="text-[11px] text-slate-500">
              Monthly posts, reels, shorts &amp; videos uploaded across connected channels
            </p>
          </div>
          <div className="text-xs font-bold text-slate-700">
            YouTube: {ytVideos} Videos • {ytShorts} Shorts
          </div>
        </div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyPlatformTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="facebook" name="Facebook" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="instagram" name="Instagram" fill="#ec4899" radius={[4, 4, 0, 0]} />
              <Bar dataKey="youtube" name="YouTube" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Latest Post Spotlight */}
      {latestPost && (
        <div className="p-5 rounded-2xl bg-white border border-emerald-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Latest Uploaded {latestPost.kind === 'reel' ? 'Reel' : 'Post'} ({latestPost.platform.toUpperCase()})
              </span>
              <span className="text-xs font-bold text-slate-800">• {latestPost.accountName}</span>
            </div>
            <a
              href={latestPost.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              <span>View Live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            {latestPost.mediaUrl && (
              <img
                src={latestPost.mediaUrl}
                alt={latestPost.caption.slice(0, 40)}
                className="w-full md:w-44 h-36 object-cover rounded-xl border border-slate-200 shrink-0"
              />
            )}
            <div className="flex-1 space-y-2.5">
              <p className="text-sm font-medium text-slate-800 line-clamp-3">{latestPost.caption}</p>
              <div className="flex items-center gap-4 text-xs font-bold text-slate-600 flex-wrap">
                <span className="inline-flex items-center gap-1 text-rose-600">
                  <Heart className="w-3.5 h-3.5" /> {latestPost.likes.toLocaleString('en-IN')} Likes
                </span>
                <span className="inline-flex items-center gap-1 text-blue-600">
                  <MessageCircle className="w-3.5 h-3.5" /> {latestPost.commentsCount.toLocaleString('en-IN')} Comments
                </span>
                <span className="text-emerald-700">
                  Reach: {latestPost.reach.toLocaleString('en-IN')}
                </span>
                <span className="text-slate-400 font-normal">
                  {new Date(latestPost.publishedAt).toLocaleString('en-IN')}
                </span>
              </div>

              {latestPost.latestComments.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Recent Comments
                  </div>
                  {latestPost.latestComments.map((c) => (
                    <div key={c.id} className="text-xs text-slate-700">
                      <span className="font-bold text-slate-900">{c.author}:</span> {c.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: 'all', label: `All Posts & Reels (${unitPosts.length})` },
          { id: 'facebook', label: `Facebook (${fbPosts + fbReels})` },
          { id: 'instagram', label: `Instagram (${igPosts + igReels})` },
          { id: 'youtube', label: `YouTube (${ytVideos + ytShorts})` },
          { id: 'accounts', label: `Connected Accounts (${unitAccounts.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPlatformTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              platformTab === tab.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Connected Accounts View */}
      {platformTab === 'accounts' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 h-[460px] overflow-y-auto shadow-2xs">
          {unitAccounts.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No social accounts connected for this unit yet. Click <b>+ Connect FB / IG</b> or <b>+ Connect Google / YT</b> above.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {unitAccounts.map((acc) => (
                <div key={acc.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                      {acc.platform === 'instagram' ? (
                        <Instagram className="w-4 h-4 text-pink-600" />
                      ) : acc.platform === 'youtube' ? (
                        <Youtube className="w-4 h-4 text-red-600" />
                      ) : acc.platform === 'google_business' ? (
                        <MapPin className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Share2 className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{acc.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {acc.details} • {acc.metrics}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Connected
                    </span>
                    <a
                      href={acc.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Open
                    </a>
                    {acc.platform !== 'google_business' && (
                      <button
                        type="button"
                        onClick={() => handleDisconnectAccount(acc)}
                        title="Disconnect account"
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Live Posts & Reels Grid (Scrollable Container) */
        <div className="h-[460px] overflow-y-auto pr-1 space-y-4">
          {isLoading ? (
            <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-xs font-semibold text-emerald-700 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Fetching live posts, reels, likes, comments &amp; reach...</span>
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-800">No Live Posts or Reels Loaded</div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Connect your Facebook Page or Instagram Business account using <b>+ Connect FB / IG</b> above, then click <b>Sync Live</b> to load real posts, reels, likes, comments, and reach.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visiblePosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    {post.mediaUrl && (
                      <img
                        src={post.mediaUrl}
                        alt={post.caption.slice(0, 30)}
                        className="w-full h-44 object-cover border-b border-slate-100"
                      />
                    )}
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            post.platform === 'instagram'
                              ? 'bg-pink-50 text-pink-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {post.platform.toUpperCase()} • {post.kind.toUpperCase()}
                        </span>
                        <span className="text-slate-400 font-normal">
                          {new Date(post.publishedAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900">{post.accountName}</div>
                      <p className="text-xs text-slate-600 line-clamp-3">{post.caption}</p>

                      {post.latestComments.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                          {post.latestComments.slice(0, 2).map((c) => (
                            <div key={c.id} className="text-[11px] text-slate-700 truncate">
                              <span className="font-bold">{c.author}:</span> {c.text}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-rose-600">
                        <Heart className="w-3.5 h-3.5" /> {post.likes}
                      </span>
                      <span className="inline-flex items-center gap-1 text-blue-600">
                        <MessageCircle className="w-3.5 h-3.5" /> {post.commentsCount}
                      </span>
                      <span className="text-emerald-700 text-[11px]">
                        Reach {post.reach.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline inline-flex items-center gap-1 text-[11px]"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <CompanyEscalationModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        organizationId={effectiveOrgId}
        title="Social Hub Escalation & 2-Day Inactivity Alerts"
      />
    </div>
  );
};
