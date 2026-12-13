import { supabase } from '@/services/supabase/client';

export interface LeadInput {
  kind: 'contact' | 'demo' | 'signup';
  name: string;
  email: string;
  phone?: string;
  company?: string;
  industry?: string;
  planCode?: string;
  billingCycle?: 'MONTHLY' | 'YEARLY';
  message?: string;
  /** Honeypot: stays empty for people. */
  website?: string;
}

export interface LeadRecord {
  id: string;
  kind: LeadInput['kind'];
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  industry: string | null;
  plan_name: string | null;
  message: string | null;
  page: string | null;
  status: 'new' | 'contacted' | 'converted' | 'closed';
  created_at: string;
}

export async function submitLead(input: LeadInput): Promise<{ organizationId: string | null }> {
  const { data, error } = await supabase.functions.invoke('public-lead', {
    body: { ...input, page: window.location.pathname },
  });
  if (error) {
    const context = (error as { context?: Response }).context;
    const detail = context ? await context.json().catch(() => null) : null;
    throw new Error(detail?.error || 'Could not send your request. Please email info@namanmishra.in.');
  }
  return { organizationId: data?.organizationId ?? null };
}

/**
 * Website sign-up: the server records a company awaiting approval and emails both sides,
 * then the owner's login is created with the password they chose.
 */
export async function requestCompanyRegistration(
  input: Omit<LeadInput, 'kind'> & { company: string; password: string }
): Promise<{ success: boolean; error?: string }> {
  const { password, ...details } = input;
  try {
    const { organizationId } = await submitLead({ ...details, kind: 'signup' });
    if (organizationId) {
      // An already registered email keeps its existing password.
      await supabase.auth.signUp({
        email: details.email,
        password,
        options: { data: { full_name: details.name, organization_id: organizationId, role: 'business_manager' } },
      });
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Could not submit registration.' };
  }
}

export async function listLeads(): Promise<LeadRecord[]> {
  const { data, error } = await supabase.from('public_leads').select('*').order('created_at', { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as LeadRecord[];
}

export async function updateLeadStatus(id: string, status: LeadRecord['status']): Promise<void> {
  const { error } = await supabase.from('public_leads').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}
