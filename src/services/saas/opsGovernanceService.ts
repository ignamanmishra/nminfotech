import { supabase } from '@/services/supabase/client';

export interface ReportRunRecord {
  id: string;
  name: string;
  format: 'CSV' | 'PDF';
  status: 'ready' | 'queued';
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  description: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  timestamp: string;
  isRead: boolean;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  operator: string;
  details: string;
  timestamp: string;
  status: string;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  isActive: boolean;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  subject: string;
  category: string;
  priority: 'low' | 'normal' | 'high';
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchReportRuns(organizationId?: string): Promise<ReportRunRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('report_runs')
      .select('id, report_name, format, status, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map((r: any) => ({
      id: r.id,
      name: r.report_name,
      format: (r.format as 'CSV' | 'PDF') || 'CSV',
      status: r.status || 'ready',
      createdAt: r.created_at,
    }));
  } catch {
    return [];
  }
}

export async function generateCsvReport(
  organizationId: string,
  reportName: string
): Promise<{ success: boolean; csvContent?: string; error?: string }> {
  try {
    const { data: leads } = await supabase
      .from('leads')
      .select('id, name, phone, email, source, status, created_at')
      .eq('organization_id', organizationId)
      .limit(500);

    const rows = Array.isArray(leads) ? leads : [];
    const header = 'ID,Name,Phone,Email,Source,Status,CreatedAt\n';
    const body = rows
      .map((r: any) =>
        [r.id, r.name || '', r.phone || '', r.email || '', r.source || '', r.status || '', r.created_at || '']
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');

    if (UUID_REGEX.test(organizationId)) {
      await supabase.from('report_runs').insert({
        organization_id: organizationId,
        report_name: reportName,
        format: 'CSV',
        status: 'ready',
      });
    }

    return { success: true, csvContent: header + body };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Report export failed' };
  }
}

export async function fetchNotifications(organizationId?: string): Promise<NotificationRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, severity, is_read, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map((n: any) => ({
      id: n.id,
      title: n.title || 'Notification',
      description: n.message || '',
      type: n.severity || 'info',
      timestamp: n.created_at,
      isRead: Boolean(n.is_read),
    }));
  } catch {
    return [];
  }
}

export async function markAllNotificationsRead(organizationId?: string): Promise<void> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return;
  await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('organization_id', organizationId);
}

export async function fetchOrgAuditLogs(organizationId?: string): Promise<AuditLogRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('id, action, entity_type, entity_id, details, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      action: row.action || 'EVENT',
      operator: row.details?.actorEmail || 'System',
      details: `${row.entity_type || 'entity'}:${row.entity_id || '-'}`,
      timestamp: row.created_at,
      status: 'RECORDED',
    }));
  } catch {
    return [];
  }
}

export async function fetchApiKeys(organizationId?: string): Promise<ApiKeyRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('api_keys')
      .select('id, name, key_prefix, scopes, is_active, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map((k: any) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.key_prefix,
      scopes: Array.isArray(k.scopes) ? k.scopes : ['read'],
      isActive: Boolean(k.is_active),
      createdAt: k.created_at,
    }));
  } catch {
    return [];
  }
}

export async function createScopedApiKey(
  organizationId: string,
  name: string,
  scopes: string[]
): Promise<{ success: boolean; rawKey?: string; record?: ApiKeyRecord; error?: string }> {
  if (!UUID_REGEX.test(organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const rawKey = `nm_live_${crypto.randomUUID().replace(/-/g, '')}`;
    const keyPrefix = rawKey.slice(0, 14);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawKey));
    const keyHash = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const { data, error } = await supabase
      .from('api_keys')
      .insert({
        organization_id: organizationId,
        name: name.trim(),
        key_prefix: keyPrefix,
        key_hash: keyHash,
        scopes,
        is_active: true,
      })
      .select('id, name, key_prefix, scopes, is_active, created_at')
      .single();

    if (error || !data) return { success: false, error: error?.message || 'Failed to create API key.' };
    return {
      success: true,
      rawKey,
      record: {
        id: data.id,
        name: data.name,
        keyPrefix: data.key_prefix,
        scopes: Array.isArray(data.scopes) ? data.scopes : scopes,
        isActive: Boolean(data.is_active),
        createdAt: data.created_at,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'API key creation failed' };
  }
}

export async function revokeApiKey(id: string): Promise<boolean> {
  const { error } = await supabase.from('api_keys').update({ is_active: false }).eq('id', id);
  return !error;
}

export async function fetchSupportTickets(organizationId?: string): Promise<SupportTicketRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('support_tickets')
      .select('id, subject, category, priority, status, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map((t: any) => ({
      id: t.id,
      subject: t.subject,
      category: t.category || 'general',
      priority: t.priority || 'normal',
      status: t.status || 'open',
      createdAt: t.created_at,
    }));
  } catch {
    return [];
  }
}

export async function createSupportTicket(
  organizationId: string,
  payload: { subject: string; category: string; priority: 'low' | 'normal' | 'high'; description: string }
): Promise<{ success: boolean; ticket?: SupportTicketRecord; error?: string }> {
  if (!UUID_REGEX.test(organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const { data, error } = await supabase
      .from('support_tickets')
      .insert({
        organization_id: organizationId,
        subject: payload.subject.trim(),
        category: payload.category,
        priority: payload.priority,
        description: payload.description.trim(),
        status: 'open',
      })
      .select('id, subject, category, priority, status, created_at')
      .single();
    if (error || !data) return { success: false, error: error?.message || 'Failed to submit ticket.' };
    return {
      success: true,
      ticket: {
        id: data.id,
        subject: data.subject,
        category: data.category,
        priority: data.priority,
        status: data.status,
        createdAt: data.created_at,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Ticket submission failed' };
  }
}
