import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CompanyEscalationModal } from '@/components/settings/CompanyEscalationModal';
import { useBusiness } from '@/hooks/useBusiness';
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
  Star,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Send,
  X,
  MessageSquare,
  Sparkles,
  Bot,
  Mail,
  RefreshCw,
  Settings,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  fetchReviews,
  createReview,
  submitReviewReply,
  GoogleReviewRecord,
} from '@/services/api/reviews';
import { gmbApi, useGmbOrgId, useGmbState, profilesForUnit } from '@/services/api/gmb';
import { Toast, useToast } from '@/components/ui/Toast';
import {
  analyzeReviewAndGenerateReply,
  AIReviewAnalysis,
} from '@/services/ai/googleReviewsAI';

const AUTO_SYNC_MS = 5 * 60 * 1000;

const formatDate = (iso: string) =>
  iso
    ? new Date(iso).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recent';

export function isGoogleAuthCredentialError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('invalid authentication credentials') ||
    lower.includes('expected oauth 2 access token') ||
    lower.includes('unauthenticated') ||
    lower.includes('invalid_token') ||
    lower.includes('401')
  );
}

const formatDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

const timeTaken = (from?: string, to?: string) => {
  const minutes = from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 60000) : -1;
  if (minutes < 0) return '';
  if (minutes < 60) return ` · after ${minutes} min`;
  if (minutes < 48 * 60) return ` · after ${Math.round(minutes / 60)} h`;
  return ` · after ${Math.round(minutes / 1440)} days`;
};

