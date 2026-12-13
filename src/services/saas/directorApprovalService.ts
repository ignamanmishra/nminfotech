import { supabase } from '@/services/supabase/client';

export type CampaignPlatform =
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'hoarding'
  | 'newspaper'
  | 'whatsapp';

export type CampaignRequestStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'CHANGES_REQUESTED'
  | 'SCHEDULED'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'EXECUTION_PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface CampaignRequestRecord {
  id: string;
  organizationId: string;
  department: string;
  platform: CampaignPlatform;
  accountId: string;
  campaignName: string;
  title: string;
  contentBody: string;
  hashtags: string;
  mediaUrls: string[];
  thumbnailUrl: string;
  contentType: string;
  proposedDate: string | null;
  proposedTime: string;
  bookingDeadline: string | null;
  budgetInr: number;
  actualCostInr: number;
  creatorUserId: string | null;
  creatorName: string;
  status: CampaignRequestStatus;
  currentVersion: number;
  approvalInvalidatedAt: string | null;
  providerPostId: string | null;
  providerPostUrl: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalDecisionRecord {
  id: string;
  requestId: string;
  versionNumber: number;
  action: string;
  actorName: string;
  reason: string;
  comments: string;
  createdAt: string;
}

export interface NotificationSettingRecord {
  id?: string;
  organizationId: string;
  category: 'facebook' | 'instagram' | 'youtube' | 'hoardings' | 'newspaper' | 'whatsapp';
  toEmails: string[];
  ccEmails: string[];
  escalationEmails: string[];
  departmentOwnerEmail: string;
  reminderDaysBefore: number;
  escalationDelayHours: number;
  repeatIntervalHours: number;
  maxReminders: number;
  enabledEvents: Record<string, boolean>;
}

export interface EscalationLogRecord {
  id: string;
  organizationId: string;
  requestId: string | null;
  category: string;
  escalatedTo: string[];
  reason: string;
  resolvedAt: string | null;
  createdAt: string;
}

export interface WhatsAppExecutionLogRecord {
  id: string;
  requestId: string;
  executionDate: string;
  plannedRecipients: number;
  actualRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  status: string;
  evidenceUrl: string;
}

function isUuid(val?: string | null): boolean {
  return Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));
}

function mapRequest(r: Record<string, unknown>): CampaignRequestRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    department: String(r.department || 'social'),
    platform: String(r.platform || 'facebook') as CampaignPlatform,
    accountId: String(r.account_id || ''),
    campaignName: String(r.campaign_name || ''),
    title: String(r.title || ''),
    contentBody: String(r.content_body || ''),
    hashtags: String(r.hashtags || ''),
    mediaUrls: Array.isArray(r.media_urls) ? (r.media_urls as string[]) : [],
    thumbnailUrl: String(r.thumbnail_url || ''),
    contentType: String(r.content_type || 'POST'),
    proposedDate: r.proposed_date ? String(r.proposed_date) : null,
    proposedTime: String(r.proposed_time || ''),
    bookingDeadline: r.booking_deadline ? String(r.booking_deadline) : null,
    budgetInr: Number(r.budget_inr || 0),
    actualCostInr: Number(r.actual_cost_inr || 0),
    creatorUserId: r.creator_user_id ? String(r.creator_user_id) : null,
    creatorName: String(r.creator_name || 'Team Member'),
    status: String(r.status || 'DRAFT') as CampaignRequestStatus,
    currentVersion: Number(r.current_version || 1),
    approvalInvalidatedAt: r.approval_invalidated_at ? String(r.approval_invalidated_at) : null,
    providerPostId: r.provider_post_id ? String(r.provider_post_id) : null,
    providerPostUrl: r.provider_post_url ? String(r.provider_post_url) : null,
    metadata: (r.metadata && typeof r.metadata === 'object' ? r.metadata : {}) as Record<string, unknown>,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function fetchCampaignRequests(organizationId: string): Promise<CampaignRequestRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('campaign_requests')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((row) => mapRequest(row as Record<string, unknown>));
}

