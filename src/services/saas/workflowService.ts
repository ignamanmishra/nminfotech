import { supabase } from '@/services/supabase/client';

export interface WorkflowNodeItem {
  id: string;
  type: 'trigger' | 'ai_gemini' | 'condition' | 'whatsapp' | 'webhook';
  label: string;
  config: Record<string, string>;
  position: { x: number; y: number };
}

export interface WorkflowEdgeItem {
  id: string;
  source: string;
  target: string;
}

export interface WorkflowSummary {
  id: string;
  organizationId: string;
  name: string;
  isActive: boolean;
  triggerType: string;
  updatedAt: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchWorkflows(organizationId?: string): Promise<WorkflowSummary[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    const { data, error } = await supabase
      .from('workflows')
      .select('id, organization_id, name, is_active, trigger_type, updated_at')
      .eq('organization_id', organizationId)
      .order('updated_at', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return data.map((w: any) => ({
      id: w.id,
      organizationId: w.organization_id,
      name: w.name,
      isActive: Boolean(w.is_active),
      triggerType: w.trigger_type || 'manual',
      updatedAt: w.updated_at,
    }));
  } catch {
    return [];
  }
}

export async function saveWorkflowGraph(params: {
  organizationId: string;
  workflowId?: string;
  name: string;
  nodes: WorkflowNodeItem[];
  edges: WorkflowEdgeItem[];
}): Promise<{ success: boolean; workflowId?: string; error?: string }> {
  if (!UUID_REGEX.test(params.organizationId)) {
    return { success: false, error: 'Valid organization UUID required.' };
  }
  try {
    const wfId = params.workflowId && UUID_REGEX.test(params.workflowId) ? params.workflowId : undefined;
    const { data: wf, error: wfErr } = await supabase
      .from('workflows')
      .upsert({
        ...(wfId ? { id: wfId } : {}),
        organization_id: params.organizationId,
        name: params.name.trim() || 'Untitled Workflow',
        trigger_type: params.nodes[0]?.type || 'trigger',
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (wfErr || !wf) {
      return { success: false, error: wfErr?.message || 'Failed to save workflow.' };
    }

    await supabase.from('workflow_versions').insert({
      workflow_id: wf.id,
      organization_id: params.organizationId,
      graph_json: { nodes: params.nodes, edges: params.edges },
    });

    return { success: true, workflowId: wf.id };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save workflow graph' };
  }
}

export async function executeWorkflowServer(
  organizationId: string,
  workflowId: string
): Promise<{ success: boolean; status?: string; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('workflow-executor', {
      body: { organizationId, workflowId },
    });
    if (error) return { success: false, error: error.message };
    return { success: true, status: data?.status || 'executed' };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Workflow execution failed' };
  }
}
