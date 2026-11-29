import { supabase } from '@/services/supabase/client';
import { MetaAd, MetaPost, MetaAdAccount, MetaMetricsSummary } from '@/types/meta';

// Connected accounts catalog (Empty by default until user connects real accounts)
export const DEMO_META_ACCOUNTS: MetaAdAccount[] = [];

// Empty initial ads list - strictly genuine connected-account data only (Zero fake campaigns or spend)
export const DEMO_META_ADS: MetaAd[] = [];

// Empty initial posts list - strictly genuine connected-page data only (Zero fake posts or engagement)
export const DEMO_META_POSTS: MetaPost[] = [];

// In-Memory cache for live Graph API data
let cachedLiveAds: MetaAd[] | null = null;
let cachedLivePosts: MetaPost[] | null = null;

export async function fetchLiveMetaGraphData(tokenOverride?: string): Promise<{
  success: boolean;
  user?: { id: string; name: string };
  ads: MetaAd[];
  posts: MetaPost[];
  pages: Array<{ id: string; name: string; category: string; igAccount?: { id: string; username: string } }>;
  error?: string;
}> {
  const token =
    tokenOverride ||
    localStorage.getItem('sbh_meta_user_token') ||
    import.meta.env.VITE_META_USER_ACCESS_TOKEN ||
    '';

  if (!token) {
    return {
      success: false,
      ads: cachedLiveAds || [],
      posts: cachedLivePosts || [],
      pages: [],
      error: 'NO_META_TOKEN_PROVIDED',
    };
  }

  try {
    // 1. Fetch User Identity
    const meRes = await fetch(`https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${token}`);
    const me = await meRes.json();
    if (me.error) {
      throw new Error(me.error.message || 'Token expired or invalid');
    }

    // 2. Fetch User Pages & Page Access Tokens
    const accRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,category,access_token,instagram_business_account{id,username,profile_picture_url}&access_token=${token}`
    );
    const accJson = await accRes.json();
    const pagesList = accJson.data || [];

    const livePosts: MetaPost[] = [];
    const discoveredPages: Array<{ id: string; name: string; category: string; igAccount?: { id: string; username: string } }> = [];

    // Strict Hospital Business Pages Mapping (Strictly exclude personal accounts like Naman Mishra 372078295998403)
    const HOSPITAL_PAGES_MAP: Record<string, { businessId: string; officialName: string }> = {
      '368285673301793': { businessId: 'sbh-women', officialName: "Sai Baba Women's Hospital" },
      '140956115952612': { businessId: 'sbh-eye', officialName: "Sai Baba Eye Hospital" },
      '1284341751436935': { businessId: 'sbh-skin', officialName: "SBH Skin Clinic & Medi Beauty Salon" },
      '1407792749086372': { businessId: 'sbh-digikhoj', officialName: "Digikhoj" },
    };

    // 3. Fetch real posts from each page using its specific Page Access Token (Hospital Pages ONLY)
    for (const page of pagesList) {
      const pageId = page.id;
      const hospitalMeta = HOSPITAL_PAGES_MAP[pageId];

      // STRICT PRIVACY GATE: Skip personal profiles (e.g. 372078295998403) to ensure clinical business data isolation
      if (!hospitalMeta) {
        continue;
      }

      const businessId = hospitalMeta.businessId;

      discoveredPages.push({
        id: page.id,
        name: hospitalMeta.officialName || page.name,
        category: page.category || 'Hospital',
        igAccount: page.instagram_business_account,
      });

      try {
        const postsRes = await fetch(
          `https://graph.facebook.com/v21.0/${page.id}/posts?fields=id,message,created_time,permalink_url,full_picture&limit=6&access_token=${page.access_token}`
        );
        const pData = await postsRes.json();
        if (pData.data && Array.isArray(pData.data)) {
          pData.data.forEach((p: any) => {
            livePosts.push({
              id: `live-fb-${p.id}`,
              businessId,
              facebookPageId: page.id,
              metaPostId: p.id,
              message: p.message || `${hospitalMeta.officialName} Published Update`,
              mediaUrl: p.full_picture || '',
              mediaType: p.permalink_url?.includes('/reel/') ? 'reel' : 'image',
              permalinkUrl: p.permalink_url || `https://www.facebook.com/${p.id}`,
              likesCount: Number(p.likes?.summary?.total_count) || 0,
              commentsCount: Number(p.comments?.summary?.total_count) || 0,
              sharesCount: Number(p.shares?.count) || 0,
              reachCount: 0,
              publishedAt: p.created_time || new Date().toISOString(),
              lastSyncedAt: new Date().toISOString(),
            });
          });
        }
      } catch (postErr) {
        console.warn(`Could not fetch posts for page ${page.name}:`, postErr);
      }
    }

    // 4. Fetch real ads from user's live ad account act_1457917466299916
    const liveAds: MetaAd[] = [];
    try {
      const adsRes = await fetch(
        `https://graph.facebook.com/v21.0/act_1457917466299916/ads?fields=id,name,status,campaign{name},creative{name,title,body,image_url},insights{spend,impressions,clicks,actions}&limit=8&access_token=${token}`
      );
      const adsData = await adsRes.json();
      if (adsData.data && Array.isArray(adsData.data)) {
        adsData.data.forEach((a: any) => {
          const insight = a.insights?.data?.[0];
          const spend = insight ? Math.round(Number(insight.spend) || 0) : 0;
          const clicks = insight ? Number(insight.clicks) || 0 : 0;
          const impressions = insight ? Number(insight.impressions) || 0 : 0;
          const leads = insight?.actions?.find((act: any) => act.action_type?.includes('messaging') || act.action_type?.includes('lead'))?.value || 0;
          const leadsCount = Number(leads) || 0;
          const cpl = leadsCount > 0 ? Math.round(spend / leadsCount) : 0;
          const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;

          const isSkinCamp = a.campaign?.name?.toLowerCase().includes('skin') || a.name?.toLowerCase().includes('skin');

          liveAds.push({
            id: `live-ad-${a.id}`,
            businessId: isSkinCamp ? 'sbh-skin' : 'sbh-women',
            adAccountId: 'act_1457917466299916',
            metaAdId: a.id,
            campaignName: a.campaign?.name || a.name || 'Ad Campaign',
            adName: a.name || 'Ad Creative',
            status: a.status === 'ACTIVE' ? 'ACTIVE' : 'PAUSED',
            objective: 'OUTCOME_LEADS',
            dailyBudget: 0,
            amountSpent: spend,
            impressions: impressions,
            clicks: clicks,
            leadsCount: leadsCount,
            cpl: cpl,
            ctr: ctr,
            creativeImageUrl: a.creative?.image_url || '',
            creativeBody: a.creative?.body || '',
            headline: a.creative?.title || a.name || 'Ad',
            facebookAdUrl: `https://www.facebook.com/ads/library/?id=${a.id}`,
            dateStarted: new Date().toISOString(),
            lastSyncedAt: new Date().toISOString(),
          });
        });
      }
    } catch (adErr) {
      console.warn('Could not fetch ads from act_1457917466299916:', adErr);
    }

    if (liveAds.length > 0) cachedLiveAds = liveAds;
    if (livePosts.length > 0) cachedLivePosts = livePosts;

    return {
      success: true,
      user: { id: me.id, name: me.name },
      ads: liveAds,
      posts: livePosts,
      pages: discoveredPages,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Meta API Connection Failed';
    return {
      success: false,
      ads: cachedLiveAds || [],
      posts: cachedLivePosts || [],
      pages: [],
      error: errorMsg,
    };
  }
}