export async function createCampaignRequest(
  organizationId: string,
  payload: {
    department: string;
    platform: CampaignPlatform;
    accountId?: string;
    campaignName: string;
    title: string;
    contentBody: string;
    hashtags?: string;
    mediaUrls?: string[];
    thumbnailUrl?: string;
    contentType: string;
    proposedDate?: string | null;
    proposedTime?: string;
    bookingDeadline?: string | null;
    budgetInr?: number;
    creatorUserId?: string;
    creatorName: string;
    submitImmediately?: boolean;
    metadata?: Record<string, unknown>;
  }
): Promise<{ success: boolean; request?: CampaignRequestRecord; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization UUID required.' };

  const initialStatus: CampaignRequestStatus = payload.submitImmediately ? 'PENDING_APPROVAL' : 'DRAFT';
  const { data, error } = await supabase
    .from('campaign_requests')
    .insert({
      organization_id: organizationId,
      department: payload.department,
      platform: payload.platform,
      account_id: payload.accountId || '',
      campaign_name: payload.campaignName,
      title: payload.title,
      content_body: payload.contentBody,
      hashtags: payload.hashtags || '',
      media_urls: payload.mediaUrls || [],
      thumbnail_url: payload.thumbnailUrl || '',
      content_type: payload.contentType,
      proposed_date: payload.proposedDate || null,
      proposed_time: payload.proposedTime || '',
      booking_deadline: payload.bookingDeadline || null,
      budget_inr: payload.budgetInr || 0,
      creator_user_id: payload.creatorUserId || null,
      creator_name: payload.creatorName,
      status: initialStatus,
      current_version: 1,
      metadata: payload.metadata || {},
    })
    .select('*')
    .single();

  if (error || !data) {
    return { success: false, error: error?.message || 'Failed to save campaign request.' };
  }

  const mapped = mapRequest(data as Record<string, unknown>);

  await supabase.from('approval_versions').insert({
    organization_id: organizationId,
    request_id: mapped.id,
    version_number: 1,
    snapshot: data,
    submitted_by: payload.creatorUserId || null,
  });

  if (payload.submitImmediately) {
    await supabase.from('approval_decisions').insert({
      organization_id: organizationId,
      request_id: mapped.id,
      version_number: 1,
      action: 'SUBMIT',
      actor_user_id: payload.creatorUserId || null,
      actor_name: payload.creatorName,
      comments: 'Submitted for Director approval',
    });
  }

  return { success: true, request: mapped };
}

/**
 * Edits a request. If the request was already APPROVED or SCHEDULED,
 * automatically invalidates the old approval and requires fresh Director approval.
 */
