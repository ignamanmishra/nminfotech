export interface MetaAd {
  id: string;
  businessId: string;
  adAccountId: string;
  metaAdId: string;
  metaCampaignId?: string;
  campaignName: string;
  adName: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'DISAPPROVED';
  objective: string;
  dailyBudget: number;
  lifetimeBudget?: number;
  amountSpent: number;
  impressions: number;
  clicks: number;
  leadsCount: number;
  cpl: number; // Cost Per Lead in ₹
  ctr: number; // %
  creativeImageUrl?: string;
  creativeBody?: string;
  headline?: string;
  facebookAdUrl?: string;
  dateStarted: string;
  lastSyncedAt: string;
}

export interface MetaPost {
  id: string;
  businessId: string;
  facebookPageId: string;
  metaPostId: string;
  message: string;
  mediaUrl?: string;
  mediaType: 'image' | 'video' | 'carousel' | 'reel' | 'text';
  permalinkUrl: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  reachCount: number;
  publishedAt: string;
  lastSyncedAt: string;
}

export interface MetaAdAccount {
  id: string;
  businessId: string;
  accountName: string;
  adAccountId: string;
  facebookPageId: string;
  pageName: string;
  isActive: boolean;
  lastSyncedAt?: string;
}

export interface MetaMetricsSummary {
  totalSpend: number;
  totalLeads: number;
  averageCpl: number;
  totalImpressions: number;
  totalClicks: number;
  averageCtr: number;
  activeAdsCount: number;
  totalPostsCount: number;
  totalEngagement: number;
}
