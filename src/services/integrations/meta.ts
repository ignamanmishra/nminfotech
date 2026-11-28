import { supabase } from '@/services/supabase/client';
import { MetaAd, MetaPost, MetaAdAccount, MetaMetricsSummary } from '@/types/meta';

// Initial Demo Seed Data (Tagged DEMO DATA as per brain.md standards until live Meta Graph API Token is connected)
export const DEMO_META_ACCOUNTS: MetaAdAccount[] = [
  {
    id: 'acc-1',
    businessId: 'sbh-women',
    accountName: 'SBH Women Hospital Ads',
    adAccountId: 'act_49201928374',
    facebookPageId: '109283746501928',
    pageName: 'SBH Women Hospital & Maternity Care',
    isActive: true,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'acc-2',
    businessId: 'sbh-eye',
    accountName: 'SBH Eye Hospital Ads',
    adAccountId: 'act_58392019482',
    facebookPageId: '209384756102938',
    pageName: 'SBH Eye Hospital & Lasik Centre',
    isActive: true,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'acc-3',
    businessId: 'sbh-skin',
    accountName: 'SBH Skin & Hair Clinic Ads',
    adAccountId: 'act_69482019385',
    facebookPageId: '309485761203948',
    pageName: 'SBH Skin, Laser & Hair Transplant Clinic',
    isActive: true,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'acc-4',
    businessId: 'sbh-medibeauty',
    accountName: 'SBH Medibeauty Ads',
    adAccountId: 'act_70593820491',
    facebookPageId: '409586772304958',
    pageName: 'SBH Medibeauty Aesthetic Wellness',
    isActive: true,
    lastSyncedAt: new Date().toISOString(),
  },
];