export async function editCampaignRequest(
  organizationId: string,
  request: CampaignRequestRecord,
  patch: Partial<{
    title: string;
    contentBody: string;
    hashtags: string;
    proposedDate: string | null;
    proposedTime: string;
    budgetInr: number;
    metadata: Record<string, unknown>;
  }>,
  actorUserId?: string,
  actorName = 'Creator'
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization UUID required.' };

  const wasApproved = request.status === 'APPROVED' || request.status === 'SCHEDULED';
  const nextVersion = request.currentVersion + 1;
  const nextStatus: CampaignRequestStatus = 'PENDING_APPROVAL';

  const { error } = await supabase
    .from('campaign_requests')
    .update({
      title: patch.title ?? request.title,
      content_body: patch.contentBody ?? request.contentBody,
      hashtags: patch.hashtags ?? request.hashtags,
      proposed_date: patch.proposedDate !== undefined ? patch.proposedDate : request.proposedDate,
      proposed_time: patch.proposedTime ?? request.proposedTime,
      budget_inr: patch.budgetInr ?? request.budgetInr,
      metadata: patch.metadata ?? request.metadata,
      status: nextStatus,
      current_version: nextVersion,
      approval_invalidated_at: wasApproved ? new Date().toISOString() : request.approvalInvalidatedAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', request.id)
    .eq('organization_id', organizationId);

  if (error) return { success: false, error: error.message };

  await supabase.from('approval_decisions').insert({
    organization_id: organizationId,
    request_id: request.id,
    version_number: nextVersion,
    action: wasApproved ? 'APPROVAL_INVALIDATED_ON_EDIT' : 'RESUBMIT',
    actor_user_id: actorUserId || null,
    actor_name: actorName,
    reason: wasApproved ? 'Content edited after approval — fresh Director approval required.' : 'Revised version submitted.',
  });

  return { success: true };
}

export async function cancelCampaignRequest(
  organizationId: string,
  request: CampaignRequestRecord,
  actorUserId?: string,
  actorName = 'Creator',
  reason = 'Cancelled by creator'
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization UUID required.' };
  const { error } = await supabase
    .from('campaign_requests')
    .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
    .eq('id', request.id)
    .eq('organization_id', organizationId);
  if (error) return { success: false, error: error.message };

  await supabase.from('approval_decisions').insert({
    organization_id: organizationId,
    request_id: request.id,
    version_number: request.currentVersion,
    action: 'CANCEL',
    actor_user_id: actorUserId || null,
    actor_name: actorName,
    reason,
  });
  return { success: true };
}

export async function scheduleApprovedCampaign(
  organizationId: string,
  request: CampaignRequestRecord,
  scheduledFor: string
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization UUID required.' };
  if (request.status !== 'APPROVED' && request.status !== 'SCHEDULED') {
    await supabase.from('campaign_execution_logs').insert({
      organization_id: organizationId,
      request_id: request.id,
      approved_version: request.currentVersion,
      execution_status: 'SKIPPED_UNAPPROVED',
      error_message: `Blocked unapproved execution (status=${request.status})`,
    });
    return { success: false, error: 'Only approved campaigns can be scheduled or executed.' };
  }

  const { error } = await supabase.from('campaign_schedules').insert({
    organization_id: organizationId,
    request_id: request.id,
    approved_version: request.currentVersion,
    scheduled_for: scheduledFor,
    status: 'QUEUED',
  });
  return error ? { success: false, error: error.message } : { success: true };
}

export async function decideCampaignRequest(params: {
  organizationId: string;
  request: CampaignRequestRecord;
  action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES';
  actorUserId?: string;
  actorName: string;
  actorRole: string;
  reason?: string;
  comments?: string;
  allowSelfApproval?: boolean;
}): Promise<{ success: boolean; error?: string }> {
  const { organizationId, request, action, actorUserId, actorName, actorRole, reason, comments, allowSelfApproval } = params;

  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization UUID required.' };

  // Role check: only director / super_admin / owner
  const allowedRoles = ['director', 'super_admin', 'business_manager'];
  if (!allowedRoles.includes(actorRole)) {
    return { success: false, error: 'Only authorized Directors can approve or reject requests.' };
  }

  // Self-approval guard
  if (
    action === 'APPROVE' &&
    !allowSelfApproval &&
    request.creatorUserId &&
    actorUserId &&
    request.creatorUserId === actorUserId
  ) {
    return { success: false, error: 'Creators cannot approve their own content by default.' };
  }

  if ((action === 'REJECT' || action === 'REQUEST_CHANGES') && !reason?.trim()) {
    return { success: false, error: 'A reason is required when rejecting or requesting changes.' };
  }

  const nextStatus: CampaignRequestStatus =
    action === 'APPROVE'
      ? request.proposedDate
        ? 'SCHEDULED'
        : 'APPROVED'
      : action === 'REJECT'
        ? 'REJECTED'
        : 'CHANGES_REQUESTED';

  const { error } = await supabase
    .from('campaign_requests')
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq('id', request.id)
    .eq('organization_id', organizationId);

  if (error) return { success: false, error: error.message };

  await supabase.from('approval_decisions').insert({
    organization_id: organizationId,
    request_id: request.id,
    version_number: request.currentVersion,
    action,
    actor_user_id: actorUserId || null,
    actor_name: actorName,
    reason: reason || '',
    comments: comments || '',
  });

  return { success: true };
}

export async function bulkDecideCampaignRequests(params: {
  organizationId: string;
  requests: CampaignRequestRecord[];
  action: 'APPROVE' | 'REJECT';
  actorUserId?: string;
  actorName: string;
  actorRole: string;
  reason?: string;
}): Promise<{ processed: number; skipped: number; error?: string }> {
  let processed = 0;
  let skipped = 0;
  for (const req of params.requests) {
    if (req.status !== 'PENDING_APPROVAL') {
      skipped += 1;
      continue;
    }
    const res = await decideCampaignRequest({
      organizationId: params.organizationId,
      request: req,
      action: params.action,
      actorUserId: params.actorUserId,
      actorName: params.actorName,
      actorRole: params.actorRole,
      reason: params.reason || (params.action === 'REJECT' ? 'Bulk rejected by Director' : 'Bulk approved by Director'),
    });
    if (res.success) processed += 1;
    else skipped += 1;
  }
  return { processed, skipped };
}

export async function fetchApprovalDecisions(
  organizationId: string,
  requestId: string
): Promise<ApprovalDecisionRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('approval_decisions')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('request_id', requestId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    requestId: r.request_id,
    versionNumber: Number(r.version_number || 1),
    action: r.action,
    actorName: r.actor_name || 'System',
    reason: r.reason || '',
    comments: r.comments || '',
    createdAt: r.created_at,
  }));
}

export async function fetchNotificationSettings(
  organizationId: string
): Promise<NotificationSettingRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('notification_settings')
    .select('*')
    .eq('organization_id', organizationId);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    category: r.category,
    toEmails: Array.isArray(r.to_emails) ? r.to_emails : [],
    ccEmails: Array.isArray(r.cc_emails) ? r.cc_emails : [],
    escalationEmails: Array.isArray(r.escalation_emails) ? r.escalation_emails : [],
    departmentOwnerEmail: r.department_owner_email || '',
    reminderDaysBefore: Number(r.reminder_days_before ?? 2),
    escalationDelayHours: Number(r.escalation_delay_hours ?? 24),
    repeatIntervalHours: Number(r.repeat_interval_hours ?? 24),
    maxReminders: Number(r.max_reminders ?? 3),
    enabledEvents: (r.enabled_events && typeof r.enabled_events === 'object' ? r.enabled_events : {}) as Record<string, boolean>,
  }));
}

