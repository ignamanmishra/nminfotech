import { supabase } from '@/services/supabase/client';

export type SocialPlatform = 'facebook' | 'instagram' | 'youtube';

export type SocialDatePreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '30d'
  | 'this_month'
  | 'prev_month'
  | 'this_year'
  | 'custom';

export interface DateRangeWindow {
  preset: SocialDatePreset;
  startIso: string;
  endIso: string;
  label: string;
  timezone: string;
}

export interface SocialPostAnalyticsRow {
  id: string;
  organizationId: string;
  platform: SocialPlatform;
  accountId: string;
  externalPostId: string;
  contentType: string;
  title: string;
  caption: string;
  thumbnailUrl: string;
  permalink: string;
  publishedAt: string;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  reach: number;
  impressions: number;
  views: number;
  watchTimeSeconds: number;
  avgViewDurationSeconds: number;
  subscribersGained: number | null;
  subscribersLost: number | null;
}

export interface SocialFollowerSnapshotRow {
  id: string;
  organizationId: string;
  platform: SocialPlatform;
  accountId: string;
  snapshotDate: string;
  totalFollowers: number;
  newFollowers: number;
  lostFollowers: number;
  netGrowth: number;
  profileViews: number;
  accountsReached: number;
  accountsEngaged: number;
  watchTimeSeconds: number;
}

export interface SocialCommentRow {
  id: string;
  organizationId: string;
  platform: SocialPlatform;
  accountId: string;
  accountName: string;
  externalPostId: string;
  postExcerpt: string;
  externalCommentId: string;
  authorName: string;
  commentText: string;
  receivedAt: string;
  replyStatus: 'UNREPLIED' | 'AI_DRAFT' | 'PENDING_APPROVAL' | 'REPLIED' | 'ESCALATED';
  replyMode: 'MANUAL' | 'AI_DRAFT' | 'AUTO';
  aiSuggestion: string;
  replyText: string;
  assignedTo: string;
  isSensitive: boolean;
}

function isUuid(val?: string | null): boolean {
  return Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));
}

export function resolveDateWindow(
  preset: SocialDatePreset,
  customStart?: string,
  customEnd?: string
): DateRangeWindow {
  const now = new Date();
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  let start = startOfDay(now);
  let end = endOfDay(now);
  let label = 'Today';

  if (preset === 'yesterday') {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    start = startOfDay(y);
    end = endOfDay(y);
    label = 'Yesterday';
  } else if (preset === '7d') {
    const s = new Date(now);
    s.setDate(s.getDate() - 6);
    start = startOfDay(s);
    label = 'Last 7 Days';
  } else if (preset === '30d') {
    const s = new Date(now);
    s.setDate(s.getDate() - 29);
    start = startOfDay(s);
    label = 'Last 30 Days';
  } else if (preset === 'this_month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    label = 'This Month';
  } else if (preset === 'prev_month') {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    label = 'Previous Month';
  } else if (preset === 'this_year') {
    start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    label = 'This Year';
  } else if (preset === 'custom' && customStart && customEnd) {
    start = startOfDay(new Date(customStart));
    end = endOfDay(new Date(customEnd));
    label = `${customStart} to ${customEnd}`;
  }

  return {
    preset,
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    label,
    timezone,
  };
}

export async function fetchSocialPostAnalytics(
  organizationId: string,
  platform: SocialPlatform,
  window: DateRangeWindow,
  accountId?: string
): Promise<SocialPostAnalyticsRow[]> {
  if (!isUuid(organizationId)) return [];
  let q = supabase
    .from('social_post_analytics')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('platform', platform)
    .gte('published_at', window.startIso)
    .lte('published_at', window.endIso)
    .order('published_at', { ascending: false });

  if (accountId && accountId !== 'all') {
    q = q.eq('account_id', accountId);
  }

  const { data, error } = await q;
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    platform: r.platform,
    accountId: r.account_id,
    externalPostId: r.external_post_id,
    contentType: r.content_type || 'POST',
    title: r.title || '',
    caption: r.caption || '',
    thumbnailUrl: r.thumbnail_url || '',
    permalink: r.permalink || '',
    publishedAt: r.published_at,
    likes: Number(r.likes || 0),
    comments: Number(r.comments || 0),
    shares: Number(r.shares || 0),
    saves: Number(r.saves || 0),
    reach: Number(r.reach || 0),
    impressions: Number(r.impressions || 0),
    views: Number(r.views || 0),
    watchTimeSeconds: Number(r.watch_time_seconds || 0),
    avgViewDurationSeconds: Number(r.avg_view_duration_seconds || 0),
    subscribersGained: r.subscribers_gained === null ? null : Number(r.subscribers_gained),
    subscribersLost: r.subscribers_lost === null ? null : Number(r.subscribers_lost),
  }));
}