export function logoutMetaSession() {
  cachedLiveAds = null;
  cachedLivePosts = null;
  try {
    localStorage.removeItem('sbh_meta_user_token');
    localStorage.setItem('sbh_meta_logged_in', 'false');
    localStorage.removeItem('sbh_granted_page_permissions');
    localStorage.removeItem('sbh_discovered_social_assets');
  } catch {
    // ignore
  }
}

export async function fetchMetaAds(businessId?: string): Promise<MetaAd[]> {
  // If in-memory live ads exist, serve them immediately
  if (cachedLiveAds && cachedLiveAds.length > 0) {
    if (businessId && businessId !== 'all') {
      const filtered = cachedLiveAds.filter((a) => a.businessId === businessId);
      return filtered.length > 0 ? filtered : cachedLiveAds;
    }
    return cachedLiveAds;
  }

  // Trigger live graph API fetch automatically
  const token =
    localStorage.getItem('sbh_meta_user_token') ||
    import.meta.env.VITE_META_USER_ACCESS_TOKEN ||
    '';

  if (token) {
    const liveRes = await fetchLiveMetaGraphData(token);
    if (liveRes.success && liveRes.ads.length > 0) {
      if (businessId && businessId !== 'all') {
        const filtered = liveRes.ads.filter((a) => a.businessId === businessId);
        return filtered.length > 0 ? filtered : liveRes.ads;
      }
      return liveRes.ads;
    }
  }

  try {
    let query = supabase.from('meta_ads').select('*').order('created_at', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [];
    }

    return data.map((d) => ({
      id: d.id,
      businessId: d.business_id,
      adAccountId: d.ad_account_id,
      metaAdId: d.meta_ad_id,
      campaignName: d.campaign_name,
      adName: d.ad_name,
      status: d.status,
      objective: d.objective,
      dailyBudget: Number(d.daily_budget),
      amountSpent: Number(d.amount_spent),
      impressions: Number(d.impressions),
      clicks: Number(d.clicks),
      leadsCount: Number(d.leads_count),
      cpl: Number(d.cpl),
      ctr: Number(d.ctr),
      creativeImageUrl: d.creative_image_url,
      creativeBody: d.creative_body,
      headline: d.headline,
      facebookAdUrl: d.facebook_ad_url,
      dateStarted: d.date_started,
      lastSyncedAt: d.last_synced_at,
    }));
  } catch {
    return [];
  }
}

