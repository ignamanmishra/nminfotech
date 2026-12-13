import { supabase } from '@/services/supabase/client';

export interface PersistedInboxMessage {
  id: string;
  platform: 'instagram' | 'facebook' | 'youtube' | 'google_review';
  author: string;
  businessId: string;
  businessName: string;
  text: string;
  receivedAt: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'critical';
  intent: 'appointment' | 'pricing' | 'complaint' | 'medical' | 'appreciation';
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: 'unanswered' | 'drafted' | 'approved' | 'resolved';
  aiDraftReply?: string;
  finalReply?: string;
  escalatedToDirector?: boolean;
}

export interface ContactRecord {
  id: string;
  organizationId: string;
  fullName: string;
  email: string;
  phone: string;
  source: string;
  tags: string[];
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  organizationId: string;
  businessId?: string;
  fullName: string;
  phone: string;
  email: string;
  source: string;
  stage: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  notes: string;
  createdAt: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchInboxMessages(
  organizationId?: string,
  businessId?: string
): Promise<PersistedInboxMessage[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    let query = supabase
      .from('inbox_messages')
      .select('*')
      .eq('organization_id', organizationId)
      .order('received_at', { ascending: false });

    if (businessId && businessId !== 'all' && UUID_REGEX.test(businessId)) {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      platform: row.platform || 'instagram',
      author: row.author_name || 'Customer',
      businessId: row.business_id || 'all',
      businessName: row.business_name || 'Workspace Unit',
      text: row.message_text || '',
      receivedAt: row.received_at || row.created_at,
      sentiment: row.sentiment || 'neutral',
      intent: row.intent || 'appointment',
      priority: row.priority || 'normal',
      status: row.status || 'unanswered',
      aiDraftReply: row.ai_draft_reply || undefined,
      finalReply: row.final_reply || undefined,
      escalatedToDirector: Boolean(row.escalated_to_director),
    }));
  } catch {
    return [];
  }
}

export async function replyToInboxMessage(
  id: string,
  replyText: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('inbox_messages')
      .update({
        status: 'resolved',
        final_reply: replyText,
        replied_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Reply failed' };
  }
}

export async function fetchContacts(organizationId?: string): Promise<ContactRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      organizationId: row.organization_id,
      fullName: row.full_name,
      email: row.email || '',
      phone: row.phone || '',
      source: row.source || 'manual',
      tags: Array.isArray(row.tags) ? row.tags : [],
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function createContact(
  organizationId: string,
  payload: { fullName: string; email?: string; phone?: string; source?: string }
): Promise<{ success: boolean; contact?: ContactRecord; error?: string }> {
  if (!UUID_REGEX.test(organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const { data, error } = await supabase
      .from('contacts')
      .insert({
        organization_id: organizationId,
        full_name: payload.fullName.trim(),
        email: payload.email?.trim() || null,
        phone: payload.phone?.trim() || null,
        source: payload.source || 'crm',
      })
      .select('*')
      .single();
    if (error || !data) return { success: false, error: error?.message || 'Failed to save contact.' };
    return {
      success: true,
      contact: {
        id: data.id,
        organizationId: data.organization_id,
        fullName: data.full_name,
        email: data.email || '',
        phone: data.phone || '',
        source: data.source || 'crm',
        tags: Array.isArray(data.tags) ? data.tags : [],
        createdAt: data.created_at,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create contact' };
  }
}

export async function fetchLeads(organizationId?: string, businessId?: string): Promise<LeadRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    let query = supabase
      .from('leads')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (businessId && businessId !== 'all' && UUID_REGEX.test(businessId)) {
      query = query.eq('business_id', businessId);
    }
    const { data, error } = await query;
    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      organizationId: row.organization_id,
      businessId: row.business_id || undefined,
      fullName: row.name || row.full_name || 'Lead',
      phone: row.phone || '',
      email: row.email || '',
      source: row.source || 'meta_ads',
      stage: row.status || 'new',
      notes: row.notes || '',
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function createLead(
  organizationId: string,
  payload: { fullName: string; phone?: string; email?: string; source?: string; businessId?: string }
): Promise<{ success: boolean; lead?: LeadRecord; error?: string }> {
  if (!UUID_REGEX.test(organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const { data, error } = await supabase
      .from('leads')
      .insert({
        organization_id: organizationId,
        business_id: payload.businessId && UUID_REGEX.test(payload.businessId) ? payload.businessId : null,
        name: payload.fullName.trim(),
        phone: payload.phone?.trim() || null,
        email: payload.email?.trim() || null,
        source: payload.source || 'manual',
        status: 'new',
      })
      .select('*')
      .single();
    if (error || !data) return { success: false, error: error?.message || 'Failed to create lead.' };
    return {
      success: true,
      lead: {
        id: data.id,
        organizationId: data.organization_id,
        businessId: data.business_id || undefined,
        fullName: data.name || payload.fullName,
        phone: data.phone || '',
        email: data.email || '',
        source: data.source || 'manual',
        stage: data.status || 'new',
        notes: data.notes || '',
        createdAt: data.created_at,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create lead' };
  }
}

export async function sendWhatsAppServerMessage(
  organizationId: string,
  to: string,
  text: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('whatsapp-send', {
      body: { organizationId, to, text },
    });
    if (error) return { success: false, error: error.message };
    if (data?.error) return { success: false, error: data.error };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'WhatsApp send failed' };
  }
}