export async function fetchSocialFollowerSnapshots(
  organizationId: string,
  platform: SocialPlatform,
  window: DateRangeWindow,
  accountId?: string
): Promise<SocialFollowerSnapshotRow[]> {
  if (!isUuid(organizationId)) return [];
  const startDate = window.startIso.slice(0, 10);
  const endDate = window.endIso.slice(0, 10);

  let q = supabase
    .from('social_daily_follower_snapshots')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('platform', platform)
    .gte('snapshot_date', startDate)
    .lte('snapshot_date', endDate)
    .order('snapshot_date', { ascending: true });

  if (accountId && accountId !== 'all') {
    q = q.eq('account_id', accountId);
  }

  const { data, error } = await q;
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    platform: r.platform,
    accountId: r.account_id,
    snapshotDate: r.snapshot_date,
    totalFollowers: Number(r.total_followers || 0),
    newFollowers: Number(r.new_followers || 0),
    lostFollowers: Number(r.lost_followers || 0),
    netGrowth: Number(r.net_growth || 0),
    profileViews: Number(r.profile_views || 0),
    accountsReached: Number(r.accounts_reached || 0),
    accountsEngaged: Number(r.accounts_engaged || 0),
    watchTimeSeconds: Number(r.watch_time_seconds || 0),
  }));
}

export function isSensitiveComment(text: string): boolean {
  const lower = text.toLowerCase();
  const triggers = ['lawsuit', 'legal', 'court', 'fraud', 'scam', 'police', 'abuse', 'refund', 'complaint', 'harass'];
  return triggers.some((w) => lower.includes(w));
}

export async function fetchSocialComments(
  organizationId: string,
  platformFilter: SocialPlatform | 'all' = 'all'
): Promise<SocialCommentRow[]> {
  if (!isUuid(organizationId)) return [];
  let q = supabase
    .from('social_comments')
    .select('*')
    .eq('organization_id', organizationId)
    .order('received_at', { ascending: false })
    .limit(100);

  if (platformFilter !== 'all') {
    q = q.eq('platform', platformFilter);
  }

  const { data, error } = await q;
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    platform: r.platform,
    accountId: r.account_id,
    accountName: r.account_name || '',
    externalPostId: r.external_post_id,
    postExcerpt: r.post_excerpt || '',
    externalCommentId: r.external_comment_id,
    authorName: r.author_name,
    commentText: r.comment_text,
    receivedAt: r.received_at,
    replyStatus: r.reply_status,
    replyMode: r.reply_mode,
    aiSuggestion: r.ai_suggestion || '',
    replyText: r.reply_text || '',
    assignedTo: r.assigned_to || '',
    isSensitive: Boolean(r.is_sensitive),
  }));
}

export async function generateAiCommentReplySuggestion(params: {
  organizationId: string;
  platform: SocialPlatform;
  postExcerpt: string;
  commentText: string;
  language: 'English' | 'Hindi' | 'Hinglish';
  brandVoice?: string;
}): Promise<{ suggestion: string; escalated: boolean; error?: string }> {
  if (isSensitiveComment(params.commentText)) {
    return {
      suggestion: '',
      escalated: true,
      error: 'Sensitive/escalation comment detected — routed for human review.',
    };
  }

  const { data, error } = await supabase.functions.invoke('ai-orchestrator', {
    body: {
      organizationId: params.organizationId,
      taskType: 'SOCIAL_COMMENT_REPLY',
      prompt: `Platform: ${params.platform}\nLanguage: ${params.language}\nBrand Voice: ${params.brandVoice || 'Polite, helpful, concise'}\nPost Context: ${params.postExcerpt}\nUser Comment: ${params.commentText}\nWrite a single concise, respectful reply.`,
    },
  });

  if (error || !data?.output) {
    return {
      suggestion: '',
      escalated: false,
      error: error?.message || 'AI provider not configured for comment reply generation.',
    };
  }

  return { suggestion: String(data.output), escalated: false };
}

export async function submitSocialCommentReply(params: {
  organizationId: string;
  commentId: string;
  platform: SocialPlatform;
  replyText: string;
  replyMode: 'MANUAL' | 'AI_DRAFT' | 'AUTO';
  language: string;
  actorUserId?: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(params.organizationId)) return { success: false, error: 'Valid organization required.' };

  const { error } = await supabase
    .from('social_comments')
    .update({
      reply_status: 'REPLIED',
      reply_text: params.replyText,
      reply_mode: params.replyMode,
      replied_by: params.actorUserId || null,
      replied_at: new Date().toISOString(),
    })
    .eq('id', params.commentId)
    .eq('organization_id', params.organizationId);

  if (error) return { success: false, error: error.message };

  await supabase.from('social_reply_audit_logs').insert({
    organization_id: params.organizationId,
    comment_id: params.commentId,
    platform: params.platform,
    actor_user_id: params.actorUserId || null,
    action: 'REPLY_PUBLISHED',
    reply_mode: params.replyMode,
    language: params.language,
    reply_text: params.replyText,
  });

  return { success: true };
}