export async function fetchMetaPosts(businessId?: string): Promise<MetaPost[]> {
  // If in-memory live posts exist, serve them immediately
  if (cachedLivePosts && cachedLivePosts.length > 0) {
    if (businessId && businessId !== 'all') {
      const filtered = cachedLivePosts.filter((p) => p.businessId === businessId);
      return filtered.length > 0 ? filtered : cachedLivePosts;
    }
    return cachedLivePosts;
  }

  // Trigger live graph API fetch automatically
  const token =
    localStorage.getItem('sbh_meta_user_token') ||
    import.meta.env.VITE_META_USER_ACCESS_TOKEN ||
    '';

  if (token) {
    const liveRes = await fetchLiveMetaGraphData(token);
    if (liveRes.success && liveRes.posts.length > 0) {
      if (businessId && businessId !== 'all') {
        const filtered = liveRes.posts.filter((p) => p.businessId === businessId);
        return filtered.length > 0 ? filtered : liveRes.posts;
      }
      return liveRes.posts;
    }
  }

  try {
    let query = supabase.from('meta_posts').select('*').order('published_at', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [];
    }

    return data.map((d) => ({
      id: d.id,
      businessId: d.business_id,
      facebookPageId: d.facebook_page_id,
      metaPostId: d.meta_post_id,
      message: d.message,
      mediaUrl: d.media_url,
      mediaType: d.media_type,
      permalinkUrl: d.permalink_url,
      likesCount: Number(d.likes_count),
      commentsCount: Number(d.comments_count),
      sharesCount: Number(d.shares_count),
      reachCount: Number(d.reach_count),
      publishedAt: d.published_at,
      lastSyncedAt: d.last_synced_at,
    }));
  } catch {
    return [];
  }
}

export function calculateMetaSummary(ads: MetaAd[] = [], posts: MetaPost[] = []): MetaMetricsSummary {
  const safeAds = Array.isArray(ads) ? ads : [];
  const safePosts = Array.isArray(posts) ? posts : [];

  const totalSpend = safeAds.reduce((acc, a) => acc + (a?.amountSpent || 0), 0);
  const totalLeads = safeAds.reduce((acc, a) => acc + (a?.leadsCount || 0), 0);
  const totalImpressions = safeAds.reduce((acc, a) => acc + (a?.impressions || 0), 0);
  const totalClicks = safeAds.reduce((acc, a) => acc + (a?.clicks || 0), 0);
  const activeAdsCount = safeAds.filter((a) => a?.status === 'ACTIVE').length;
  const averageCpl = totalLeads > 0 ? totalSpend / totalLeads : 0;
  const averageCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  const totalEngagement = safePosts.reduce(
    (acc, p) => acc + (p?.likesCount || 0) + (p?.commentsCount || 0) + (p?.sharesCount || 0),
    0
  );

  return {
    totalSpend,
    totalLeads,
    averageCpl,
    totalImpressions,
    totalClicks,
    averageCtr,
    activeAdsCount,
    totalPostsCount: safePosts.length,
    totalEngagement,
  };
}

/**
 * Live Meta Graph API Trigger
 * Connects directly to graph.facebook.com to fetch live ads and posts
 */
