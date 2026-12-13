import { supabase } from '@/services/supabase/client';

export interface AiProviderConfig {
  id: string;
  provider: 'gemini' | 'openai' | 'claude';
  displayName: string;
  defaultModel: string;
  routingPriority: number;
  isEnabled: boolean;
  maxMonthlySpendInr: number;
  keyConfigured: boolean;
  keyHint: string | null;
  updatedAt: string;
}

export interface OrgAiCreditRow {
  id: string;
  organizationId: string;
  allocatedCredits: number;
  usedCredits: number;
  monthlySpendLimitInr: number;
  currentSpendInr: number;
  updatedAt: string;
}

export interface BackgroundJobRow {
  id: string;
  organizationId: string | null;
  jobType: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  createdAt: string;
}

export interface BillingCouponRow {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FLAT';
  discountValue: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface FounderPaymentRow {
  id: string;
  organizationId: string;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

export interface FounderSupportTicketRow {
  id: string;
  organizationId: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
}

export interface FounderUserRow {
  id: string;
  email: string;
  fullName: string;
  role: string;
  organizationId: string | null;
  createdAt: string;
}

export interface FounderIntegrationSummary {
  totalConnectedAccounts: number;
  activeConnectedAccounts: number;
  errorConnectedAccounts: number;
  totalWebhooks: number;
  activeWebhooks: number;
}

export async function fetchAiProviderConfigs(): Promise<AiProviderConfig[]> {
  const { data, error } = await supabase
    .from('ai_provider_configs')
    .select('*')
    .order('routing_priority', { ascending: true });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    provider: r.provider,
    displayName: r.display_name,
    defaultModel: r.default_model,
    routingPriority: Number(r.routing_priority || 1),
    isEnabled: Boolean(r.is_enabled),
    maxMonthlySpendInr: Number(r.max_monthly_spend_inr || 0),
    keyConfigured: Boolean(r.key_configured),
    keyHint: r.key_hint || null,
    updatedAt: r.updated_at,
  }));
}

export async function updateAiProviderConfig(
  id: string,
  patch: Partial<{
    defaultModel: string;
    routingPriority: number;
    isEnabled: boolean;
    maxMonthlySpendInr: number;
    keyConfigured: boolean;
    keyHint: string | null;
  }>
): Promise<boolean> {
  const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.defaultModel !== undefined) dbPatch.default_model = patch.defaultModel;
  if (patch.routingPriority !== undefined) dbPatch.routing_priority = patch.routingPriority;
  if (patch.isEnabled !== undefined) dbPatch.is_enabled = patch.isEnabled;
  if (patch.maxMonthlySpendInr !== undefined) dbPatch.max_monthly_spend_inr = patch.maxMonthlySpendInr;
  if (patch.keyConfigured !== undefined) dbPatch.key_configured = patch.keyConfigured;
  if (patch.keyHint !== undefined) dbPatch.key_hint = patch.keyHint;

  const { error } = await supabase.from('ai_provider_configs').update(dbPatch).eq('id', id);
  return !error;
}

export async function fetchOrgAiCredits(): Promise<OrgAiCreditRow[]> {
  const { data, error } = await supabase.from('org_ai_credits').select('*');
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    allocatedCredits: Number(r.allocated_credits || 0),
    usedCredits: Number(r.used_credits || 0),
    monthlySpendLimitInr: Number(r.monthly_spend_limit_inr || 0),
    currentSpendInr: Number(r.current_spend_inr || 0),
    updatedAt: r.updated_at,
  }));
}

export async function upsertOrgAiCredits(
  organizationId: string,
  allocatedCredits: number,
  monthlySpendLimitInr: number
): Promise<boolean> {
  const { error } = await supabase.from('org_ai_credits').upsert(
    {
      organization_id: organizationId,
      allocated_credits: allocatedCredits,
      monthly_spend_limit_inr: monthlySpendLimitInr,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'organization_id' }
  );
  return !error;
}

export async function fetchBackgroundJobs(): Promise<BackgroundJobRow[]> {
  const { data, error } = await supabase
    .from('background_jobs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id || null,
    jobType: r.job_type,
    status: r.status,
    attempts: Number(r.attempts || 0),
    maxAttempts: Number(r.max_attempts || 3),
    lastError: r.last_error || null,
    createdAt: r.created_at,
  }));
}

export async function retryBackgroundJob(id: string, currentAttempts: number): Promise<boolean> {
  const { error } = await supabase
    .from('background_jobs')
    .update({ status: 'QUEUED', attempts: currentAttempts + 1, last_error: null })
    .eq('id', id);
  return !error;
}

export async function fetchBillingCoupons(): Promise<BillingCouponRow[]> {
  const { data, error } = await supabase
    .from('billing_coupons')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    code: r.code,
    discountType: r.discount_type,
    discountValue: Number(r.discount_value || 0),
    maxUses: Number(r.max_uses || 100),
    usedCount: Number(r.used_count || 0),
    isActive: Boolean(r.is_active),
    createdAt: r.created_at,
  }));
}

export async function createBillingCoupon(
  code: string,
  discountType: 'PERCENT' | 'FLAT',
  discountValue: number
): Promise<boolean> {
  const { error } = await supabase.from('billing_coupons').insert({
    code: code.trim().toUpperCase(),
    discount_type: discountType,
    discount_value: discountValue,
    is_active: true,
  });
  return !error;
}

export async function fetchFounderPayments(): Promise<FounderPaymentRow[]> {
  const { data, error } = await supabase
    .from('payments')
    .select('id, organization_id, gateway, amount, currency, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    gateway: r.gateway || 'RAZORPAY',
    amount: Number(r.amount || 0),
    currency: r.currency || 'INR',
    status: r.status || 'SUCCESS',
    createdAt: r.created_at,
  }));
}

export async function fetchFounderSupportTickets(): Promise<FounderSupportTicketRow[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('id, organization_id, subject, priority, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    subject: r.subject,
    priority: r.priority || 'MEDIUM',
    status: r.status || 'OPEN',
    createdAt: r.created_at,
  }));
}

export async function updateFounderSupportTicketStatus(
  id: string,
  status: string
): Promise<boolean> {
  const { error } = await supabase
    .from('support_tickets')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

export async function fetchFounderUsers(): Promise<FounderUserRow[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, organization_id, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    email: r.email || '',
    fullName: r.full_name || 'User',
    role: r.role || 'viewer',
    organizationId: r.organization_id || null,
    createdAt: r.created_at,
  }));
}

export async function fetchFounderIntegrationSummary(): Promise<FounderIntegrationSummary> {
  const [{ data: accs }, { data: hooks }] = await Promise.all([
    supabase.from('connected_accounts').select('id, status'),
    supabase.from('outbound_webhooks').select('id, is_active'),
  ]);
  const accList = Array.isArray(accs) ? accs : [];
  const hookList = Array.isArray(hooks) ? hooks : [];
  return {
    totalConnectedAccounts: accList.length,
    activeConnectedAccounts: accList.filter((a) => a.status === 'CONNECTED' || a.status === 'ACTIVE').length,
    errorConnectedAccounts: accList.filter((a) => a.status === 'ERROR' || a.status === 'EXPIRED').length,
    totalWebhooks: hookList.length,
    activeWebhooks: hookList.filter((h) => h.is_active !== false).length,
  };
}