export async function saveNotificationSetting(
  setting: NotificationSettingRecord
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(setting.organizationId)) return { success: false, error: 'Valid organization UUID required.' };
  const { error } = await supabase.from('notification_settings').upsert(
    {
      organization_id: setting.organizationId,
      category: setting.category,
      to_emails: setting.toEmails,
      cc_emails: setting.ccEmails,
      escalation_emails: setting.escalationEmails,
      department_owner_email: setting.departmentOwnerEmail,
      reminder_days_before: setting.reminderDaysBefore,
      escalation_delay_hours: setting.escalationDelayHours,
      repeat_interval_hours: setting.repeatIntervalHours,
      max_reminders: setting.maxReminders,
      enabled_events: setting.enabledEvents,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'organization_id,category' }
  );
  return error ? { success: false, error: error.message } : { success: true };
}

export async function fetchEscalationLogs(organizationId: string): Promise<EscalationLogRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('escalation_logs')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    requestId: r.request_id || null,
    category: r.category,
    escalatedTo: Array.isArray(r.escalated_to) ? r.escalated_to : [],
    reason: r.reason,
    resolvedAt: r.resolved_at || null,
    createdAt: r.created_at,
  }));
}

export async function recordHoardingInstallation(params: {
  organizationId: string;
  requestId: string;
  installationStatus: string;
  actualDate?: string;
  removalExpiryDate?: string;
  vendorConfirmation?: string;
  actualCostInr?: number;
  actorUserId?: string;
}): Promise<boolean> {
  if (!isUuid(params.organizationId)) return false;
  const { error } = await supabase.from('hoarding_installation_records').insert({
    organization_id: params.organizationId,
    request_id: params.requestId,
    installation_status: params.installationStatus,
    actual_installation_date: params.actualDate || null,
    removal_expiry_date: params.removalExpiryDate || null,
    vendor_confirmation: params.vendorConfirmation || '',
    actual_cost_inr: params.actualCostInr || 0,
    updated_by: params.actorUserId || null,
  });
  if (error) return false;
  if (params.installationStatus === 'INSTALLED' || params.installationStatus === 'ACTIVE') {
    await supabase
      .from('campaign_requests')
      .update({ status: 'COMPLETED', updated_at: new Date().toISOString() })
      .eq('id', params.requestId);
    // Stop pending installation escalations
    await supabase
      .from('escalation_logs')
      .update({ resolved_at: new Date().toISOString() })
      .eq('request_id', params.requestId)
      .is('resolved_at', null);
  }
  return true;
}

export async function recordNewspaperProof(params: {
  organizationId: string;
  requestId: string;
  actualPublicationDate: string;
  clippingUrl: string;
  vendorConfirmation?: string;
  actorUserId?: string;
}): Promise<boolean> {
  if (!isUuid(params.organizationId)) return false;
  const { error } = await supabase.from('newspaper_publication_proofs').insert({
    organization_id: params.organizationId,
    request_id: params.requestId,
    actual_publication_date: params.actualPublicationDate,
    clipping_url: params.clippingUrl,
    vendor_confirmation: params.vendorConfirmation || '',
    uploaded_by: params.actorUserId || null,
  });
  if (error) return false;
  await supabase
    .from('campaign_requests')
    .update({ status: 'COMPLETED', updated_at: new Date().toISOString() })
    .eq('id', params.requestId);
  return true;
}

export async function recordWhatsAppDailyExecution(params: {
  organizationId: string;
  requestId: string;
  executionDate: string;
  plannedRecipients: number;
  actualRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  status: string;
  evidenceUrl?: string;
  actorUserId?: string;
}): Promise<boolean> {
  if (!isUuid(params.organizationId)) return false;
  const { error } = await supabase.from('whatsapp_daily_execution_logs').upsert(
    {
      organization_id: params.organizationId,
      request_id: params.requestId,
      execution_date: params.executionDate,
      planned_recipients: params.plannedRecipients,
      actual_recipients: params.actualRecipients,
      sent_count: params.sentCount,
      delivered_count: params.deliveredCount,
      read_count: params.readCount,
      failed_count: params.failedCount,
      status: params.status,
      evidence_url: params.evidenceUrl || '',
      updated_by: params.actorUserId || null,
    },
    { onConflict: 'organization_id,request_id,execution_date' }
  );
  return !error;
}
