import { supabase } from '@/services/supabase/client';
import { fetchMetaAds } from '@/services/integrations/meta';

export interface DirectorPostRecord {
  id: string;
  businessId: string;
  unitName: string;
  channel: 'instagram' | 'facebook' | 'youtube';
  handle: string;
  title: string;
  format: 'Reel' | 'Video' | 'Photo' | 'Carousel';
  datePeriod: 'today' | 'yesterday' | 'last_7_days' | 'this_month' | 'last_month';
  dateFormatted: string;
  views: number;
  likes: number;
  comments: number;
  liveUrl: string;
}

export interface DirectorMetricsSummary {
  marketingSpend: number;
  metaAdSpend: number;
  inboundLeads: number;
  avgCpl: number;
  overdueTasks: number;
  criticalEscalations: number;
  inProgressTasks: number;
}

/**
 * Fetches truthful spend and lead counts from Supabase and synced Meta ads
 */
export async function fetchDirectorMetrics(
  businessId?: string,
  _timePeriod: string = 'this_month'
): Promise<DirectorMetricsSummary> {
  const isAll = !businessId || businessId === 'all';

  // 1. Fetch real Meta Ads spend
  let totalAdSpend = 0;
  let totalLeads = 0;

  try {
    const liveAds = await fetchMetaAds(isAll ? undefined : businessId);
    if (Array.isArray(liveAds) && liveAds.length > 0) {
      totalAdSpend = liveAds.reduce((acc, a) => acc + (Number(a.amountSpent) || 0), 0);
      totalLeads = liveAds.reduce((acc, a) => acc + (Number(a.leadsCount) || 0), 0);
    }
  } catch (err) {
    console.warn('Failed to query live ads for director dashboard:', err);
  }

  // 2. Query Supabase leads table if available
  try {
    let query = supabase.from('leads').select('id, business_id', { count: 'exact', head: true });
    if (!isAll) {
      query = query.eq('business_id', businessId);
    }
    const { count, error } = await query;
    if (!error && typeof count === 'number' && count > 0) {
      totalLeads = Math.max(totalLeads, count);
    }
  } catch {
    // ignore
  }

  // 3. Query overdue tasks for escalations
  let overdueTasks = 0;
  let inProgressTasks = 0;
  try {
    const today = new Date().toISOString().split('T')[0];
    let query = supabase.from('tasks').select('id, status, due_date, business_id');
    if (!isAll) {
      query = query.eq('business_id', businessId);
    }
    const { data: tasks, error } = await query;
    if (!error && Array.isArray(tasks)) {
      overdueTasks = tasks.filter(
        (t) => t.status !== 'completed' && t.due_date && t.due_date < today
      ).length;
      inProgressTasks = tasks.filter((t) => t.status === 'in_progress' || t.status === 'pending_approval').length;
    }
  } catch {
    // ignore
  }

  const avgCpl = totalLeads > 0 ? Math.round(totalAdSpend / totalLeads) : 0;

  return {
    marketingSpend: totalAdSpend,
    metaAdSpend: totalAdSpend,
    inboundLeads: totalLeads,
    avgCpl,
    overdueTasks,
    criticalEscalations: overdueTasks > 0 ? 1 : 0,
    inProgressTasks,
  };
}

/**
 * Fetches real published social media content posts for the workspace
 */
export async function fetchDirectorContentPosts(
  businessId?: string,
  timePeriod: string = 'this_month'
): Promise<DirectorPostRecord[]> {
  const isAll = !businessId || businessId === 'all';
  const results: DirectorPostRecord[] = [];

  // 1. Try querying Supabase social_posts table
  try {
    let query = supabase
      .from('social_posts')
      .select('*')
      .order('published_at', { ascending: false });

    if (!isAll) {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data) && data.length > 0) {
      data.forEach((p) => {
        results.push({
          id: p.id,
          businessId: p.business_id,
          unitName: p.business_name || 'Operating Unit',
          channel: (p.channel as any) || 'instagram',
          handle: p.handle || '@hospital',
          title: p.title || p.caption || 'Published Social Post',
          format: p.format || 'Reel',
          datePeriod: determinePeriod(p.published_at),
          dateFormatted: formatDisplayDate(p.published_at),
          views: Number(p.reach_count || p.views_count) || 0,
          likes: Number(p.likes_count) || 0,
          comments: Number(p.comments_count) || 0,
          liveUrl: p.live_url || p.permalink_url || '#',
        });
      });
    }
  } catch {
    // ignore
  }

  // 2. Try loading synced Instagram posts from storage if DB had no rows
  if (results.length === 0) {
    try {
      const savedIg = localStorage.getItem('sbh_synced_instagram_posts');
      if (savedIg) {
        const parsed = JSON.parse(savedIg);
        if (Array.isArray(parsed)) {
          parsed.forEach((p: any) => {
            if (isAll || p.businessId === businessId) {
              results.push({
                id: p.id,
                businessId: p.businessId,
                unitName: p.businessName || 'Operating Unit',
                channel: 'instagram',
                handle: p.handle || '@sbh.womenhospital',
                title: p.caption?.slice(0, 70) || 'Instagram Creative Update',
                format: p.mediaType === 'reel' ? 'Reel' : 'Photo',
                datePeriod: determinePeriod(p.publishedAt),
                dateFormatted: formatDisplayDate(p.publishedAt),
                views: p.viewsCount || 0,
                likes: p.likesCount || 0,
                comments: p.commentsCount || 0,
                liveUrl: p.permalinkUrl || '#',
              });
            }
          });
        }
      }
    } catch {
      // ignore
    }
  }

  // Filter by requested period
  if (timePeriod === 'all') return results;
  return results.filter((r) => {
    if (timePeriod === 'this_month') return r.datePeriod !== 'last_month';
    return r.datePeriod === timePeriod;
  });
}

function determinePeriod(
  dateString?: string
): 'today' | 'yesterday' | 'last_7_days' | 'this_month' | 'last_month' {
  if (!dateString) return 'this_month';
  const postDate = new Date(dateString);
  const now = new Date();

  const diffMs = now.getTime() - postDate.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 24) return 'today';
  if (diffHours < 48) return 'yesterday';
  if (diffHours < 24 * 7) return 'last_7_days';
  if (postDate.getMonth() === now.getMonth() && postDate.getFullYear() === now.getFullYear()) {
    return 'this_month';
  }
  return 'last_month';
}

function formatDisplayDate(dateString?: string): string {
  if (!dateString) return 'Recent';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