export const GoogleReviews: React.FC = () => {
  const navigate = useNavigate();
  const { selectedBusinessId, businesses } = useBusiness();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const effectiveOrgId = useGmbOrgId();
  const { data: gmb, isLoading: isLoadingGmb, error: gmbLoadError, refresh } = useGmbState(effectiveOrgId);
  const manualQuery = useQuery({
    queryKey: ['manual-reviews', effectiveOrgId],
    queryFn: () => fetchReviews(undefined, effectiveOrgId),
    enabled: Boolean(effectiveOrgId),
  });
  const loading = isLoadingGmb || manualQuery.isLoading;
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(loading);
    return () => setPageDataLoading(false);
  }, [loading, setPageDataLoading]);

  const [isRunningAutoReply, setIsRunningAutoReply] = useState(false);
  const { toast, showToast, clearToast } = useToast();
  const unitFilter = selectedBusinessId;
  const [filterRating, setFilterRating] = useState('all');
  const [timeFilter, setTimeFilter] = useState<
    'overall' | 'today' | 'yesterday' | 'week' | 'month' | 'last_month' | 'year' | 'year_to_year'
  >('overall');
  const [aiDrafts, setAiDrafts] = useState<Record<string, string>>({});
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  useEffect(() => setSearchText(searchParams.get('q') || ''), [searchParams]);
  const [dispatchingEscalationId, setDispatchingEscalationId] = useState<string | null>(null);

  const aiAutoPilot = gmb?.autoPilot ?? true;
  const departmentEmailDispatched = gmb?.deptEscalations ?? {};
  const escalatedAlertSent = gmb?.escalatedIds ?? {};
  const unitProfiles = useMemo(
    () => profilesForUnit(gmb?.locations ?? [], selectedBusinessId, businesses).filter((p) => p.isLinked),
    [gmb?.locations, selectedBusinessId, businesses]
  );
  /** What this profile's owner entered, for reply drafts. */
  const replyFacts = (locationId: string) => {
    const profile = unitProfiles.find((p) => p.id === locationId);
    return {
      services: profile?.settings.services,
      keywords: profile?.settings.keywords,
      serviceAreas: profile?.settings.serviceAreas,
      phone: profile?.phone,
    };
  };
  const googleReviewIds = useMemo(() => new Set((gmb?.reviews ?? []).map((r) => r.id)), [gmb?.reviews]);
  const syncError = unitProfiles.find((p) => p.syncError && !isGoogleAuthCredentialError(p.syncError))?.syncError;

  // Saved Google reviews of this unit's profiles, plus reviews entered by hand.
  const reviews = useMemo<GoogleReviewRecord[]>(() => {
    const names = new Map(unitProfiles.map((p) => [p.id, p.locationName]));
    const fromGoogle = (gmb?.reviews ?? [])
      .filter((r) => names.has(r.locationId))
      .map<GoogleReviewRecord>((r) => ({
        id: r.id,
        businessId: r.locationId,
        businessName: names.get(r.locationId) || 'Google Business Profile',
        reviewerName: r.reviewerName,
        rating: r.rating,
        text: r.text,
        date: formatDate(r.createdAt),
        sentiment: r.rating >= 4 ? 'positive' : r.rating === 3 ? 'neutral' : 'negative',
        status: r.replyText ? 'published' : 'unanswered',
        replyText: r.replyText,
        receivedAt: r.createdAt,
        repliedAt: r.repliedAt,
      }));
    return [...fromGoogle, ...(manualQuery.data ?? []).filter((r) => r.businessId === selectedBusinessId)];
  }, [gmb?.reviews, manualQuery.data, unitProfiles, selectedBusinessId]);

  // Server-side sync with the stored refresh token; the server skips profiles synced recently.
  const isConnected = gmb?.isConnected ?? false;
  const syncingRef = useRef(false);
  const syncNow = async (force = false) => {
    if (!effectiveOrgId || syncingRef.current) return;
    syncingRef.current = true;
    try {
      const res = await gmbApi.syncReviews(effectiveOrgId, force);
      if (res.synced > 0 || res.escalated > 0 || force) await refresh();
    } catch (err) {
      if (force) showToast(err instanceof Error ? err.message : 'Review sync failed', 'error');
    } finally {
      syncingRef.current = false;
    }
  };

  useEffect(() => {
    if (!isConnected) return;
    syncNow();
    const timer = setInterval(() => syncNow(), AUTO_SYNC_MS);
    return () => clearInterval(timer);
  }, [isConnected, effectiveOrgId]);

  // Auto-Pilot prepares drafts for 1-3 star reviews. Publishing always waits for a click.
  const draftedRef = useRef(new Set<string>());
  useEffect(() => {
    if (!aiAutoPilot) return;
    const fresh = reviews.filter(
      (r) => r.status === 'unanswered' && r.rating <= 3 && !draftedRef.current.has(r.id)
    );
    if (fresh.length === 0) return;
    const drafts: Record<string, string> = {};
    for (const rev of fresh) {
      draftedRef.current.add(rev.id);
      drafts[rev.id] = analyzeReviewAndGenerateReply({
        reviewerName: rev.reviewerName,
        rating: rev.rating,
        text: rev.text,
        businessName: rev.businessName,
        facts: replyFacts(rev.businessId),
      }).suggestedReply;
    }
    setAiDrafts((prev) => ({ ...drafts, ...prev }));
  }, [reviews, aiAutoPilot]);

  // Add Review Modal
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const scoped = reviews;

    type Bucket = { key: string; label: string; count: number; replied: number; pending: number };
    const buckets: Bucket[] = [];

    if (timeFilter === 'today' || timeFilter === 'yesterday' || timeFilter === 'week') {
      const daysCount = timeFilter === 'week' ? 7 : 2;
      for (let i = daysCount - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const label =
          i === 0 ? 'Today' : i === 1 ? 'Yesterday' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        buckets.push({ key, label, count: 0, replied: 0, pending: 0 });
      }
      scoped.forEach((r) => {
        const d = new Date(r.date);
        if (Number.isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const b = buckets.find((x) => x.key === key);
        if (b) {
          b.count += 1;
          if (r.status === 'published' || Boolean(r.replyText)) b.replied += 1;
          else b.pending += 1;
        }
      });
    } else if (timeFilter === 'month' || timeFilter === 'last_month') {
      const refMonth =
        timeFilter === 'last_month'
          ? new Date(now.getFullYear(), now.getMonth() - 1, 1)
          : new Date(now.getFullYear(), now.getMonth(), 1);
      const daysInMonth = new Date(refMonth.getFullYear(), refMonth.getMonth() + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const key = `${refMonth.getFullYear()}-${String(refMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        buckets.push({ key, label: `${day}`, count: 0, replied: 0, pending: 0 });
      }
      scoped.forEach((r) => {
        const d = new Date(r.date);
        if (Number.isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const b = buckets.find((x) => x.key === key);
        if (b) {
          b.count += 1;
          if (r.status === 'published' || Boolean(r.replyText)) b.replied += 1;
          else b.pending += 1;
        }
      });
    } else if (timeFilter === 'year_to_year') {
      const yearsSet = new Set<number>([now.getFullYear() - 1, now.getFullYear()]);
      scoped.forEach((r) => {
        const d = new Date(r.date);
        if (!Number.isNaN(d.getTime())) yearsSet.add(d.getFullYear());
      });
      Array.from(yearsSet)
        .sort((a, b) => a - b)
        .forEach((yr) => {
          buckets.push({ key: String(yr), label: String(yr), count: 0, replied: 0, pending: 0 });
        });
      scoped.forEach((r) => {
        const d = new Date(r.date);
        if (Number.isNaN(d.getTime())) return;
        const b = buckets.find((x) => x.key === String(d.getFullYear()));
        if (b) {
          b.count += 1;
          if (r.status === 'published' || Boolean(r.replyText)) b.replied += 1;
          else b.pending += 1;
        }
      });
    } else {
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
        buckets.push({ key, label, count: 0, replied: 0, pending: 0 });
      }
      scoped.forEach((r) => {
        const d = new Date(r.date);
        if (Number.isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const b = buckets.find((x) => x.key === key);
        if (b) {
          b.count += 1;
          if (r.status === 'published' || Boolean(r.replyText)) b.replied += 1;
          else b.pending += 1;
        }
      });
    }

    return buckets.map((b, idx) => ({
      ...b,
      isUp: idx === 0 ? true : b.count >= buckets[idx - 1].count,
    }));
  }, [reviews, timeFilter]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [saving, setSaving] = useState(false);

  // Reply Draft & Escalation State
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState<AIReviewAnalysis | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  useEffect(() => {
    if (businesses.length > 0 && !businesses.some((b) => b.id === businessId)) {
      setBusinessId(selectedBusinessId || businesses[0].id);
    }
  }, [businesses, businessId, selectedBusinessId]);

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewText.trim()) return;

    setSaving(true);
    const created = await createReview({
      businessId: businessId || unitFilter,
      reviewerName,
      rating: Number(rating),
      reviewText,
    });

    if (created) {
      setIsModalOpen(false);
      setReviewerName('');
      setReviewText('');
      manualQuery.refetch();
    } else {
      showToast('Could not save the review.', 'error');
    }
    setSaving(false);
  };

  const handleRunAiAutoReply = () => {
    const pending = reviews.filter((r) => r.status === 'unanswered');
    if (pending.length === 0) {
      showToast('All reviews already have responses!');
      return;
    }
    setIsRunningAutoReply(true);
    const drafts: Record<string, string> = {};
    for (const rev of pending) {
      drafts[rev.id] = analyzeReviewAndGenerateReply({
        reviewerName: rev.reviewerName,
        rating: rev.rating,
        text: rev.text,
        businessName: rev.businessName,
        facts: replyFacts(rev.businessId),
      }).suggestedReply;
    }
    setAiDrafts((prev) => ({ ...drafts, ...prev }));
    showToast(`AI generated ${pending.length} reply draft(s) — review them and click "Send Reply" to publish.`);
    setIsRunningAutoReply(false);
  };

  const handlePublishReply = async (id: string, customText?: string): Promise<boolean> => {
    const textToPublish = (customText || replyText).trim();
    if (!textToPublish) return false;

    setPublishingId(id);
    try {
      if (googleReviewIds.has(id)) {
        await gmbApi.publishReply(effectiveOrgId, id, textToPublish);
        await refresh();
        showToast('🎉 Reply published to Google Business Profile!');
      } else {
        if (!(await submitReviewReply(id, textToPublish))) throw new Error('Failed to save reply. Please try again.');
        await manualQuery.refetch();
        showToast('🎉 Reply saved!');
      }
      setActiveReplyId(null);
      setReplyText('');
      setActiveAnalysis(null);
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to publish the reply', 'error');
      // Picks up the server's note when Google refused this review.
      void refresh();
      return false;
    } finally {
      setPublishingId(null);
    }
  };

  // Trigger AI Auto-Generate Reply
  const handleGenerateAIReply = (rev: GoogleReviewRecord) => {
    const analysis = analyzeReviewAndGenerateReply({
      reviewerName: rev.reviewerName,
      rating: rev.rating,
      text: rev.text,
      businessName: rev.businessName,
      facts: replyFacts(rev.businessId),
    });

    setActiveReplyId(rev.id);
    setReplyText(analysis.suggestedReply);
    setActiveAnalysis(analysis);
  };

  // Department / Director escalation email, sent and recorded on the server
  const handleEscalate = async (rev: GoogleReviewRecord, kind: 'department' | 'director') => {
    setDispatchingEscalationId(rev.id);
    try {
      const res = await gmbApi.escalate(effectiveOrgId, rev.id, kind);
      if (!res.sent) throw new Error(res.error || 'Escalation email was not sent');
      await refresh();
      showToast(`✅ Team notified: ${(res.recipients || []).join(', ')}${res.from ? ` (from ${res.from})` : ''}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Escalation email was not sent', 'error');
    } finally {
      setDispatchingEscalationId(null);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    const matchesRating =
      filterRating === 'all' ||
      (filterRating === '1' ? r.rating <= 2 : r.rating === Number(filterRating));

    if (!matchesRating) return false;
    if (timeFilter === 'overall') return true;

    const d = new Date(r.date);
    if (Number.isNaN(d.getTime())) return true;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    if (timeFilter === 'today') return d >= startOfToday;
    if (timeFilter === 'yesterday') return d >= startOfYesterday && d < startOfToday;
    if (timeFilter === 'week') {
      const weekAgo = new Date(startOfToday);
      weekAgo.setDate(weekAgo.getDate() - 6);
      return d >= weekAgo;
    }
    if (timeFilter === 'month') {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }
    if (timeFilter === 'last_month') {
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return d.getFullYear() === lm.getFullYear() && d.getMonth() === lm.getMonth();
    }
    if (timeFilter === 'year') {
      return d.getFullYear() === now.getFullYear();
    }
    if (timeFilter === 'year_to_year') {
      return d.getFullYear() >= now.getFullYear() - 1;
    }
    return true;
  }).sort((a, b) => {
    const ta = new Date(a.date).getTime();
    const tb = new Date(b.date).getTime();
    if (Number.isNaN(tb) || Number.isNaN(ta)) return 0;
    return tb - ta;
  });

  const avgRating = filteredReviews.length > 0
    ? (filteredReviews.reduce((acc, r) => acc + r.rating, 0) / filteredReviews.length).toFixed(1)
    : '5.0';

  const unansweredCount = filteredReviews.filter((r) => r.status === 'unanswered').length;
  const repliedCount = filteredReviews.filter((r) => r.status === 'published' || Boolean(r.replyText)).length;
  const criticalComplaints = filteredReviews.filter((r) => r.rating <= 3);
  const escalatedCount = criticalComplaints.filter(
    (r) => Boolean(escalatedAlertSent[r.id]) || Boolean(departmentEmailDispatched[r.id])
  ).length;
  const pendingEscalationCount = Math.max(0, criticalComplaints.length - escalatedCount);

  // The search narrows the list only; the figures above keep describing the whole period.
  const query = searchText.trim().toLowerCase();
  const visibleReviews = query
    ? filteredReviews.filter((r) => `${r.reviewerName} ${r.text} ${r.replyText || ''}`.toLowerCase().includes(query))
    : filteredReviews;

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const todayReviews = filteredReviews.filter((r) => r.date === todayFormatted || r.date === 'Recent');
  // Counted by the day the reply was sent, not the day the review arrived.
  const unitReviewIds = new Set(reviews.map((r) => r.id));
  const todayRepliedCount = (gmb?.reviews ?? []).filter(
    (r) => unitReviewIds.has(r.id) && r.repliedAt && new Date(r.repliedAt).toDateString() === new Date().toDateString()
  ).length;

  // Star Rating Counts & Breakdown
  const totalReviewsCount = filteredReviews.length;
  const count5Star = filteredReviews.filter((r) => r.rating === 5).length;
  const count4Star = filteredReviews.filter((r) => r.rating === 4).length;
  const count3Star = filteredReviews.filter((r) => r.rating === 3).length;
  const count2Star = filteredReviews.filter((r) => r.rating === 2).length;
  const count1Star = filteredReviews.filter((r) => r.rating === 1).length;

  const nowDate = new Date();
  const thisMonthReviews = reviews.filter((r) => {
    const d = new Date(r.date);
    return !Number.isNaN(d.getTime()) && d.getFullYear() === nowDate.getFullYear() && d.getMonth() === nowDate.getMonth();
  }).length;
  const lastMonthRef = new Date(nowDate.getFullYear(), nowDate.getMonth() - 1, 1);
  const lastMonthReviews = reviews.filter((r) => {
    const d = new Date(r.date);
    return !Number.isNaN(d.getTime()) && d.getFullYear() === lastMonthRef.getFullYear() && d.getMonth() === lastMonthRef.getMonth();
  }).length;
  const momGrowth = lastMonthReviews > 0 ? Math.round(((thisMonthReviews - lastMonthReviews) / lastMonthReviews) * 100) : 0;

  return (
    <PageContainer
      title="Google Business Reviews"
      subtitle="Live customer feedback, AI replies & escalations across connected locations."
      actions={
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => navigate('/accounts/gmb')}>
            <ExternalLink className="w-3.5 h-3.5 mr-1.5 text-[#5B5BF6]" />
            Manage Profiles
          </Button>

          <Button variant="secondary" size="sm" onClick={() => setIsSettingsOpen(true)}>
            <Settings className="w-3.5 h-3.5 mr-1.5 text-[#0F172A]" />
            Settings
          </Button>

          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Review
          </Button>
        </div>
      }
    >
      <Toast toast={toast} onClose={clearToast} />

      {gmbLoadError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <span>Could not load saved reviews: {gmbLoadError instanceof Error ? gmbLoadError.message : 'unknown error'}</span>
          <Button variant="outline" size="sm" onClick={() => refresh()}>Retry</Button>
        </div>
      )}

      {gmb?.needsReconnect && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-semibold">Connect Google once so new reviews sync automatically and replies can be published.</span>
          <Button variant="primary" size="sm" onClick={() => navigate('/accounts/gmb')}>Reconnect Google Business</Button>
        </div>
      )}

      {isConnected && syncError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
          <span>Last review sync did not finish: {syncError}</span>
          <Button variant="outline" size="sm" onClick={() => syncNow(true)}>Retry sync</Button>
        </div>
      )}

      {/* REPUTATION OVERVIEW */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-4 relative overflow-hidden rounded-[26px] bg-[#0B1026] text-white p-6">
          <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-[#5B5BF6]/50 blur-[70px]" />
          <div className="absolute -bottom-24 -left-10 w-56 h-56 rounded-full bg-[#EC4899]/30 blur-[70px]" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">Reputation score</p>
            <div className="mt-3 flex items-end gap-3">
              <span className="text-6xl font-bold leading-none">{totalReviewsCount ? avgRating : '—'}</span>
              <span className="pb-1.5">
                <span className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${totalReviewsCount && n <= Math.round(Number(avgRating)) ? 'fill-amber-400 text-amber-400' : 'text-white/25'}`}
                    />
                  ))}
                </span>
                <span className="block mt-1 text-xs text-slate-300">{totalReviewsCount} reviews</span>
              </span>
            </div>

            <div className="mt-6 space-y-2.5">
              {[
                { stars: 5, count: count5Star, color: 'bg-emerald-400' },
                { stars: 4, count: count4Star, color: 'bg-cyan-400' },
                { stars: 3, count: count3Star, color: 'bg-amber-400' },
                { stars: 2, count: count2Star, color: 'bg-orange-400' },
                { stars: 1, count: count1Star, color: 'bg-rose-500' },
              ].map((tier) => (
                <div key={tier.stars} className="flex items-center gap-3 text-xs">
                  <span className="w-7 text-slate-300">{tier.stars} ★</span>
                  <span className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                    <span
                      className={`block h-full rounded-full ${tier.color}`}
                      style={{ width: `${totalReviewsCount ? (tier.count / totalReviewsCount) * 100 : 0}%` }}
                    />
                  </span>
                  <span className="w-8 text-right font-semibold">{tier.count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="xl:col-span-8 grid grid-cols-2 gap-4">
          {[
            {
              label: 'Replies sent today',
              value: todayRepliedCount,
              note: `${todayReviews.length} new reviews today`,
              icon: MessageSquare,
              tone: 'from-[#5B5BF6] to-[#8B5CF6]',
            },
            {
              label: 'Response rate',
              value: `${totalReviewsCount ? Math.round((repliedCount / totalReviewsCount) * 100) : 0}%`,
              note: `${repliedCount} of ${totalReviewsCount} answered`,
              icon: CheckCircle2,
              tone: 'from-emerald-500 to-teal-500',
            },
            {
              label: 'Low ratings (1–3★)',
              value: criticalComplaints.length,
              note: `${unansweredCount} awaiting a reply`,
              icon: AlertTriangle,
              tone: 'from-rose-500 to-orange-500',
            },
            {
              label: 'Escalated',
              value: `${escalatedCount}/${criticalComplaints.length}`,
              note: pendingEscalationCount > 0 ? `${pendingEscalationCount} still to escalate` : 'Nothing pending',
              icon: Mail,
              tone: 'from-amber-500 to-pink-500',
            },
          ].map(({ label, value, note, icon: Icon, tone }) => (
            <div key={label} className="rounded-[22px] bg-white border border-[#E6E8F0] p-5 flex flex-col justify-between gap-4 fluent-card-hover">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#5B647A]">{label}</span>
                <span className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${tone} text-white flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </span>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#0F172A]">{value}</div>
                <div className="text-xs text-[#5B647A] mt-1">{note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI ASSISTANT */}
      <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-[#5B5BF6] via-[#22D3EE] to-[#EC4899]">
        <div className="rounded-[21px] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#8B5CF6] text-white flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">AI review assistant</h3>
              <p className="text-[13px] text-[#5B647A] mt-0.5">
                Auto-Pilot drafts replies for 1–3★ reviews. New reviews are checked every 2 minutes, and low ratings are emailed to your contacts. Turn on automatic posting per profile in Manage Profiles → Settings.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={aiAutoPilot}
                onChange={async (e) => {
                  try {
                    await gmbApi.setAutoPilot(effectiveOrgId, e.target.checked);
                    await refresh();
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : 'Could not save Auto-Pilot', 'error');
                  }
                }}
              />
              <span className="relative w-11 h-6 rounded-full bg-slate-300 transition-colors peer-checked:bg-[#5B5BF6] peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-200 after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
              Auto-Pilot
            </label>
            <button
              type="button"
              disabled={isRunningAutoReply || unansweredCount === 0}
              onClick={handleRunAiAutoReply}
              className="min-h-[42px] px-4 rounded-2xl bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              <Sparkles className={`w-4 h-4 ${isRunningAutoReply ? 'animate-spin' : ''}`} />
              {isRunningAutoReply ? 'Drafting…' : `Draft AI replies (${unansweredCount})`}
            </button>
          </div>
        </div>
      </div>

      {/* 12-MONTH TREND */}
      <section className="rounded-[22px] bg-white border border-[#E6E8F0] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">Review volume, last 12 months</h3>
            <p className="text-[13px] text-[#5B647A] mt-0.5">
              {monthlyTrend.reduce((s, m) => s + m.count, 0)} reviews • {thisMonthReviews} this month, {lastMonthReviews} last month
              {lastMonthReviews > 0 && (
                <span className={`ml-1.5 font-semibold ${momGrowth < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  ({momGrowth > 0 ? '+' : ''}{momGrowth}%)
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[#5B647A]">
            <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Up or level</span>
            <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Down</span>
          </div>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrend} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F7" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(91, 91, 246, 0.06)' }}
                contentStyle={{ borderRadius: 14, border: '1px solid #E6E8F0', fontSize: 12 }}
                formatter={(value: any, name: any, props: any) => {
                  const point = props?.payload;
                  if (name === 'count' && point) {
                    return [`${value} (replied ${point.replied}, pending ${point.pending})`, 'Reviews'];
                  }
                  return [value, name];
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={38}>
                {monthlyTrend.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.isUp ? '#10b981' : '#f43f5e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* FILTER BAR */}
      <div className="p-3 bg-white rounded-2xl border border-[#EFF1F7] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-900">
          Showing {visibleReviews.length} Verified Reviews
        </span>

        <label className="relative flex-1 sm:max-w-md">
          <Search className="w-4 h-4 text-[#5B5BF6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by reviewer name or comment"
            aria-label="Search reviews"
            className="w-full min-h-[42px] pl-10 pr-3 rounded-xl border-2 border-[#E6E8F0] bg-white text-sm focus:outline-none focus:border-[#5B5BF6]"
          />
        </label>

        <div className="flex items-center gap-2">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value as any)}
            className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
          >
            <option value="overall">Overall (All Time)</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">Last 7 Days (Week)</option>
            <option value="month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="year">This Year</option>
            <option value="year_to_year">Year-to-Year Comparison</option>
          </select>

          <select
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
          >
            <option value="all">All Star Ratings</option>
            <option value="5">5 Star Reviews Only</option>
            <option value="4">4 Star Reviews Only</option>
            <option value="3">3 Star Reviews Only</option>
            <option value="1">1-2 Star Grievances</option>
          </select>
        </div>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="p-10 rounded-3xl bg-white border border-[#E6E8F0] shadow-sm text-center space-y-5">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#168BFA] opacity-20 animate-ping" />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#7C3AED] text-white flex items-center justify-center shadow-lg shadow-[#5B5BF6]/25">
              <RefreshCw className="w-7 h-7 animate-spin" />
            </div>
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#0F172A]">
              Searching &amp; Syncing All Google Business Reviews...
            </h3>
            <p className="text-[13px] text-[#5B647A] mt-1 max-w-md mx-auto">
              Fetching verified customer feedback, star ratings, and reply statuses across your connected locations.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-left">
            {[1, 2].map((n) => (
              <div key={n} className="p-5 rounded-2xl bg-[#F6F7FB] border border-[#E6E8F0] animate-pulse space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#E6E8F0]" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3 w-32 bg-[#E6E8F0] rounded" />
                    <div className="h-2.5 w-20 bg-[#E6E8F0] rounded" />
                  </div>
                </div>
                <div className="h-3 w-full bg-[#E6E8F0] rounded" />
                <div className="h-3 w-3/4 bg-[#E6E8F0] rounded" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredReviews.length === 0 ? (
        /* CLEAN EMPTY STATE */
        <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#5B5BF6] flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No Patient Reviews Yet</h3>
          {unitProfiles.length === 0 && (
            <Button variant="secondary" size="sm" className="mt-4 mr-2" onClick={() => navigate('/accounts/gmb')}>
              Connect Google Business for this unit
            </Button>
          )}
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Your reviews list is completely fresh. When patients submit feedback or when Google Business Profile is synced, reviews will appear here.
          </p>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add First Review
          </Button>
        </div>
      ) : (
        /* REVIEWS LIST */
        <div className="space-y-4">
          {visibleReviews.map((rev) => {
            const isNegativeReview = rev.rating <= 3;

            return (
              <Card
                key={rev.id}
                hover
                className={`p-5 space-y-3.5 border ${isNegativeReview ? 'border-amber-200 bg-amber-50/20' : 'border-[#EFF1F7]'
                  }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#22D3EE] flex items-center justify-center font-bold text-xs text-white">
                      {rev.reviewerName.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{rev.reviewerName}</div>
                      <div className="text-[11px] text-slate-400 font-medium">
                        {rev.businessName} • {rev.date}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex text-amber-400 text-base">
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </div>
                    {isNegativeReview && (
                      <Badge variant="danger" size="sm">
                        NEEDS ATTENTION
                      </Badge>
                    )}
                    <Badge
                      variant={rev.status === 'published' ? 'success' : 'warning'}
                      size="sm"
                    >
                      {rev.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  "{rev.text}"
                </p>

                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4A47E0]">Received {formatDateTime(rev.receivedAt) || rev.date}</span>
                  {rev.repliedAt && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                      Replied {formatDateTime(rev.repliedAt)}
                      {timeTaken(rev.receivedAt, rev.repliedAt)}
                    </span>
                  )}
                </div>

                {/* Team alert for a low rating */}
                {isNegativeReview && (
                  <div
                    className={`rounded-2xl border p-4 flex flex-col md:flex-row md:items-center gap-4 ${
                      departmentEmailDispatched[rev.id]
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-rose-200 bg-gradient-to-r from-rose-50 to-orange-50'
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-lg bg-gradient-to-br ${
                        departmentEmailDispatched[rev.id] ? 'from-emerald-500 to-teal-500' : 'from-rose-500 to-orange-500'
                      }`}
                    >
                      {departmentEmailDispatched[rev.id] ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-bold text-slate-900">
                        {departmentEmailDispatched[rev.id] ? 'Your team has been alerted' : 'This review needs your team'}
                      </p>
                      <p className="text-sm text-slate-600 break-words">
                        {departmentEmailDispatched[rev.id]
                          ? `Sent at ${departmentEmailDispatched[rev.id].sentAt} to ${departmentEmailDispatched[rev.id].email}`
                          : 'Email the rating and comment to your escalation contacts so they can call the customer.'}
                      </p>
                    </div>
                    {!departmentEmailDispatched[rev.id] && (
                      <button
                        type="button"
                        disabled={dispatchingEscalationId === rev.id}
                        onClick={() => handleEscalate(rev, 'department')}
                        className="min-h-[46px] px-6 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white text-sm font-bold shadow-lg shadow-rose-500/30 inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {dispatchingEscalationId === rev.id ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {dispatchingEscalationId === rev.id ? 'Sending…' : 'Notify my team'}
                      </button>
                    )}
                  </div>
                )}

                {/* Published Response */}
                {rev.replyText && (
                  <div className="p-3 rounded-xl bg-[#EEF0FF]/50 border border-indigo-100 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#5B5BF6] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Official Response Published
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed">
                      {rev.replyText}
                    </p>
                  </div>
                )}

                {/* Unanswered Controls */}
                {rev.status === 'unanswered' && gmb?.replyRefusedIds.includes(rev.id) && (
                  <div role="status" className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Google is not accepting a reply to this review.</strong> Google answers that it cannot find it, usually because it was removed or hidden there. The reply button returns after a day.
                    </span>
                  </div>
                )}

                {rev.status === 'unanswered' && !gmb?.replyRefusedIds.includes(rev.id) && (
                  <div className="pt-2 border-t border-[#EFF1F7] space-y-3">
                    {aiDrafts[rev.id] !== undefined && activeReplyId !== rev.id && (
                      <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            AI Generated Reply Draft (Review Before Sending)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setAiDrafts((prev) => {
                                const next = { ...prev };
                                delete next[rev.id];
                                return next;
                              })
                            }
                            className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            Discard
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          value={aiDrafts[rev.id]}
                          onChange={(e) =>
                            setAiDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                          }
                          className="w-full text-xs p-2.5 rounded-xl bg-white border border-emerald-200 focus:outline-none focus:border-emerald-500"
                        />
                        <div className="flex justify-end">
                          <Button
                            variant="primary"
                            size="sm"
                            isLoading={publishingId === rev.id}
                            disabled={publishingId !== null || !aiDrafts[rev.id]?.trim()}
                            onClick={async () => {
                              if (!(await handlePublishReply(rev.id, aiDrafts[rev.id]))) return;
                              setAiDrafts((prev) => {
                                const next = { ...prev };
                                delete next[rev.id];
                                return next;
                              });
                            }}
                          >
                            {publishingId !== rev.id && <Send className="w-3.5 h-3.5 mr-1.5" />}
                            Send Reply to Google
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Active Reply Editor */}
                    {activeReplyId === rev.id ? (
                      <div className="space-y-2.5">
                        {activeAnalysis?.isEscalationRequired && (
                          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                            <div className="font-bold flex items-center gap-1.5 text-amber-900">
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                              Director Escalation Notice:
                            </div>
                            <p className="text-[11px]">{activeAnalysis.escalationReason}</p>
                          </div>
                        )}

                        <textarea
                          rows={3}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write official response or review AI draft..."
                          className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#5B5BF6]"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            {activeAnalysis?.isEscalationRequired &&
                              (escalatedAlertSent[rev.id] ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Escalated to Director
                                </span>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEscalate(rev, 'director')}
                                  isLoading={dispatchingEscalationId === rev.id}
                                  className="text-amber-700 border-amber-300 hover:bg-amber-50 text-xs"
                                >
                                  <Mail className="w-3.5 h-3.5 mr-1" />
                                  Notify director
                                </Button>
                              ))}
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setActiveReplyId(null);
                                setReplyText('');
                                setActiveAnalysis(null);
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              isLoading={publishingId === rev.id}
                              disabled={publishingId !== null}
                              onClick={() => handlePublishReply(rev.id)}
                            >
                              {publishingId !== rev.id && <Send className="w-3.5 h-3.5 mr-1" />}
                              {publishingId === rev.id ? 'Publishing...' : 'Publish to Google'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {isNegativeReview ? (
                          <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Grievance detected: Recommend Director review before replying.
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Positive Patient Feedback • Ready for 1-Click AI Auto-Reply
                          </span>
                        )}

                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleGenerateAIReply(rev)}
                            className="flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#5B5BF6]" />
                            <span>Generate Smart AI Reply</span>
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* ADD REVIEW MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Add Verified Patient Review</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Patient / Reviewer Name</label>
                <input
                  type="text"
                  required
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5B5BF6]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Clinic Unit</label>
                <select
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5B5BF6]"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Star Rating (1 to 5)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-xl transition-transform hover:scale-110 ${star <= rating ? 'text-amber-400' : 'text-slate-200'
                        }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Review Feedback</label>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share the patient feedback or grievance..."
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5B5BF6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={saving}>
                  {saving ? 'Adding...' : 'Save Review'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <CompanyEscalationModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        organizationId={effectiveOrgId}
        title="Google Reviews Escalation & Gmail Sender Settings"
      />
    </PageContainer>
  );
};
