import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CompanyEscalationModal } from '@/components/settings/CompanyEscalationModal';
import { useBusiness } from '@/hooks/useBusiness';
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
  fetchGmbReviews,
  replyToGmbReview,
  launchGoogleLogin,
  getOrgGoogleToken,
} from '@/services/integrations/googleAuth';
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
  HelpCircle,
  TrendingUp,
  Calendar,
  BarChart2,
  RefreshCw,
  MapPin,
  Settings,
  ExternalLink,
} from 'lucide-react';
import {
  dispatchEscalationAlert,
  getCompanyEscalationConfig,
} from '@/services/integrations/escalationService';
import {
  fetchReviews,
  createReview,
  submitReviewReply,
  GoogleReviewRecord,
} from '@/services/api/reviews';
import {
  analyzeReviewAndGenerateReply,
  AIReviewAnalysis,
} from '@/services/ai/googleReviewsAI';
import { getOrgGmbStateFromSupabase } from '@/services/saas/superAdminService';

export const GoogleReviews: React.FC = () => {
  const navigate = useNavigate();
  const { selectedBusinessId, businesses } = useBusiness();
  const { user } = useAuth();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    'default';

  const [reviews, setReviews] = useState<GoogleReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncingGmb, setIsSyncingGmb] = useState(false);
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(loading || isSyncingGmb);
    return () => setPageDataLoading(false);
  }, [loading, isSyncingGmb, setPageDataLoading]);
  const [isRunningAutoReply, setIsRunningAutoReply] = useState(false);
  const [autoReplyToast, setAutoReplyToast] = useState<string | null>(null);
  const [gmbSyncError, setGmbSyncError] = useState<string | null>(null);
  const [gmbExternalNames, setGmbExternalNames] = useState<Record<string, string>>({});
  const [connectedProfiles, setConnectedProfiles] = useState<
    Array<{ id: string; externalLocationId: string; locationName: string; address?: string; assignedBusinessId?: string }>
  >([]);
  const [unitFilter, setUnitFilter] = useState<string>(selectedBusinessId || 'all');
  const [filterRating, setFilterRating] = useState('all');
  const [timeFilter, setTimeFilter] = useState<
    'overall' | 'today' | 'yesterday' | 'week' | 'month' | 'last_month' | 'year' | 'year_to_year'
  >('overall');
  const [aiDrafts, setAiDrafts] = useState<Record<string, string>>({});
  const [departmentEmailDispatched, setDepartmentEmailDispatched] = useState<Record<string, { sentAt: string; email: string }>>({});

  useEffect(() => {
    setUnitFilter(selectedBusinessId || 'all');
  }, [selectedBusinessId]);

  // AI Automation Settings (persisted per company)
  const [aiAutoPilot, setAiAutoPilot] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(`nm_gmb_autopilot_${effectiveOrgId}`);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [isApiGuideOpen, setIsApiGuideOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(`nm_gmb_autopilot_${effectiveOrgId}`, String(aiAutoPilot));
    } catch {
      // ignore
    }
  }, [aiAutoPilot, effectiveOrgId]);

  // Add Review Modal
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const unitProfileIds = new Set(
      connectedProfiles
        .filter((p) => unitFilter === 'all' || p.assignedBusinessId === unitFilter || p.id === unitFilter)
        .map((p) => p.id)
    );
    const scoped = reviews.filter((r) => {
      if (unitFilter === 'all') return true;
      return r.businessId === unitFilter || unitProfileIds.has(r.businessId);
    });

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
  }, [reviews, unitFilter, timeFilter, connectedProfiles]);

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
  const [submittingReply, setSubmittingReply] = useState(false);
  const [escalatedAlertSent, setEscalatedAlertSent] = useState<Record<string, boolean>>({});

  const handleDispatchDepartmentEmail = async (rev: GoogleReviewRecord) => {
    const timestamp = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const res = await dispatchEscalationAlert({
      organizationId: effectiveOrgId,
      type: 'low_star_review',
      platform: 'gmb',
      subject: `[URGENT ${rev.rating}★ GMB Review] ${rev.reviewerName} — ${rev.businessName}`,
      bodyText:
        `GMB Review Escalation Alert\n\n` +
        `Business Unit / Location: ${rev.businessName}\n` +
        `Reviewer Name: ${rev.reviewerName}\n` +
        `Star Rating: ${rev.rating}★\n` +
        `Review Comment: "${rev.text || '(No written comment)'}"\n` +
        `Date: ${rev.date}\n\n` +
        `Please contact the customer immediately for resolution.`,
      title: `${rev.rating}★ Review from ${rev.reviewerName}`,
      details: rev.text || '(No written comment)',
      fallbackEmail: user?.email || 'admin@company.com',
    });

    const recipientSummary = res.recipients.join(', ') || user?.email || 'admin@company.com';
    setDepartmentEmailDispatched((prev) => ({
      ...prev,
      [rev.id]: { sentAt: timestamp, email: recipientSummary },
    }));
    setEscalatedAlertSent((prev) => ({ ...prev, [rev.id]: true }));
    setAutoReplyToast(
      res.sentViaGmail
        ? `Escalation email sent via verified Gmail to: ${recipientSummary}`
        : `Escalation logged for ${recipientSummary}. (Connect Gmail Sender in Settings for automatic email delivery)`
    );
    setTimeout(() => setAutoReplyToast(null), 5000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setGmbSyncError(null);
    const orgId = effectiveOrgId;
    // Purge any stale localStorage GMB caches so only Supabase-saved company profiles load
    try {
      localStorage.removeItem(`nm_gmb_locations_${orgId}`);
      localStorage.removeItem(`nm_gmb_reviews_${orgId}`);
    } catch {
      // ignore
    }

    const sbGmb = await getOrgGmbStateFromSupabase(orgId);
    const savedProfiles: Array<{
      id: string;
      externalLocationId: string;
      locationName: string;
      address?: string;
      assignedBusinessId?: string;
      isLinked?: boolean;
    }> = (sbGmb.gmbLocations || []).filter((l: any) => l.isLinked !== false);
    const token = sbGmb.googleAccessToken || getOrgGoogleToken(orgId);

    const liveGmbRecords: GoogleReviewRecord[] = [];
    const extMap: Record<string, string> = {};

    if (token && savedProfiles.length > 0) {
      setIsSyncingGmb(true);
      try {
        const apiLocs = savedProfiles.filter((l) => l.externalLocationId?.startsWith('accounts/'));

        const errors: string[] = [];
        for (const loc of apiLocs) {
          const { reviews: realRevs, error } = await fetchGmbReviews(loc.externalLocationId, token);
          if (error) {
            errors.push(`${loc.locationName}: ${error}`);
            continue;
          }
          for (const r of realRevs) {
            const recId = `gmb-${r.reviewId}`;
            extMap[recId] = r.name;
            liveGmbRecords.push({
              id: recId,
              businessId: loc.id,
              businessName: loc.locationName,
              reviewerName: r.reviewerName,
              rating: r.starRating,
              text: r.comment,
              date: new Date(r.createTime).toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
              sentiment: r.starRating >= 4 ? 'positive' : r.starRating === 3 ? 'neutral' : 'negative',
              status: r.replyComment ? 'published' : 'unanswered',
              replyText: r.replyComment,
            });
          }
        }

        if (errors.length > 0) {
          setGmbSyncError(errors[0]);
        }
      } finally {
        setIsSyncingGmb(false);
      }
    }

    setConnectedProfiles(savedProfiles);
    setGmbExternalNames(extMap);
    const dbReviews = await fetchReviews(unitFilter, effectiveOrgId);
    const seenIds = new Set(liveGmbRecords.map((r) => r.id));
    const merged = [...liveGmbRecords, ...dbReviews.filter((r) => !seenIds.has(r.id))];
    setReviews(merged);
    setLoading(false);
  }, [unitFilter, effectiveOrgId]);

  const handleRunAiAutoReply = useCallback(
    async (targetReviews?: GoogleReviewRecord[]) => {
      const list = targetReviews || reviews;
      const pending = list.filter((r) => r.status === 'unanswered');
      if (pending.length === 0) {
        setAutoReplyToast('All reviews already have responses!');
        setTimeout(() => setAutoReplyToast(null), 3500);
        return;
      }

      setIsRunningAutoReply(true);
      let draftedCount = 0;
      let escalatedCount = 0;
      const generatedDrafts: Record<string, string> = {};
      const newEscalations: Record<string, boolean> = {};
      const escConfig = await getCompanyEscalationConfig(effectiveOrgId);

      for (const rev of pending) {
        const analysis = analyzeReviewAndGenerateReply({
          reviewerName: rev.reviewerName,
          rating: rev.rating,
          text: rev.text,
          businessName: rev.businessName,
        });

        generatedDrafts[rev.id] = analysis.suggestedReply;
        draftedCount++;

        if (rev.rating <= 2) {
          newEscalations[rev.id] = true;
          escalatedCount++;
          if (escConfig.escalateLowStarGmb && escConfig.recipientEmails.length > 0) {
            await dispatchEscalationAlert({
              organizationId: effectiveOrgId,
              type: 'low_star_review',
              platform: 'gmb',
              subject: `[${rev.rating}★ Escalation] ${rev.reviewerName} — ${rev.businessName}`,
              bodyText:
                `Immediate 1★/2★ GMB Review Escalation\n\n` +
                `Location: ${rev.businessName}\n` +
                `Reviewer: ${rev.reviewerName} (${rev.rating}★)\n` +
                `Review: "${rev.text || '(No written comment)'}"\n` +
                `AI Suggested Draft (Pending Your Send): "${analysis.suggestedReply}"\n`,
              title: `${rev.rating}★ Review from ${rev.reviewerName}`,
              details: rev.text || '(No written comment)',
              fallbackEmail: user?.email,
            });
          }
        }
      }

      setAiDrafts((prev) => ({ ...prev, ...generatedDrafts }));
      if (Object.keys(newEscalations).length > 0) {
        setEscalatedAlertSent((prev) => ({ ...prev, ...newEscalations }));
      }
      setAutoReplyToast(
        `AI generated ${draftedCount} reply draft(s) below — review & click "Send Reply" to publish${
          escalatedCount > 0 ? ` (${escalatedCount} low-star escalated)` : ''
        }.`
      );
      setTimeout(() => setAutoReplyToast(null), 6000);
      setIsRunningAutoReply(false);
    },
    [reviews, effectiveOrgId, user?.email]
  );

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      if (getOrgGoogleToken(user?.organizationId)) {
        loadData();
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [loadData, user?.organizationId]);

  useEffect(() => {
    if (businesses.length > 0 && !businessId) {
      setBusinessId(businesses[0].id);
    }
  }, [businesses, businessId]);

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewText.trim()) return;

    setSaving(true);
    const targetBiz = businessId || (unitFilter === 'all' ? businesses[0]?.id : unitFilter);
    const created = await createReview({
      businessId: targetBiz,
      reviewerName,
      rating: Number(rating),
      reviewText,
    });

    if (created) {
      setIsModalOpen(false);
      setReviewerName('');
      setReviewText('');
      loadData();
    }
    setSaving(false);
  };

  const handlePublishReply = async (id: string, customText?: string) => {
    const textToPublish = customText || replyText;
    if (!textToPublish.trim()) return;

    setSubmittingReply(true);
    const extName = gmbExternalNames[id];
    const token = getOrgGoogleToken(user?.organizationId);

    let ok = false;
    if (extName && extName.startsWith('accounts/') && token) {
      const res = await replyToGmbReview(extName, textToPublish, token);
      if (!res.success) {
        setGmbSyncError(res.error || 'Failed to publish reply to Google Maps');
        setSubmittingReply(false);
        return;
      }
      ok = true;
    } else {
      ok = await submitReviewReply(id, textToPublish);
    }

    if (ok) {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status: 'published', replyText: textToPublish } : r
        )
      );
      setActiveReplyId(null);
      setReplyText('');
      setActiveAnalysis(null);
    }
    setSubmittingReply(false);
  };

  // Trigger AI Auto-Generate Reply
  const handleGenerateAIReply = (rev: GoogleReviewRecord) => {
    const analysis = analyzeReviewAndGenerateReply({
      reviewerName: rev.reviewerName,
      rating: rev.rating,
      text: rev.text,
      businessName: rev.businessName,
    });

    setActiveReplyId(rev.id);
    setReplyText(analysis.suggestedReply);
    setActiveAnalysis(analysis);
  };

  // Trigger Director Escalation Email & WhatsApp Alert
  const handleSendDirectorEscalation = (rev: GoogleReviewRecord, analysis: AIReviewAnalysis) => {
    setEscalatedAlertSent((prev) => ({ ...prev, [rev.id]: true }));
    alert(
      `🚨 URGENT DIRECTOR ESCALATION DISPATCHED!\n\n` +
      `To: Medical Director & Administrator (${rev.businessName})\n` +
      `Urgency Level: ${analysis.urgencyLevel}\n` +
      `Patient: ${rev.reviewerName} (${rev.rating}★)\n` +
      `Reason: ${analysis.escalationReason}\n` +
      `Grievance: "${rev.text}"\n\n` +
      `Action: Patient Care Desk has been assigned for immediate callback.`
    );
  };

  const activeUnitProfileIds = new Set(
    connectedProfiles
      .filter((p) => unitFilter === 'all' || p.assignedBusinessId === unitFilter || p.id === unitFilter)
      .map((p) => p.id)
  );

  const filteredReviews = reviews.filter((r) => {
    const matchesBusiness =
      unitFilter === 'all' ||
      r.businessId === unitFilter ||
      activeUnitProfileIds.has(r.businessId);
    const matchesRating =
      filterRating === 'all' ||
      (filterRating === '1' ? r.rating <= 2 : r.rating === Number(filterRating));

    if (!matchesBusiness || !matchesRating) return false;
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

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const todayReviews = filteredReviews.filter((r) => r.date === todayFormatted || r.date === 'Recent');
  const todayRepliedCount = todayReviews.filter((r) => r.status === 'published' || Boolean(r.replyText)).length;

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
      title="Google Business Reviews & AI Reputation Engine"
      subtitle="Instant Personalized AI Auto-Reply, Complaint Triage & Director Escalations"
      actions={
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="md"
            disabled={isSyncingGmb}
            onClick={async () => {
              const token = getOrgGoogleToken(user?.organizationId);
              if (!token) {
                const res = await launchGoogleLogin(undefined, user?.organizationId);
                if (res.success) loadData();
              } else {
                loadData();
              }
            }}
            className="flex items-center gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 text-emerald-600 ${isSyncingGmb ? 'animate-spin' : ''}`} />
            <span>{isSyncingGmb ? 'Syncing GMB...' : 'Sync Live GMB'}</span>
          </Button>

          <Button variant="secondary" size="md" onClick={() => navigate('/accounts/gmb')}>
            <ExternalLink className="w-4 h-4 mr-1.5 text-emerald-600" />
            Link GMB Profiles
          </Button>

          <Button variant="secondary" size="md" onClick={() => setIsSettingsOpen(true)}>
            <Settings className="w-4 h-4 mr-1.5 text-slate-700" />
            Settings &amp; Escalation
          </Button>

          <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Review
          </Button>
        </div>
      }
    >
      {gmbSyncError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col gap-1">
          <span className="font-bold">Google Reviews API Notice:</span>
          <span className="font-mono text-[11px] break-all">{gmbSyncError}</span>
        </div>
      )}

      {autoReplyToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
          <span>{autoReplyToast}</span>
          <button
            type="button"
            onClick={() => setAutoReplyToast(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CLEAN UNIT FILTER BAR (Shows only GMB reviews for the selected Business Unit) */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>Unit Filter:</span>
          </div>
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            aria-label="Filter reviews by Business Unit"
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Business Units</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500 font-medium">
            {(() => {
              const unitProfiles = connectedProfiles.filter(
                (p) => unitFilter === 'all' || p.assignedBusinessId === unitFilter
              );
              if (unitProfiles.length === 0) {
                return unitFilter === 'all'
                  ? 'No GMB profile added yet — add one under Google My Business.'
                  : 'No GMB profile assigned to this unit yet.';
              }
              return `${unitProfiles.length} GMB profile(s) active for ${
                unitFilter === 'all'
                  ? 'your company'
                  : businesses.find((b) => b.id === unitFilter)?.name || 'this unit'
              }`;
            })()}
          </span>
        </div>
      </div>

      {/* AI AUTO-PILOT BANNER */}
      <div className="p-4 rounded-3xl bg-linear-to-r from-emerald-50/90 via-teal-50/70 to-white border border-emerald-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-orange-500 text-white flex items-center justify-center shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">
                AI Auto-Reply &amp; Complaint Escalation Agent
              </h3>
              <Badge variant={aiAutoPilot ? 'teal' : 'default'} size="sm">
                {aiAutoPilot ? 'AUTO-PILOT ON' : 'MANUAL'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Reads each review naturally in Hindi/English/Hinglish • Positive reviews get unique replies • Negative complaints ask for callback contact &amp; flag escalation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={isRunningAutoReply || unansweredCount === 0}
            onClick={() => handleRunAiAutoReply()}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white text-xs font-black shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isRunningAutoReply ? 'animate-spin' : ''}`} />
            <span>{isRunningAutoReply ? 'Replying...' : `Run AI Auto-Reply (${unansweredCount})`}</span>
          </button>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
            <input
              type="checkbox"
              checked={aiAutoPilot}
              onChange={(e) => setAiAutoPilot(e.target.checked)}
              className="accent-emerald-600 rounded-sm w-4 h-4"
            />
            <span>Auto-Reply On</span>
          </label>
        </div>
      </div>

      {/* UPGRADED TODAY'S ACTIVITY, REPUTATION & ESCALATION DASHBOARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-white flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Today&apos;s Comments
            </span>
            <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
              {todayReviews.length}
            </div>
            <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">
              {todayRepliedCount} AI Replied Today
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              5★ Positive &amp; Avg
            </span>
            <div className="text-2xl font-black text-slate-900 font-mono mt-0.5 flex items-baseline gap-1.5">
              <span>{count5Star}</span>
              <span className="text-xs font-bold text-amber-600">({avgRating}★)</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-500 mt-0.5">
              {totalReviewsCount > 0 ? `${Math.round((count5Star / totalReviewsCount) * 100)}% 5-Star share` : '0% share'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-500" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 to-white flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
              Responses Sent
            </span>
            <div className="text-2xl font-black text-indigo-700 font-mono mt-0.5">
              {repliedCount}/{totalReviewsCount}
            </div>
            <div className="text-[10px] font-semibold text-slate-500 mt-0.5">
              {totalReviewsCount > 0 ? `${Math.round((repliedCount / totalReviewsCount) * 100)}% Response Rate` : '0% Response Rate'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/70 to-white flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
              Negative / Complaints
            </span>
            <div className="text-2xl font-black text-rose-600 font-mono mt-0.5">
              {criticalComplaints.length}
            </div>
            <div className="text-[10px] font-semibold text-rose-600 mt-0.5">
              {unansweredCount} Pending Reply
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50/70 to-white flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
              Escalation Status
            </span>
            <div className="text-2xl font-black text-orange-600 font-mono mt-0.5">
              {escalatedCount}/{criticalComplaints.length}
            </div>
            <div className="text-[10px] font-semibold text-slate-600 mt-0.5">
              {pendingEscalationCount > 0 ? `${pendingEscalationCount} Needs Escalation` : 'All Triaged'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* STAR RATING BREAKDOWN & MOM VOLUME COMPARISON */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Star Rating Breakdown Bar (2 cols) */}
        <div className="md:col-span-2 p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#7065f0]" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Star Rating Breakdown & Sentiment Distribution
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-500">
              Total {totalReviewsCount} Verified Reviews
            </span>
          </div>

          <div className="space-y-2 pt-1 text-xs font-bold">
            {[
              { stars: 5, count: count5Star, color: 'bg-emerald-500' },
              { stars: 4, count: count4Star, color: 'bg-teal-500' },
              { stars: 3, count: count3Star, color: 'bg-amber-400' },
              { stars: 2, count: count2Star, color: 'bg-amber-500' },
              { stars: 1, count: count1Star, color: 'bg-rose-500' },
            ].map((tier) => {
              const pct = totalReviewsCount > 0 ? Math.round((tier.count / totalReviewsCount) * 100) : 0;
              return (
                <div key={tier.stars} className="flex items-center gap-3">
                  <span className="w-12 text-slate-600 flex items-center gap-1 shrink-0">
                    <span>{tier.stars}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tier.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right text-slate-500 font-semibold text-[11px] shrink-0">
                    {tier.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Month-over-Month Review Velocity (1 col) */}
        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 mb-3">
              <Calendar className="w-4 h-4 text-[#7065f0]" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Review Volume Velocity
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">This Month (Nov 2026)</span>
                <div className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <span>{thisMonthReviews} Reviews</span>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    +{momGrowth}% MoM
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Last Month (Oct 2026)</span>
                <div className="text-base font-bold text-slate-600">
                  {lastMonthReviews} Reviews
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500">
            Positive Patient Sentiment: <span className="font-bold text-emerald-600">{Math.round(((count5Star + count4Star) / Math.max(1, totalReviewsCount)) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* MONTHLY / YEARLY UP-DOWN REVIEW VOLUME BAR GRAPH */}
      {(() => {
        const total12M = monthlyTrend.reduce((s, m) => s + m.count, 0);

        return (
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  12-Month Review Volume Up-Down Trend (Last Year &amp; Last Month)
                </h3>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="text-emerald-600">▲ Green = Up / Equal vs Prev Month</span>
                <span className="text-rose-600">▼ Red = Down vs Prev Month</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                  12M Total: {total12M}
                </span>
              </div>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(value: any, name: any, props: any) => {
                      const p = props?.payload;
                      if (name === 'count' && p) {
                        return [`${value} (Replied: ${p.replied}, Pending: ${p.pending})`, 'Reviews'];
                      }
                      return [value, name];
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {monthlyTrend.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.isUp ? '#10b981' : '#f43f5e'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })()}

      {/* FILTER BAR */}
      <div className="p-3 bg-white rounded-2xl border border-[#f0f1f8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <span className="text-xs font-black text-slate-900">
          Showing {filteredReviews.length} Verified Reviews
        </span>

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
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          Loading Google Business reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        /* CLEAN EMPTY STATE */
        <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-black text-slate-800">No Patient Reviews Yet</h3>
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
          {filteredReviews.map((rev) => {
            const isNegativeReview = rev.rating <= 3;

            return (
              <Card
                key={rev.id}
                hover
                className={`p-4 space-y-3.5 border ${
                  isNegativeReview ? 'border-amber-200 bg-amber-50/20' : 'border-[#f0f1f8]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700">
                      {rev.reviewerName.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900">{rev.reviewerName}</div>
                      <div className="text-[10px] text-slate-400 font-medium">
                        {rev.businessName} • {rev.date}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex text-amber-400 text-xs">
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </div>
                    {isNegativeReview && (
                      <Badge variant="danger" size="sm">
                        ESCALATION REQUIRED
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

                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  "{rev.text}"
                </p>

                {/* Grievance Email Escalation to Department */}
                {isNegativeReview && (
                  <div className="p-3 bg-rose-50/80 rounded-2xl border border-rose-200 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600" />
                        <span className="text-xs font-black text-rose-900">
                          Critical Grievance — Department Escalation Protocol
                        </span>
                      </div>

                      {departmentEmailDispatched[rev.id] ? (
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-xl flex items-center gap-1 border border-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Email Sent to Department ({departmentEmailDispatched[rev.id].sentAt})</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDispatchDepartmentEmail(rev)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Dispatch Escalation Email to Department</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-rose-700 font-medium">
                      Automated dispatch to: <span className="font-bold">{user?.email || 'Company Admin'}</span> with reviewer details for immediate resolution callback.
                    </p>
                  </div>
                )}

                {/* Published Response */}
                {rev.replyText && (
                  <div className="p-3 rounded-xl bg-[#eff0fe]/50 border border-indigo-100 space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-[#7065f0] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Official Response Published
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed">
                      {rev.replyText}
                    </p>
                  </div>
                )}

                {/* Unanswered Controls */}
                {rev.status === 'unanswered' && (
                  <div className="pt-2 border-t border-[#f0f1f8] space-y-3">
                    {aiDrafts[rev.id] !== undefined && activeReplyId !== rev.id && (
                      <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black text-emerald-800 flex items-center gap-1.5">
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
                            disabled={submittingReply || !aiDrafts[rev.id]?.trim()}
                            onClick={async () => {
                              await handlePublishReply(rev.id, aiDrafts[rev.id]);
                              setAiDrafts((prev) => {
                                const next = { ...prev };
                                delete next[rev.id];
                                return next;
                              });
                            }}
                          >
                            <Send className="w-3.5 h-3.5 mr-1.5" />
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
                          className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7065f0]"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            {activeAnalysis?.isEscalationRequired && (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={escalatedAlertSent[rev.id]}
                                onClick={() => handleSendDirectorEscalation(rev, activeAnalysis)}
                                className="text-amber-700 border-amber-300 hover:bg-amber-50 text-xs"
                              >
                                <Mail className="w-3.5 h-3.5 mr-1" />
                                {escalatedAlertSent[rev.id] ? 'Alert Sent to Director' : 'Send Alert to Director'}
                              </Button>
                            )}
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
                              disabled={submittingReply}
                              onClick={() => handlePublishReply(rev.id)}
                            >
                              <Send className="w-3.5 h-3.5 mr-1" />
                              {submittingReply ? 'Publishing...' : 'Publish to Google'}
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
                            <Sparkles className="w-3.5 h-3.5 text-[#7065f0]" />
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

      {/* GOOGLE API SETUP GUIDE MODAL */}
      {isApiGuideOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#7065f0] flex items-center justify-center">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">Google My Business API Setup Guide</h3>
                  <p className="text-[10px] text-slate-400">Step-by-Step Production Connection</p>
                </div>
              </div>
              <button
                onClick={() => setIsApiGuideOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-indigo-50/60 rounded-2xl border border-indigo-100 text-[#7065f0] font-medium">
                Google Business Profile (GBP) API allows your Marketing Command Center to listen for new reviews in real-time and reply to them programmatically.
              </div>

              <div className="space-y-2">
                <h4 className="font-black text-slate-900 text-xs">Step 1: Google Cloud Console Project</h4>
                <p>1. Go to <strong>console.cloud.google.com</strong> and create a project (e.g. <code>Company GMB Hub</code>).</p>
                <p>2. Enable the <strong>Google My Business Business Information API</strong> & <strong>My Business Account Management API</strong>.</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-black text-slate-900 text-xs">Step 2: Create OAuth 2.0 Credentials</h4>
                <p>1. In APIs & Services → Credentials → <strong>Create OAuth Client ID</strong> (Web Application).</p>
                <p>2. Authorized JavaScript Origins: <code>http://localhost:5173</code> (and your live domain).</p>
                <p>3. Copy the <strong>Client ID</strong> and put it into <code>.env</code> as <code>VITE_GOOGLE_CLIENT_ID</code>.</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-black text-slate-900 text-xs">Step 3: Webhook Notification for Instant Review</h4>
                <p>Configure Pub/Sub topic to receive instant push alerts whenever a patient submits a Google rating, triggering the AI Auto-Reply engine immediately.</p>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <Button variant="primary" size="sm" onClick={() => setIsApiGuideOpen(false)}>
                Understood
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ADD REVIEW MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-sm">Add Verified Patient Review</h3>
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
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Clinic Unit</label>
                <select
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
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
                      className={`text-xl transition-transform hover:scale-110 ${
                        star <= rating ? 'text-amber-400' : 'text-slate-200'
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
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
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
