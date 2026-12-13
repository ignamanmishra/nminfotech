import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck,
  History,
  Layers,
  MessageSquare,
  Newspaper,
  Plus,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Drawer } from '@/components/ui/Drawer';
import { Input, Select } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import {
  CampaignPlatform,
  CampaignRequestRecord,
  ApprovalDecisionRecord,
  EscalationLogRecord,
  fetchCampaignRequests,
  createCampaignRequest,
  editCampaignRequest,
  decideCampaignRequest,
  bulkDecideCampaignRequests,
  fetchApprovalDecisions,
  fetchEscalationLogs,
  recordHoardingInstallation,
  recordNewspaperProof,
  recordWhatsAppDailyExecution,
} from '@/services/saas/directorApprovalService';

export type DirectorViewMode =
  | 'dashboard'
  | 'inbox'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'scheduled'
  | 'calendar'
  | 'outdoor'
  | 'newspaper'
  | 'whatsapp'
  | 'execution'
  | 'renewals'
  | 'escalations'
  | 'reports';

export const DirectorApprovalWorkspace: React.FC<{ mode: DirectorViewMode }> = ({ mode }) => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [requests, setRequests] = useState<CampaignRequestRecord[]>([]);
  const [escalations, setEscalations] = useState<EscalationLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters & selection
  const [platformFilter, setPlatformFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'day' | 'list'>('month');

  // Create Request Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newPlatform, setNewPlatform] = useState<CampaignPlatform>('facebook');
  const [newTitle, setNewTitle] = useState('');
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newContentType, setNewContentType] = useState('POST');
  const [newContentBody, setNewContentBody] = useState('');
  const [newHashtags, setNewHashtags] = useState('');
  const [newProposedDate, setNewProposedDate] = useState('');
  const [newProposedTime, setNewProposedTime] = useState('10:00');
  const [newBudget, setNewBudget] = useState('0');
  const [creating, setCreating] = useState(false);

  // Detail & Decision Drawer
  const [activeReq, setActiveReq] = useState<CampaignRequestRecord | null>(null);
  const [decisions, setDecisions] = useState<ApprovalDecisionRecord[]>([]);
  const [decisionReason, setDecisionReason] = useState('');
  const [decisionComments, setDecisionComments] = useState('');
  const [isEditingApproved, setIsEditingApproved] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [proofUrlInput, setProofUrlInput] = useState('');
  const [waSentInput, setWaSentInput] = useState('0');

  // Bulk confirmation modal
  const [bulkAction, setBulkAction] = useState<'APPROVE' | 'REJECT' | null>(null);
  const [bulkReason, setBulkReason] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [reqs, esc] = await Promise.all([
        fetchCampaignRequests(effectiveOrgId),
        fetchEscalationLogs(effectiveOrgId),
      ]);
      setRequests(reqs);
      setEscalations(esc);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load Director Approval records.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openDetail = async (req: CampaignRequestRecord) => {
    setActiveReq(req);
    setEditTitle(req.title);
    setEditBody(req.contentBody);
    setIsEditingApproved(false);
    setDecisionReason('');
    setDecisionComments('');
    setDecisions(await fetchApprovalDecisions(effectiveOrgId, req.id));
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  // Filtered dataset by view mode
  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (platformFilter !== 'ALL' && r.platform !== platformFilter) return false;
      if (mode === 'pending') return r.status === 'PENDING_APPROVAL';
      if (mode === 'approved') return r.status === 'APPROVED' || r.status === 'COMPLETED';
      if (mode === 'rejected') return r.status === 'REJECTED' || r.status === 'CHANGES_REQUESTED';
      if (mode === 'scheduled') return r.status === 'SCHEDULED';
      if (mode === 'outdoor') return r.platform === 'hoarding';
      if (mode === 'newspaper') return r.platform === 'newspaper';
      if (mode === 'whatsapp') return r.platform === 'whatsapp';
      if (mode === 'execution') return ['APPROVED', 'SCHEDULED', 'EXECUTION_PENDING', 'COMPLETED'].includes(r.status);
      if (mode === 'renewals') return r.platform === 'hoarding' && Boolean(r.bookingDeadline || r.proposedDate);
      return true;
    });
  }, [requests, mode, platformFilter]);

  // Dashboard KPI calculations from real DB records
  const kpis = useMemo(() => {
    const isOverdue = (r: CampaignRequestRecord) =>
      Boolean(r.proposedDate && r.proposedDate < todayIso && r.status === 'PENDING_APPROVAL');
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'PENDING_APPROVAL').length,
      approvedToday: requests.filter(
        (r) => (r.status === 'APPROVED' || r.status === 'SCHEDULED') && r.updatedAt.slice(0, 10) === todayIso
      ).length,
      rejected: requests.filter((r) => r.status === 'REJECTED').length,
      overdueApprovals: requests.filter(isOverdue).length,
      scheduledSocial: requests.filter(
        (r) => ['facebook', 'instagram', 'youtube'].includes(r.platform) && r.status === 'SCHEDULED'
      ).length,
      fbPending: requests.filter((r) => r.platform === 'facebook' && r.status === 'PENDING_APPROVAL').length,
      igPending: requests.filter((r) => r.platform === 'instagram' && r.status === 'PENDING_APPROVAL').length,
      ytPending: requests.filter((r) => r.platform === 'youtube' && r.status === 'PENDING_APPROVAL').length,
      activeHoardings: requests.filter((r) => r.platform === 'hoarding' && ['APPROVED', 'COMPLETED'].includes(r.status)).length,
      upcomingNewspaper: requests.filter((r) => r.platform === 'newspaper' && r.status !== 'COMPLETED').length,
      activeWhatsapp: requests.filter((r) => r.platform === 'whatsapp' && ['APPROVED', 'SCHEDULED'].includes(r.status)).length,
      pendingExecution: requests.filter((r) => r.status === 'EXECUTION_PENDING' || r.status === 'APPROVED').length,
      overdueExecution: requests.filter(
        (r) => Boolean(r.proposedDate && r.proposedDate < todayIso && r.status === 'APPROVED')
      ).length,
      upcomingRenewals: requests.filter(
        (r) => r.platform === 'hoarding' && Boolean(r.bookingDeadline && r.bookingDeadline >= todayIso)
      ).length,
    };
  }, [requests, todayIso]);

  const platformChartData = useMemo(() => {
    const platforms: CampaignPlatform[] = ['facebook', 'instagram', 'youtube', 'hoarding', 'newspaper', 'whatsapp'];
    return platforms.map((p) => ({
      name: p.toUpperCase(),
      total: requests.filter((r) => r.platform === p).length,
      pending: requests.filter((r) => r.platform === p && r.status === 'PENDING_APPROVAL').length,
    }));
  }, [requests]);

  const trendChartData = useMemo(() => {
    const map = new Map<string, { date: string; submitted: number; approved: number }>();
    for (const r of requests) {
      const d = r.createdAt.slice(0, 10);
      const cur = map.get(d) || { date: d, submitted: 0, approved: 0 };
      cur.submitted += 1;
      if (r.status === 'APPROVED' || r.status === 'SCHEDULED' || r.status === 'COMPLETED') {
        cur.approved += 1;
      }
      map.set(d, cur);
    }
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [requests]);

  const handleCreateSubmit = async (submitImmediately: boolean) => {
    if (!newTitle.trim() || !newCampaignName.trim()) return;
    setCreating(true);
    try {
      const dept =
        newPlatform === 'hoarding'
          ? 'hoarding'
          : newPlatform === 'newspaper'
            ? 'newspaper'
            : newPlatform === 'whatsapp'
              ? 'whatsapp'
              : 'social';
      const res = await createCampaignRequest(effectiveOrgId, {
        department: dept,
        platform: newPlatform,
        campaignName: newCampaignName.trim(),
        title: newTitle.trim(),
        contentBody: newContentBody.trim(),
        hashtags: newHashtags.trim(),
        contentType: newContentType,
        proposedDate: newProposedDate || null,
        proposedTime: newProposedTime,
        budgetInr: Number(newBudget || 0),
        creatorUserId: user?.id,
        creatorName: user?.fullName || 'Team Member',
        submitImmediately,
      });
      if (!res.success) {
        setError(res.error || 'Could not create request.');
        return;
      }
      setIsCreateOpen(false);
      setNewTitle('');
      setNewCampaignName('');
      setNewContentBody('');
      setNewHashtags('');
      setToast(submitImmediately ? 'Submitted to Director Approval Inbox.' : 'Saved as draft.');
      await loadData();
    } finally {
      setCreating(false);
    }
  };

  const handleDecision = async (action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES') => {
    if (!activeReq) return;
    const res = await decideCampaignRequest({
      organizationId: effectiveOrgId,
      request: activeReq,
      action,
      actorUserId: user?.id,
      actorName: user?.fullName || 'Director',
      actorRole: user?.role || 'viewer',
      reason: decisionReason,
      comments: decisionComments,
      allowSelfApproval: Boolean(user?.isSuperAdmin),
    });
    if (!res.success) {
      setToast(res.error || 'Action failed.');
      return;
    }
    setToast(`Request ${action.toLowerCase()}d.`);
    setActiveReq(null);
    await loadData();
  };

  const handleBulkConfirm = async () => {
    if (!bulkAction) return;
    const selected = requests.filter((r) => selectedIds.includes(r.id));
    const res = await bulkDecideCampaignRequests({
      organizationId: effectiveOrgId,
      requests: selected,
      action: bulkAction,
      actorUserId: user?.id,
      actorName: user?.fullName || 'Director',
      actorRole: user?.role || 'viewer',
      reason: bulkReason,
    });
    setToast(`Bulk ${bulkAction}: ${res.processed} processed, ${res.skipped} skipped.`);
    setBulkAction(null);
    setBulkReason('');
    setSelectedIds([]);
    await loadData();
  };

  const columns: ColumnDef<CampaignRequestRecord>[] = [
    {
      key: 'select',
      header: '',
      render: (r) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(r.id)}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) =>
            setSelectedIds((prev) =>
              e.target.checked ? [...prev, r.id] : prev.filter((id) => id !== r.id)
            )
          }
          aria-label={`Select ${r.title}`}
        />
      ),
    },
    {
      key: 'platform',
      header: 'Platform / Dept',
      render: (r) => (
        <div>
          <Badge variant="primary" className="uppercase">{r.platform}</Badge>
          <div className="text-[12px] text-[#5B647A] mt-0.5">{r.contentType}</div>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Campaign & Title',
      render: (r) => (
        <div>
          <div className="font-bold text-[#0F172A]">{r.title}</div>
          <div className="text-[12px] text-[#5B647A]">{r.campaignName} • v{r.currentVersion}</div>
        </div>
      ),
    },
    { key: 'creator', header: 'Creator', render: (r) => r.creatorName },
    {
      key: 'date',
      header: 'Proposed Date',
      render: (r) => (r.proposedDate ? `${r.proposedDate} ${r.proposedTime}` : 'Unscheduled'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge
          variant={
            r.status === 'APPROVED' || r.status === 'SCHEDULED' || r.status === 'COMPLETED'
              ? 'success'
              : r.status === 'REJECTED'
                ? 'danger'
                : 'warning'
          }
        >
          {r.status}
        </Badge>
      ),
    },
  ];

  const MODE_TITLES: Record<DirectorViewMode, string> = {
    dashboard: 'Director Approval Dashboard',
    inbox: 'Central Approval Inbox',
    pending: 'Pending Approvals',
    approved: 'Approved Campaigns',
    rejected: 'Rejected & Changes Requested',
    scheduled: 'Scheduled Campaigns',
    calendar: 'Unified Publishing & Campaign Calendar',
    outdoor: 'Outdoor & Hoarding Advertising',
    newspaper: 'Newspaper Advertising',
    whatsapp: 'WhatsApp Broadcast Campaigns',
    execution: 'Execution Tracking',
    renewals: 'Hoarding Renewal Management',
    escalations: 'Reminder & Escalation Center',
    reports: 'Approval Reports & Analytics',
  };

  return (
    <PageContainer
      title={MODE_TITLES[mode]}
      subtitle="Centralized Director governance across Social Media, Hoardings, Newspaper Ads, and WhatsApp Broadcasts."
      breadcrumbs={[
        { label: 'Director Approval & Campaigns', href: '/director-approvals/dashboard' },
        { label: MODE_TITLES[mode] },
      ]}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <>
              <Button size="sm" variant="teal" onClick={() => setBulkAction('APPROVE')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> Bulk Approve ({selectedIds.length})
              </Button>
              <Button size="sm" variant="danger" onClick={() => setBulkAction('REJECT')}>
                <XCircle className="w-3.5 h-3.5" /> Bulk Reject ({selectedIds.length})
              </Button>
            </>
          )}
          <Button size="sm" onClick={() => setIsCreateOpen(true)}>
            <Plus className="w-4 h-4" /> New Campaign Request
          </Button>
        </div>
      }
    >
      {toast && (
        <div className="p-3.5 rounded-2xl bg-[#EEF0FF] border border-[#5B5BF6]/30 text-[#0F172A] text-[13px] font-semibold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="font-bold cursor-pointer">✕</button>
        </div>
      )}

      {mode === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard title="Total Requests" value={kpis.total} accent="violet" icon={<FileCheck className="w-4 h-4" />} loading={loading} />
            <KpiCard title="Pending Approvals" value={kpis.pending} accent="orange" icon={<Clock className="w-4 h-4" />} loading={loading} />
            <KpiCard title="Approved Today" value={kpis.approvedToday} accent="green" icon={<CheckCircle2 className="w-4 h-4" />} loading={loading} />
            <KpiCard title="Rejected Requests" value={kpis.rejected} accent="pink" icon={<XCircle className="w-4 h-4" />} loading={loading} />
            <KpiCard title="Overdue Approvals" value={kpis.overdueApprovals} accent="blue" icon={<AlertTriangle className="w-4 h-4" />} loading={loading} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <KpiCard title="FB Pending" value={kpis.fbPending} />
            <KpiCard title="IG Pending" value={kpis.igPending} />
            <KpiCard title="YT Pending" value={kpis.ytPending} />
            <KpiCard title="Active Hoardings" value={kpis.activeHoardings} />
            <KpiCard title="Upcoming Newspaper" value={kpis.upcomingNewspaper} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <KpiCard title="Scheduled Social" value={kpis.scheduledSocial} />
            <KpiCard title="Active WhatsApp" value={kpis.activeWhatsapp} />
            <KpiCard title="Pending Execution" value={kpis.pendingExecution} />
            <KpiCard title="Overdue Execution" value={kpis.overdueExecution} />
            <KpiCard title="Upcoming Renewals" value={kpis.upcomingRenewals} />
          </div>
        </div>
      )}

      {(mode === 'dashboard' || mode === 'reports') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="space-y-3">
            <h3 className="text-[15px] font-bold text-[#0F172A]">Approval Trend</h3>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B647A' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5B647A' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="submitted" stroke="#5B5BF6" fill="#5B5BF6" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="approved" stroke="#13B981" fill="#13B981" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-[15px] font-bold text-[#0F172A]">Platform &amp; Department Distribution</h3>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={platformChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5B647A' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5B647A' }} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#5B5BF6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {mode === 'escalations' ? (
        <Card className="space-y-3">
          <h3 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" /> Active Escalation Alerts ({escalations.length})
          </h3>
          {escalations.length === 0 ? (
            <p className="text-[13px] text-[#5B647A]">No overdue escalations recorded.</p>
          ) : (
            <div className="space-y-2">
              {escalations.map((esc) => (
                <div key={esc.id} className="p-3.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] flex items-center justify-between gap-2 text-[13px]">
                  <div>
                    <div className="font-bold text-[#0F172A]">{esc.reason}</div>
                    <div className="text-[12px] text-[#5B647A]">Category: {esc.category} • To: {esc.escalatedTo.join(', ')}</div>
                  </div>
                  <Badge variant={esc.resolvedAt ? 'success' : 'danger'}>
                    {esc.resolvedAt ? 'Resolved' : 'Active'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : mode === 'calendar' ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 font-bold text-[#0F172A]">
              <CalendarIcon className="w-4 h-4 text-[#5B5BF6]" /> Unified Calendar
            </div>
            <div className="flex gap-1.5">
              {(['month', 'week', 'day', 'list'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setCalendarView(v)}
                  className={`px-3 py-1 rounded-lg text-[12px] font-bold uppercase cursor-pointer ${
                    calendarView === v ? 'bg-[#5B5BF6] text-white' : 'bg-[#F6F7FB] text-[#5B647A]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {filteredRequests.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => openDetail(r)}
                className="p-4 rounded-2xl border border-[#E6E8F0] hover:border-[#5B5BF6] bg-[#F6F7FB] text-left space-y-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="primary" className="uppercase">{r.platform}</Badge>
                  <Badge variant="warning">{r.status}</Badge>
                </div>
                <div className="font-bold text-[14px] text-[#0F172A]">{r.title}</div>
                <div className="text-[12px] text-[#5B647A]">{r.proposedDate || 'Date TBD'} {r.proposedTime}</div>
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'facebook', 'instagram', 'youtube', 'hoarding', 'newspaper', 'whatsapp'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformFilter(p)}
                className={`px-3 py-1.5 rounded-xl text-[12px] font-bold uppercase cursor-pointer ${
                  platformFilter === p ? 'bg-[#5B5BF6] text-white' : 'bg-white border border-[#E6E8F0] text-[#5B647A]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <DataTable
            columns={columns}
            data={filteredRequests}
            rowKey={(r) => r.id}
            loading={loading}
            error={error}
            onRetry={loadData}
            onRowClick={openDetail}
            emptyTitle="No Campaign Approval Requests"
            emptyDescription="Create a Social, Hoarding, Newspaper, or WhatsApp campaign request to submit for Director approval."
            emptyAction={
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="w-4 h-4" /> New Campaign Request
              </Button>
            }
          />
        </div>
      )}

      {/* Create Request Modal */}
      <Modal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Campaign Approval Request">
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Select label="Platform / Channel" value={newPlatform} onChange={(e) => setNewPlatform(e.target.value as CampaignPlatform)}>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="hoarding">Hoarding / Outdoor</option>
              <option value="newspaper">Newspaper Ad</option>
              <option value="whatsapp">WhatsApp Broadcast</option>
            </Select>
            <Input label="Content Type" value={newContentType} onChange={(e) => setNewContentType(e.target.value)} placeholder="POST / REEL / SHORT / HOARDING" />
          </div>
          <Input label="Campaign Name" required value={newCampaignName} onChange={(e) => setNewCampaignName(e.target.value)} placeholder="Q4 Brand Awareness" />
          <Input label="Title / Headline" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Post or Ad Headline" />
          <textarea
            rows={3}
            value={newContentBody}
            onChange={(e) => setNewContentBody(e.target.value)}
            placeholder="Caption, ad copy, location details, or broadcast message..."
            className="w-full p-3 rounded-xl border border-[#E6E8F0] text-[13px]"
          />
          <div className="grid grid-cols-3 gap-2">
            <Input label="Proposed Date" type="date" value={newProposedDate} onChange={(e) => setNewProposedDate(e.target.value)} />
            <Input label="Time" type="time" value={newProposedTime} onChange={(e) => setNewProposedTime(e.target.value)} />
            <Input label="Budget (INR)" type="number" value={newBudget} onChange={(e) => setNewBudget(e.target.value)} />
          </div>
          <Input label="Hashtags / Notes" value={newHashtags} onChange={(e) => setNewHashtags(e.target.value)} placeholder="#brand #launch" />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => handleCreateSubmit(false)} isLoading={creating}>Save Draft</Button>
            <Button onClick={() => handleCreateSubmit(true)} isLoading={creating}>
              <Send className="w-3.5 h-3.5" /> Submit for Approval
            </Button>
          </div>
        </div>
      </Modal>

      {/* Bulk Confirmation Modal */}
      <Modal open={Boolean(bulkAction)} onClose={() => setBulkAction(null)} title={`Confirm Bulk ${bulkAction}`}>
        <div className="space-y-4">
          <p className="text-[13px] text-[#5B647A]">
            Only eligible <strong>PENDING_APPROVAL</strong> requests among your {selectedIds.length} selected items will be processed.
          </p>
          <Input
            label="Reason / Comment"
            value={bulkReason}
            onChange={(e) => setBulkReason(e.target.value)}
            placeholder={bulkAction === 'REJECT' ? 'Required rejection reason' : 'Optional approval comment'}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBulkAction(null)}>Cancel</Button>
            <Button variant={bulkAction === 'REJECT' ? 'danger' : 'primary'} onClick={handleBulkConfirm}>
              Confirm Bulk {bulkAction}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Detail & Review Drawer */}
      <Drawer
        isOpen={Boolean(activeReq)}
        onClose={() => setActiveReq(null)}
        title={activeReq?.title || 'Campaign Review'}
        subtitle={`${activeReq?.platform?.toUpperCase() || ''} • Version ${activeReq?.currentVersion || 1} • ${activeReq?.status || ''}`}
      >
        {activeReq && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="primary">{activeReq.campaignName}</Badge>
                <span className="text-[12px] text-[#5B647A]">Creator: {activeReq.creatorName}</span>
              </div>
              <p className="text-[14px] text-[#0F172A] whitespace-pre-line">{activeReq.contentBody || 'No body text'}</p>
              {activeReq.hashtags && <div className="text-[12px] text-[#5B5BF6] font-semibold">{activeReq.hashtags}</div>}
            </div>

            {/* Edit & Resubmit (automatically invalidates old approval if edited after approval) */}
            {isEditingApproved ? (
              <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-3">
                <Input label="Edit Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                <textarea
                  rows={3}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E6E8F0] text-[13px]"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={async () => {
                      await editCampaignRequest(effectiveOrgId, activeReq, { title: editTitle, contentBody: editBody }, user?.id, user?.fullName);
                      setToast('Edited & resubmitted — fresh Director approval required.');
                      setActiveReq(null);
                      await loadData();
                    }}
                  >
                    Save &amp; Resubmit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setIsEditingApproved(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setIsEditingApproved(true)}>
                <Edit3 className="w-3.5 h-3.5" /> Edit / Resubmit Version
              </Button>
            )}

            {/* Director Actions */}
            {activeReq.status === 'PENDING_APPROVAL' && (
              <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-3">
                <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#5B5BF6]" /> Director Decision
                </div>
                <Input
                  label="Decision Reason (Required for Reject / Changes)"
                  value={decisionReason}
                  onChange={(e) => setDecisionReason(e.target.value)}
                  placeholder="Enter reason or feedback..."
                />
                <Input
                  label="Additional Comments"
                  value={decisionComments}
                  onChange={(e) => setDecisionComments(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="teal" onClick={() => handleDecision('APPROVE')}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => handleDecision('REQUEST_CHANGES')}>Request Changes</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDecision('REJECT')}>Reject</Button>
                </div>
              </div>
            )}

            {/* Execution & Proof Tracking for Hoardings / Newspaper / WhatsApp */}
            {activeReq.platform === 'hoarding' && (activeReq.status === 'APPROVED' || activeReq.status === 'SCHEDULED') && (
              <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-2">
                <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5"><Layers className="w-4 h-4 text-[#5B5BF6]" /> Hoarding Installation Update</div>
                <Button
                  size="sm"
                  onClick={async () => {
                    await recordHoardingInstallation({
                      organizationId: effectiveOrgId,
                      requestId: activeReq.id,
                      installationStatus: 'INSTALLED',
                      actualDate: todayIso,
                      actorUserId: user?.id,
                    });
                    setToast('Hoarding installation verified — pending escalation stopped.');
                    setActiveReq(null);
                    await loadData();
                  }}
                >
                  Mark Installed &amp; Stop Escalation
                </Button>
              </div>
            )}

            {activeReq.platform === 'newspaper' && (activeReq.status === 'APPROVED' || activeReq.status === 'SCHEDULED') && (
              <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-2">
                <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5"><Newspaper className="w-4 h-4 text-[#5B5BF6]" /> Upload Newspaper Proof</div>
                <Input label="Proof Clipping URL" value={proofUrlInput} onChange={(e) => setProofUrlInput(e.target.value)} placeholder="https://..." />
                <Button
                  size="sm"
                  disabled={!proofUrlInput.trim()}
                  onClick={async () => {
                    await recordNewspaperProof({
                      organizationId: effectiveOrgId,
                      requestId: activeReq.id,
                      actualPublicationDate: todayIso,
                      clippingUrl: proofUrlInput.trim(),
                      actorUserId: user?.id,
                    });
                    setToast('Newspaper proof saved & marked Completed.');
                    setActiveReq(null);
                    await loadData();
                  }}
                >
                  Save Proof &amp; Complete
                </Button>
              </div>
            )}

            {activeReq.platform === 'whatsapp' && (activeReq.status === 'APPROVED' || activeReq.status === 'SCHEDULED') && (
              <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-2">
                <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-[#13B981]" /> Daily Broadcast Execution Log</div>
                <Input label="Sent Count Today" type="number" value={waSentInput} onChange={(e) => setWaSentInput(e.target.value)} />
                <Button
                  size="sm"
                  onClick={async () => {
                    await recordWhatsAppDailyExecution({
                      organizationId: effectiveOrgId,
                      requestId: activeReq.id,
                      executionDate: todayIso,
                      plannedRecipients: Number(waSentInput || 0),
                      actualRecipients: Number(waSentInput || 0),
                      sentCount: Number(waSentInput || 0),
                      deliveredCount: Number(waSentInput || 0),
                      readCount: 0,
                      failedCount: 0,
                      status: 'COMPLETED',
                      actorUserId: user?.id,
                    });
                    setToast('WhatsApp daily execution log recorded.');
                  }}
                >
                  Log Daily Execution
                </Button>
              </div>
            )}

            {/* Immutable Audit History */}
            <div className="space-y-2">
              <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#5B5BF6]" /> Append-Only Approval History
              </div>
              {decisions.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] text-[12px]">
                  <div className="flex justify-between font-bold text-[#0F172A]">
                    <span>{d.action} (v{d.versionNumber})</span>
                    <span>{new Date(d.createdAt).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-[#5B647A] mt-0.5">By {d.actorName}{d.reason ? ` — ${d.reason}` : ''}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Drawer>
    </PageContainer>
  );
};
