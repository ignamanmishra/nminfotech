import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck,
  History,
  Paperclip,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Drawer } from '@/components/ui/Drawer';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import {
  CampaignRequestRecord,
  ApprovalDecisionRecord,
  fetchCampaignRequests,
  fetchApprovalDecisions,
  decideCampaignRequest,
  bulkDecideCampaignRequests,
} from '@/services/saas/directorApprovalService';

export const DirectorApprovalPanel: React.FC = () => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const canApprove = ['director', 'business_manager'].includes(user?.role || '');

  const [requests, setRequests] = useState<CampaignRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [creatorFilter, setCreatorFilter] = useState<string>('ALL');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'submitted' | 'proposed' | 'status'>('submitted');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // Selection & Bulk
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'APPROVE' | 'REJECT' | null>(null);
  const [bulkReason, setBulkReason] = useState('');
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  // Detail Drawer
  const [activeReq, setActiveReq] = useState<CampaignRequestRecord | null>(null);
  const [decisions, setDecisions] = useState<ApprovalDecisionRecord[]>([]);
  const [reasonInput, setReasonInput] = useState('');
  const [commentsInput, setCommentsInput] = useState('');
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [deciding, setDeciding] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRequests(await fetchCampaignRequests(effectiveOrgId));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load approval inbox.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const kpis = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'PENDING_APPROVAL');
    return {
      totalPending: pending.length,
      pendingSocial: pending.filter((r) => ['facebook', 'instagram', 'youtube'].includes(r.platform)).length,
      pendingHoarding: pending.filter((r) => r.platform === 'hoarding').length,
      pendingNewspaper: pending.filter((r) => r.platform === 'newspaper').length,
      pendingWhatsapp: pending.filter((r) => r.platform === 'whatsapp').length,
      approved: requests.filter((r) => r.status === 'APPROVED' || r.status === 'SCHEDULED' || r.status === 'COMPLETED').length,
      rejected: requests.filter((r) => r.status === 'REJECTED').length,
      changesRequested: requests.filter((r) => r.status === 'CHANGES_REQUESTED').length,
      overdue: pending.filter((r) => Boolean(r.proposedDate && r.proposedDate < todayIso)).length,
    };
  }, [requests, todayIso]);

  const creators = useMemo(() => {
    return Array.from(new Set(requests.map((r) => r.creatorName).filter(Boolean)));
  }, [requests]);

  const filtered = useMemo(() => {
    const list = requests.filter((r) => {
      if (categoryFilter !== 'ALL' && r.platform !== categoryFilter) return false;
      if (statusFilter === 'OVERDUE') {
        if (!(r.status === 'PENDING_APPROVAL' && r.proposedDate && r.proposedDate < todayIso)) return false;
      } else if (statusFilter !== 'ALL' && r.status !== statusFilter) {
        return false;
      }
      if (creatorFilter !== 'ALL' && r.creatorName !== creatorFilter) return false;
      if (dateStart && r.createdAt.slice(0, 10) < dateStart) return false;
      if (dateEnd && r.createdAt.slice(0, 10) > dateEnd) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.campaignName.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.creatorName.toLowerCase().includes(q)
        );
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'proposed') return (a.proposedDate || '9999').localeCompare(b.proposedDate || '9999');
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      return b.createdAt.localeCompare(a.createdAt);
    });
    return list;
  }, [requests, categoryFilter, statusFilter, creatorFilter, dateStart, dateEnd, searchQuery, sortBy, todayIso]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openDetail = async (req: CampaignRequestRecord) => {
    setActiveReq(req);
    setReasonInput('');
    setCommentsInput('');
    setConfirmApprove(false);
    setDecisions(await fetchApprovalDecisions(effectiveOrgId, req.id));
  };

  const dispatchNotification = async (req: CampaignRequestRecord, eventType: string) => {
    try {
      await supabase.functions.invoke('approval-reminder-engine', {
        body: {
          organizationId: effectiveOrgId,
          category: req.platform === 'hoarding' ? 'hoardings' : req.platform,
          requestId: req.id,
          eventType,
        },
      });
    } catch {
      // non-blocking notification dispatch
    }
  };

  const handleDecision = async (action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES') => {
    if (!activeReq) return;
    if (action === 'APPROVE' && !confirmApprove) {
      setConfirmApprove(true);
      return;
    }
    setDeciding(true);
    try {
      const res = await decideCampaignRequest({
        organizationId: effectiveOrgId,
        request: activeReq,
        action,
        actorUserId: user?.id,
        actorName: user?.fullName || 'Director',
        actorRole: user?.role || 'viewer',
        reason: reasonInput,
        comments: commentsInput,
      });
      if (!res.success) {
        setToast(res.error || 'Decision failed.');
        return;
      }
      await dispatchNotification(activeReq, `DIRECTOR_${action}`);
      setToast(`Request ${activeReq.title} marked ${action}.`);
      setActiveReq(null);
      await loadRequests();
    } finally {
      setDeciding(false);
    }
  };

  const handleBulkConfirm = async () => {
    if (!bulkAction) return;
    if (bulkAction === 'REJECT' && !bulkReason.trim()) {
      setToast('Rejection reason is required for bulk reject.');
      return;
    }
    setBulkSubmitting(true);
    try {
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
      await loadRequests();
    } finally {
      setBulkSubmitting(false);
    }
  };

  const pendingDuration = (createdAt: string) => {
    const hrs = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 3600000));
    return hrs >= 24 ? `${Math.floor(hrs / 24)}d ${hrs % 24}h` : `${hrs}h`;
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
          aria-label={`Select ${r.campaignName}`}
        />
      ),
    },
    {
      key: 'id',
      header: 'Request',
      render: (r) => (
        <div>
          <div className="font-bold text-[#0F172A]">{r.campaignName}</div>
          <div className="text-[12px] font-mono text-[#5B647A]">{r.id.slice(0, 8)} • v{r.currentVersion}</div>
        </div>
      ),
    },
    {
      key: 'platform',
      header: 'Category / Platform',
      render: (r) => (
        <div className="space-y-0.5">
          <Badge variant="primary" className="uppercase">{r.platform}</Badge>
          <div className="text-[12px] text-[#5B647A] capitalize">{r.department}</div>
        </div>
      ),
    },
    { key: 'creator', header: 'Submitted By', render: (r) => r.creatorName },
    {
      key: 'dates',
      header: 'Submitted / Proposed',
      render: (r) => (
        <div className="text-[12px]">
          <div>In: {r.createdAt.slice(0, 10)}</div>
          <div className="text-[#5B647A]">Exec: {r.proposedDate || 'TBD'}</div>
        </div>
      ),
    },
    {
      key: 'duration',
      header: 'Pending',
      render: (r) => (
        <span className="text-[12px] font-semibold text-[#5B647A]">
          {r.status === 'PENDING_APPROVAL' ? pendingDuration(r.createdAt) : '—'}
        </span>
      ),
    },
    {
      key: 'attachments',
      header: 'Media',
      render: (r) =>
        r.mediaUrls.length > 0 || r.thumbnailUrl ? (
          <Badge variant="info"><Paperclip className="w-3 h-3" /> {Math.max(1, r.mediaUrls.length)}</Badge>
        ) : (
          '—'
        ),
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

  return (
    <PageContainer
      title="Director Approval Dashboard & Inbox"
      subtitle="Centralized decision queue across Social Media, Hoardings, Newspaper Ads, and WhatsApp Broadcasts."
      breadcrumbs={[
        { label: 'Director Approval & Campaigns', href: '/director-approvals/dashboard' },
        { label: 'Director Approval Panel' },
      ]}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {canApprove && selectedIds.length > 0 && (
            <>
              <Button size="sm" variant="teal" onClick={() => setBulkAction('APPROVE')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> Bulk Approve ({selectedIds.length})
              </Button>
              <Button size="sm" variant="danger" onClick={() => setBulkAction('REJECT')}>
                <XCircle className="w-3.5 h-3.5" /> Bulk Reject ({selectedIds.length})
              </Button>
            </>
          )}
          <Button size="sm" variant="outline" onClick={loadRequests} isLoading={loading}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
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

      {/* 9 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard title="Total Pending" value={kpis.totalPending} accent="violet" icon={<Clock className="w-4 h-4" />} loading={loading} />
        <KpiCard title="Pending Social" value={kpis.pendingSocial} accent="blue" icon={<FileCheck className="w-4 h-4" />} loading={loading} />
        <KpiCard title="Pending Hoarding" value={kpis.pendingHoarding} accent="orange" icon={<FileCheck className="w-4 h-4" />} loading={loading} />
        <KpiCard title="Pending Newspaper" value={kpis.pendingNewspaper} accent="pink" icon={<FileCheck className="w-4 h-4" />} loading={loading} />
        <KpiCard title="Pending WhatsApp" value={kpis.pendingWhatsapp} accent="green" icon={<FileCheck className="w-4 h-4" />} loading={loading} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard title="Approved" value={kpis.approved} />
        <KpiCard title="Rejected" value={kpis.rejected} />
        <KpiCard title="Changes Requested" value={kpis.changesRequested} />
        <KpiCard title="Overdue Approvals" value={kpis.overdue} />
      </div>

      {/* Filters Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'facebook', 'instagram', 'youtube', 'hoarding', 'newspaper', 'whatsapp'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => { setCategoryFilter(cat); setPage(1); }}
              className={`px-3 py-1.5 rounded-xl text-[12px] font-bold uppercase cursor-pointer ${
                categoryFilter === cat ? 'bg-[#5B5BF6] text-white' : 'bg-[#F6F7FB] text-[#5B647A]'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5B647A] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              placeholder="Search ID, campaign, creator..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#E6E8F0] text-[13px]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-[13px]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_APPROVAL">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CHANGES_REQUESTED">Changes Requested</option>
            <option value="OVERDUE">Overdue</option>
          </select>
          <select
            value={creatorFilter}
            onChange={(e) => { setCreatorFilter(e.target.value); setPage(1); }}
            className="min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-[13px]"
          >
            <option value="ALL">All Creators</option>
            {creators.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="date"
            value={dateStart}
            onChange={(e) => setDateStart(e.target.value)}
            aria-label="Filter start date"
            className="min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] text-[13px]"
          />
          <input
            type="date"
            value={dateEnd}
            onChange={(e) => setDateEnd(e.target.value)}
            aria-label="Filter end date"
            className="min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] text-[13px]"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'submitted' | 'proposed' | 'status')}
            className="min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-[13px]"
          >
            <option value="submitted">Sort: Submission Date</option>
            <option value="proposed">Sort: Proposed Date</option>
            <option value="status">Sort: Status</option>
          </select>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={paginated}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        onRetry={loadRequests}
        onRowClick={openDetail}
        emptyTitle="No Matching Approval Requests"
        emptyDescription="Submitted campaigns from Social Media, Hoardings, Newspaper Ads, and WhatsApp will appear here."
      />

      <Pagination page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} />

      {/* Bulk Confirmation Modal */}
      <Modal
        open={Boolean(bulkAction)}
        onClose={() => setBulkAction(null)}
        title={`Confirm Bulk ${bulkAction}`}
      >
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] text-[13px] space-y-1 max-h-40 overflow-y-auto">
            {requests
              .filter((r) => selectedIds.includes(r.id))
              .map((r) => (
                <div key={r.id} className="flex justify-between">
                  <span className="font-semibold">{r.campaignName} ({r.platform})</span>
                  <span className="text-[#5B647A]">{r.status}</span>
                </div>
              ))}
          </div>
          <Input
            label={bulkAction === 'REJECT' ? 'Rejection Reason (Required)' : 'Approval Comment (Optional)'}
            value={bulkReason}
            onChange={(e) => setBulkReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBulkAction(null)}>Cancel</Button>
            <Button
              variant={bulkAction === 'REJECT' ? 'danger' : 'primary'}
              onClick={handleBulkConfirm}
              isLoading={bulkSubmitting}
            >
              Confirm Bulk {bulkAction}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Detail & Decision Drawer */}
      <Drawer
        isOpen={Boolean(activeReq)}
        onClose={() => setActiveReq(null)}
        title={activeReq?.title || 'Approval Detail'}
        subtitle={`${activeReq?.campaignName || ''} • Version ${activeReq?.currentVersion || 1} • ${activeReq?.status || ''}`}
      >
        {activeReq && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#5B647A]">Platform / Department:</span>
                <strong className="uppercase">{activeReq.platform} / {activeReq.department}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B647A]">Submitted By:</span>
                <strong>{activeReq.creatorName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B647A]">Proposed Schedule:</span>
                <strong>{activeReq.proposedDate || 'TBD'} {activeReq.proposedTime}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B647A]">Budget:</span>
                <strong>₹{activeReq.budgetInr.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-2">
              <div className="text-[12px] font-bold uppercase text-[#5B647A]">Creative Preview (Exact v{activeReq.currentVersion})</div>
              {activeReq.thumbnailUrl && (
                <img src={activeReq.thumbnailUrl} alt="" className="w-full max-h-48 object-cover rounded-xl border border-[#E6E8F0]" />
              )}
              <p className="text-[14px] text-[#0F172A] whitespace-pre-line">{activeReq.contentBody || 'No content body'}</p>
              {activeReq.hashtags && <div className="text-[12px] font-semibold text-[#5B5BF6]">{activeReq.hashtags}</div>}
            </div>

            {activeReq.status === 'PENDING_APPROVAL' && (
              <div className="p-4 rounded-xl border border-[#E6E8F0] space-y-3">
                <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#5B5BF6]" /> Director Decision
                </div>
                {!canApprove ? (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[12px] font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Only authorized Director/Approver roles can make approval decisions.
                  </div>
                ) : (
                  <>
                    <Input
                      label="Reason (Required for Reject / Request Changes)"
                      value={reasonInput}
                      onChange={(e) => setReasonInput(e.target.value)}
                    />
                    <Input
                      label="Comments"
                      value={commentsInput}
                      onChange={(e) => setCommentsInput(e.target.value)}
                    />
                    {confirmApprove && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12px] font-semibold">
                        Click Approve again to confirm approving Version {activeReq.currentVersion}.
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="teal" isLoading={deciding} onClick={() => handleDecision('APPROVE')}>
                        {confirmApprove ? 'Confirm Approve' : 'Approve'}
                      </Button>
                      <Button size="sm" variant="outline" isLoading={deciding} onClick={() => handleDecision('REQUEST_CHANGES')}>
                        Request Changes
                      </Button>
                      <Button size="sm" variant="danger" isLoading={deciding} onClick={() => handleDecision('REJECT')}>
                        Reject
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#5B5BF6]" /> Approval History
              </div>
              {decisions.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] text-[12px]">
                  <div className="flex justify-between font-bold">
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
