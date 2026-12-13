import { supabase } from '@/services/supabase/client';

export interface BrandProfileRecord {
  id: string;
  organizationId: string;
  brandName: string;
  toneOfVoice: string;
  targetAudience: string;
  complianceRules: string;
}

export interface AiPromptRecord {
  id: string;
  organizationId: string;
  title: string;
  category: 'social' | 'ads' | 'reviews' | 'seo' | 'email';
  promptTemplate: string;
}

export interface AiUsageEntry {
  id: string;
  model: string;
  taskType: string;
  creditsUsed: number;
  createdAt: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function runGeminiOrchestrator(params: {
  organizationId: string;
  prompt: string;
  taskType?: 'assistant' | 'content' | 'review_reply' | 'ad_copy' | 'strategy';
  context?: Record<string, unknown>;
}): Promise<{ success: boolean; reply?: string; creditsUsed?: number; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('ai-orchestrator', {
      body: {
        organizationId: params.organizationId,
        prompt: params.prompt,
        taskType: params.taskType || 'assistant',
        context: params.context || {},
      },
    });
    if (error) {
      return {
        success: false,
        error: error.message || 'Google Gemini AI Gateway is not deployed or server key is not configured.',
      };
    }
    if (!data?.reply) {
      return { success: false, error: data?.error || 'No response returned from Gemini gateway.' };
    }
    return {
      success: true,
      reply: data.reply,
      creditsUsed: Number(data.creditsUsed) || 10,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to reach ai-orchestrator Edge Function.',
    };
  }
}

export async function fetchBrandProfile(organizationId?: string): Promise<BrandProfileRecord | null> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return null;
  try {
    const { data, error } = await supabase
      .from('brand_profiles')
      .select('*')
      .eq('organization_id', organizationId)
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id,
      organizationId: data.organization_id,
      brandName: data.brand_name || '',
      toneOfVoice: data.tone_of_voice || 'Professional & Empathetic',
      targetAudience: data.target_audience || '',
      complianceRules: data.compliance_rules || '',
    };
  } catch {
    return null;
  }
}

export async function saveBrandProfile(
  organizationId: string,
  profile: Omit<BrandProfileRecord, 'id' | 'organizationId'>
): Promise<{ success: boolean; error?: string }> {
  if (!UUID_REGEX.test(organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const { error } = await supabase.from('brand_profiles').upsert(
      {
        organization_id: organizationId,
        brand_name: profile.brandName,
        tone_of_voice: profile.toneOfVoice,
        target_audience: profile.targetAudience,
        compliance_rules: profile.complianceRules,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'organization_id' }
    );
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save brand profile' };
  }
}

export async function fetchAiUsageLedger(organizationId?: string): Promise<AiUsageEntry[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('ai_usage_ledger')
      .select('id, model, task_type, credits_used, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      model: row.model || 'gemini-2.5-flash',
      taskType: row.task_type || 'assistant',
      creditsUsed: Number(row.credits_used) || 0,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}