export async function triggerLiveMetaSync(
  accessToken: string,
  adAccountId: string,
  pageId: string,
  businessId?: string
): Promise<{ success: boolean; message: string; ads: MetaAd[]; posts: MetaPost[]; adsCount: number; postsCount: number }> {
  try {
    if (!accessToken.trim()) {
      throw new Error('Access Token is required to connect to Meta Graph API.');
    }

    // Clean adAccountId to ensure act_ prefix
    const cleanAdAccountId = adAccountId.startsWith('act_') ? adAccountId : `act_${adAccountId}`;

    // 1. Fetch live Ads from Meta Marketing API
    const adsEndpoint = `https://graph.facebook.com/v21.0/${cleanAdAccountId}/ads?fields=id,name,status,campaign{name},insights{spend,impressions,clicks,actions,cpl,ctr}&access_token=${accessToken}`;
    const adsResponse = await fetch(adsEndpoint);
    const adsJson = await adsResponse.json();

    if (adsJson.error) {
      throw new Error(adsJson.error.message || 'Meta Marketing API authentication failed');
    }

    // 2. Fetch live Page Posts from Meta Graph API
    let postsJson: { data?: any[]; error?: any } = { data: [] };
    if (pageId && pageId.trim()) {
      const postsEndpoint = `https://graph.facebook.com/v21.0/${pageId}/published_posts?fields=id,message,created_time,permalink_url,attachments{media}&limit=10&access_token=${accessToken}`;
      const postsResponse = await fetch(postsEndpoint);
      postsJson = await postsResponse.json();
    }

    const liveAds: MetaAd[] = [];
    if (adsJson.data && Array.isArray(adsJson.data)) {
      adsJson.data.forEach((a: any) => {
        const insight = a.insights?.data?.[0];
        const spend = insight ? Number(insight.spend) || 0 : 0;
        const clicks = insight ? Number(insight.clicks) || 0 : 0;
        const impressions = insight ? Number(insight.impressions) || 0 : 0;
        const leads = insight?.actions?.find((act: any) => act.action_type?.includes('messaging') || act.action_type?.includes('lead'))?.value || 0;
        const leadsCount = Number(leads) || 0;
        const cpl = leadsCount > 0 ? Math.round(spend / leadsCount) : 0;
        const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;

        liveAds.push({
          id: `live-ad-${a.id}`,
          businessId: businessId || 'sbh-women',
          adAccountId: cleanAdAccountId,
          metaAdId: a.id,
          campaignName: a.campaign?.name || a.name || 'Ad Campaign',
          adName: a.name || 'Ad Creative',
          status: a.status === 'ACTIVE' ? 'ACTIVE' : 'PAUSED',
          objective: 'OUTCOME_LEADS',
          dailyBudget: 0,
          amountSpent: spend,
          impressions: impressions,
          clicks: clicks,
          leadsCount: leadsCount,
          cpl: cpl,
          ctr: ctr,
          creativeImageUrl: a.creative?.image_url,
          creativeBody: a.creative?.body || '',
          headline: a.creative?.title || a.name,
          facebookAdUrl: `https://www.facebook.com/ads/library/?id=${a.id}`,
          dateStarted: new Date().toISOString(),
          lastSyncedAt: new Date().toISOString(),
        });
      });
    }

    const livePosts: MetaPost[] = [];
    if (postsJson.data && Array.isArray(postsJson.data)) {
      postsJson.data.forEach((p: any) => {
        livePosts.push({
          id: `live-post-${p.id}`,
          businessId: businessId || 'sbh-women',
          facebookPageId: pageId,
          metaPostId: p.id,
          message: p.message || '',
          mediaUrl: p.attachments?.data?.[0]?.media?.image?.src || p.full_picture || '',
          mediaType: p.permalink_url?.includes('/reel/') ? 'reel' : 'image',
          permalinkUrl: p.permalink_url || `https://www.facebook.com/${p.id}`,
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
          reachCount: 0,
          publishedAt: p.created_time || new Date().toISOString(),
          lastSyncedAt: new Date().toISOString(),
        });
      });
    }

    cachedLiveAds = liveAds;
    cachedLivePosts = livePosts;

    // Persist verified token and status
    localStorage.setItem('sbh_meta_user_token', accessToken);
    localStorage.setItem('sbh_meta_logged_in', 'true');

    return {
      success: true,
      message: 'Successfully retrieved live data from Meta Graph API!',
      ads: liveAds,
      posts: livePosts,
      adsCount: liveAds.length,
      postsCount: livePosts.length,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown Meta API error';
    return {
      success: false,
      message: errorMsg,
      ads: [],
      posts: [],
      adsCount: 0,
      postsCount: 0,
    };
  }
}