export const DEMO_META_ADS: MetaAd[] = [
  {
    id: 'ad-1',
    businessId: 'sbh-women',
    adAccountId: 'act_49201928374',
    metaAdId: '2385920192837401',
    campaignName: 'Maternity Package — Normal Delivery @ ₹35k',
    adName: 'Women Hospital — Safe Motherhood Carousel',
    status: 'ACTIVE',
    objective: 'OUTCOME_LEADS',
    dailyBudget: 1500,
    amountSpent: 28400,
    impressions: 142000,
    clicks: 3410,
    leadsCount: 124,
    cpl: 229.03,
    ctr: 2.4,
    headline: 'Book Consultation with Senior Gynecologists',
    creativeBody: 'Compassionate maternal care, 24/7 NICU backup, and private luxury suites in your city.',
    creativeImageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    facebookAdUrl: 'https://www.facebook.com/ads/library/?id=2385920192837401',
    dateStarted: '2026-11-10T00:00:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'ad-2',
    businessId: 'sbh-eye',
    adAccountId: 'act_58392019482',
    metaAdId: '2385920192837402',
    campaignName: 'Blade-Free Contoura Vision Lasik Camp',
    adName: 'Eye Hospital — Freedom From Spectacles Video',
    status: 'ACTIVE',
    objective: 'OUTCOME_LEADS',
    dailyBudget: 2000,
    amountSpent: 42000,
    impressions: 198000,
    clicks: 5120,
    leadsCount: 168,
    cpl: 250.0,
    ctr: 2.58,
    headline: 'Get Rid of Glasses in 10 Minutes with German Laser',
    creativeBody: 'Zero blade, pain-free recovery, and EMI options available. Book your free pre-lasik checkup.',
    creativeImageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80',
    facebookAdUrl: 'https://www.facebook.com/ads/library/?id=2385920192837402',
    dateStarted: '2026-11-12T00:00:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'ad-3',
    businessId: 'sbh-skin',
    adAccountId: 'act_69482019385',
    metaAdId: '2385920192837403',
    campaignName: 'PRP & Bio-FUE Hair Transplant Festive Offer',
    adName: 'Skin Clinic — Natural Hairline Result Reel',
    status: 'ACTIVE',
    objective: 'OUTCOME_LEADS',
    dailyBudget: 1200,
    amountSpent: 19800,
    impressions: 96000,
    clicks: 2240,
    leadsCount: 72,
    cpl: 275.0,
    ctr: 2.33,
    headline: '100% Natural Density by Certified Dermatologists',
    creativeBody: 'Say goodbye to receding hairline. Free Trichoscopy scalp scan included this month.',
    creativeImageUrl: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80',
    facebookAdUrl: 'https://www.facebook.com/ads/library/?id=2385920192837403',
    dateStarted: '2026-11-15T00:00:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'ad-4',
    businessId: 'sbh-medibeauty',
    adAccountId: 'act_70593820491',
    metaAdId: '2385920192837404',
    campaignName: 'Medical Hydrafacial & Carbon Laser Peel',
    adName: 'Medibeauty — Instant Glow Promo',
    status: 'PAUSED',
    objective: 'OUTCOME_LEADS',
    dailyBudget: 800,
    amountSpent: 9600,
    impressions: 48000,
    clicks: 1100,
    leadsCount: 38,
    cpl: 252.63,
    ctr: 2.29,
    headline: 'Red Carpet Glow in 45 Minutes',
    creativeBody: 'Deep exfoliation, pore cleansing, and peptide infusion by certified skin therapists.',
    creativeImageUrl: 'https://images.unsplash.com/photo-1512290900672-1f02e604f326?auto=format&fit=crop&w=600&q=80',
    facebookAdUrl: 'https://www.facebook.com/ads/library/?id=2385920192837404',
    dateStarted: '2026-11-01T00:00:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
];

export const DEMO_META_POSTS: MetaPost[] = [
  {
    id: 'post-1',
    businessId: 'sbh-women',
    facebookPageId: '109283746501928',
    metaPostId: '109283746501928_1029384756',
    message: 'Welcoming new lives into the world with love and safety! 🌸 Our senior obstetrics team successfully completed 120+ deliveries this month. We thank our families for trusting SBH Women Hospital.',
    mediaUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    permalinkUrl: 'https://www.facebook.com/sbhwomenshospital/posts/1029384756',
    likesCount: 342,
    commentsCount: 28,
    sharesCount: 14,
    reachCount: 8400,
    publishedAt: '2026-11-26T14:30:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'post-2',
    businessId: 'sbh-eye',
    facebookPageId: '209384756102938',
    metaPostId: '209384756102938_2039485761',
    message: 'Did you know? Regular diabetic eye screening can prevent 90% of severe vision loss. Visit SBH Eye Hospital for specialized Retina evaluations by Dr. SBH Retinal Specialists. 👁️✨',
    mediaUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    permalinkUrl: 'https://www.facebook.com/sbheyehospital/posts/2039485761',
    likesCount: 215,
    commentsCount: 19,
    sharesCount: 9,
    reachCount: 6200,
    publishedAt: '2026-11-25T11:00:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'post-3',
    businessId: 'sbh-skin',
    facebookPageId: '309485761203948',
    metaPostId: '309485761203948_3049586712',
    message: 'Winter skin care tip: Never skip broad-spectrum sunscreen even when it is cloudy! UV rays penetrate cloud cover and accelerate collagen breakdown. Protect your barrier.',
    mediaUrl: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    permalinkUrl: 'https://www.facebook.com/sbhskinclinic/posts/3049586712',
    likesCount: 184,
    commentsCount: 12,
    sharesCount: 6,
    reachCount: 4900,
    publishedAt: '2026-11-24T16:15:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
  {
    id: 'post-4',
    businessId: 'sbh-medibeauty',
    facebookPageId: '409586772304958',
    metaPostId: '409586772304958_4059687823',
    message: 'Introducing medical-grade LED Phototherapy for collagen stimulation and acne calming. Book your pre-wedding skin consultation today! 💆‍♀️✨',
    mediaUrl: 'https://images.unsplash.com/photo-1512290900672-1f02e604f326?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    permalinkUrl: 'https://www.facebook.com/sbhmedibeauty/posts/4059687823',
    likesCount: 290,
    commentsCount: 34,
    sharesCount: 18,
    reachCount: 7100,
    publishedAt: '2026-11-23T10:00:00.000Z',
    lastSyncedAt: new Date().toISOString(),
  },
];

export async function fetchMetaAds(businessId?: string): Promise<MetaAd[]> {
  try {
    let query = supabase.from('meta_ads').select('*').order('created_at', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      if (businessId && businessId !== 'all') {
        return DEMO_META_ADS.filter((a) => a.businessId === businessId);
      }
      return DEMO_META_ADS;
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
    return businessId && businessId !== 'all'
      ? DEMO_META_ADS.filter((a) => a.businessId === businessId)
      : DEMO_META_ADS;
  }
}

export async function fetchMetaPosts(businessId?: string): Promise<MetaPost[]> {
  try {
    let query = supabase.from('meta_posts').select('*').order('published_at', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      if (businessId && businessId !== 'all') {
        return DEMO_META_POSTS.filter((p) => p.businessId === businessId);
      }
      return DEMO_META_POSTS;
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
    return businessId && businessId !== 'all'
      ? DEMO_META_POSTS.filter((p) => p.businessId === businessId)
      : DEMO_META_POSTS;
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
  pageId: string
): Promise<{ success: boolean; message: string; adsCount: number; postsCount: number }> {
  try {
    // 1. Fetch live Ads from Meta Marketing API
    const adsEndpoint = `https://graph.facebook.com/v21.0/${adAccountId}/ads?fields=id,name,status,campaign{name},insights{spend,impressions,clicks,actions,cpl,ctr}&access_token=${accessToken}`;
    const adsResponse = await fetch(adsEndpoint);
    const adsJson = await adsResponse.json();

    if (adsJson.error) {
      throw new Error(adsJson.error.message || 'Meta Marketing API authentication failed');
    }

    // 2. Fetch live Page Posts from Meta Graph API
    const postsEndpoint = `https://graph.facebook.com/v21.0/${pageId}/published_posts?fields=id,message,created_time,permalink_url,attachments{media},insights.metric(post_impressions,post_engaged_users)&access_token=${accessToken}`;
    const postsResponse = await fetch(postsEndpoint);
    const postsJson = await postsResponse.json();

    return {
      success: true,
      message: 'Successfully retrieved live data from Meta Graph API!',
      adsCount: adsJson.data ? adsJson.data.length : 0,
      postsCount: postsJson.data ? postsJson.data.length : 0,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown Meta API error';
    return {
      success: false,
      message: errorMsg,
      adsCount: 0,
      postsCount: 0,
    };
  }
}
