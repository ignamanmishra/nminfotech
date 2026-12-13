import { supabase } from '@/services/supabase/client';

export interface ApprovalRecord {
  id: string;
  organizationId: string;
  businessId?: string;
  businessName: string;
  type: string;
  title: string;
  details: string;
  requestedBy: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  payload?: Record<string, unknown>;
}

export interface PublishJobRecord {
  id: string;
  organizationId: string;
  businessId?: string;
  title: string;
  channels: string[];
  scheduledFor?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'partial';
  createdAt: string;
}

export interface CalendarScheduleRecord {
  id: string;
  title: string;
  channel: 'youtube' | 'instagram' | 'facebook' | 'whatsapp' | 'camp' | 'print' | 'hoarding' | 'google_business';
  businessId: string;
  businessName: string;
  date: string;
  time?: string;
  assignedTo: string;
  assignedRole: string;
  stage: 'draft' | 'pending_director_approval' | 'approved' | 'completed' | 'escalated';
  proofRequired: boolean;
  notes?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchApprovals(organizationId?: string): Promise<ApprovalRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('approvals')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      organizationId: row.organization_id,
      businessId: row.business_id || undefined,
      businessName: row.business_name || 'Workspace Unit',
      type: row.approval_type || 'CONTENT_PUBLISH',
      title: row.title,
      details: row.details || '',
      requestedBy: row.requested_by_name || 'Team Member',
      requestedAt: row.created_at,
      status: row.status || 'pending',
      payload: row.payload || {},
    }));
  } catch {
    return [];
  }
}

export async function submitForApproval(params: {
  organizationId: string;
  businessId?: string;
  businessName: string;
  type: string;
  title: string;
  details: string;
  requestedBy: string;
  payload?: Record<string, unknown>;
}): Promise<{ success: boolean; error?: string }> {
  if (!UUID_REGEX.test(params.organizationId)) {
    return { success: false, error: 'Valid organization UUID required to persist approval.' };
  }
  try {
    const { error } = await supabase.from('approvals').insert({
      organization_id: params.organizationId,
      business_id: params.businessId && UUID_REGEX.test(params.businessId) ? params.businessId : null,
      business_name: params.businessName,
      approval_type: params.type,
      title: params.title,
      details: params.details,
      requested_by_name: params.requestedBy,
      status: 'pending',
      payload: params.payload || {},
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to submit approval' };
  }
}

export async function decideApproval(
  id: string,
  decision: 'approved' | 'rejected',
  reviewerName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('approvals')
      .update({
        status: decision,
        reviewed_by_name: reviewerName,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update approval' };
  }
}

export async function enqueuePublishJob(params: {
  organizationId: string;
  businessId?: string;
  title: string;
  channels: string[];
  variants: Record<string, string>;
  scheduledFor?: string;
}): Promise<{ success: boolean; jobId?: string; error?: string }> {
  if (!UUID_REGEX.test(params.organizationId)) {
    return { success: false, error: 'Valid organization UUID required to queue publish job.' };
  }
  try {
    const { data, error } = await supabase
      .from('publish_jobs')
      .insert({
        organization_id: params.organizationId,
        business_id: params.businessId && UUID_REGEX.test(params.businessId) ? params.businessId : null,
        title: params.title,
        channels: params.channels,
        payload: params.variants,
        scheduled_for: params.scheduledFor || new Date().toISOString(),
        status: 'queued',
      })
      .select('id')
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Could not queue publish job.' };
    }

    await supabase.functions.invoke('social-publish', {
      body: { jobId: data.id, organizationId: params.organizationId },
    }).catch(() => {});

    return { success: true, jobId: data.id };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Publish job failed' };
  }
}

export async function fetchCalendarItems(organizationId?: string): Promise<CalendarScheduleRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('publish_jobs')
      .select('id, business_id, title, channels, scheduled_for, status, payload')
      .eq('organization_id', organizationId)
      .order('scheduled_for', { ascending: true });

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      title: row.title,
      channel: (Array.isArray(row.channels) && row.channels[0]) || 'instagram',
      businessId: row.business_id || 'all',
      businessName: row.payload?.businessName || 'Workspace Unit',
      date: (row.scheduled_for || new Date().toISOString()).slice(0, 10),
      time: row.payload?.time || '11:00 AM',
      assignedTo: row.payload?.assignedTo || 'Team Member',
      assignedRole: 'Content Specialist',
      stage: row.status === 'completed' ? 'completed' : 'approved',
      proofRequired: false,
      notes: row.payload?.notes || '',
    }));
  } catch {
    return [];
  }
}

export async function createCalendarItem(
  organizationId: string,
  item: Omit<CalendarScheduleRecord, 'id'>
): Promise<{ success: boolean; record?: CalendarScheduleRecord; error?: string }> {
  if (!UUID_REGEX.test(organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const { data, error } = await supabase
      .from('publish_jobs')
      .insert({
        organization_id: organizationId,
        business_id: UUID_REGEX.test(item.businessId) ? item.businessId : null,
        title: item.title,
        channels: [item.channel],
        scheduled_for: `${item.date}T09:00:00.000Z`,
        status: item.stage === 'completed' ? 'completed' : 'queued',
        payload: {
          businessName: item.businessName,
          time: item.time,
          assignedTo: item.assignedTo,
          notes: item.notes,
        },
      })
      .select('id')
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Failed to save scheduled item.' };
    }
    return { success: true, record: { ...item, id: data.id } };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create item' };
  }
}
