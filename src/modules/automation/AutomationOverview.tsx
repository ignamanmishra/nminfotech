import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import {
  Workflow,
  Play,
  Pause,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';

interface WorkflowRow {
  id: string;
  name: string;
  description?: string;
  trigger_type: string;
  is_active: boolean;
  version: number;
  updated_at: string;
}

interface ExecutionRow {
  id: string;
  workflow_id: string;
  trigger_event: string;
  status: string;
  started_at: string;
  error_details?: string;
}

export const AutomationOverview: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const orgId = user?.organizationId || '';

  const [workflows, setWorkflows] = useState<WorkflowRow[]>([]);
  const [executions, setExecutions] = useState<ExecutionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAutomationData = useCallback(async () => {
    if (!orgId || orgId === 'master-nm-infotech') {
      setWorkflows([]);
      setExecutions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const [wfRes, exRes] = await Promise.all([
        supabase
          .from('workflows')
          .select('id, name, description, trigger_type, is_active, version, updated_at')
          .eq('organization_id', orgId)
          .order('updated_at', { ascending: false }),
        supabase
          .from('workflow_executions')
          .select('id, workflow_id, trigger_event, status, started_at, error_details')
          .eq('organization_id', orgId)
          .order('started_at', { ascending: false })
          .limit(20),
      ]);

      if (wfRes.error) {
        setErrorMsg(wfRes.error.message);
      } else {
        setWorkflows((wfRes.data as WorkflowRow[]) || []);
      }
      if (!exRes.error) {
        setExecutions((exRes.data as ExecutionRow[]) || []);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load workflows.');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadAutomationData();
  }, [loadAutomationData]);

  const handleToggleWorkflow = async (wf: WorkflowRow) => {
    const next = !wf.is_active;
    const { error } = await supabase
      .from('workflows')
      .update({ is_active: next, updated_at: new Date().toISOString() })
      .eq('id', wf.id)
      .eq('organization_id', orgId);

    if (!error) {
      setWorkflows((prev) => prev.map((w) => (w.id === wf.id ? { ...w, is_active: next } : w)));
    } else {
      setErrorMsg(error.message);
    }
  };

  const activeCount = workflows.filter((w) => w.is_active).length;
  const failedRuns = executions.filter((e) => e.status === 'FAILED').length;

  return (
    <PageContainer
      title="Automation Cloud"
      subtitle="Workflow overview, execution history, triggers & durable backend orchestration"
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/whatsapp')}>
            <MessageSquare className="w-3.5 h-3.5" />
            <span>WhatsApp Automation</span>
          </Button>
          <Button variant="primary" size="sm" onClick={loadAutomationData} isLoading={loading}>
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
        </div>
      }
    >
      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">Active Workflows</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{activeCount}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{workflows.length} total saved</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center">
            <Workflow className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">Recent Executions</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{executions.length}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Persisted in Supabase</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">Failed Runs</div>
            <div className="text-2xl font-bold text-rose-600 mt-1">{failedRuns}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Requires attention</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          {errorMsg}
        </div>
      )}

      {/* Visual Builder Phase Notice */}
      <div className="p-4 rounded-2xl bg-[#EEF0FF] border border-[#5B5BF6]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-700">
          <span className="font-bold text-[#4A47E0]">Visual Workflow Canvas (@xyflow/react):</span>{' '}
          Scheduled for Phase 11 with durable server-side execution, SSRF-safe HTTP nodes, and human approval gates.
        </div>
        <Badge variant="default" className="text-[11px] self-start sm:self-center">
          Phase 11 Roadmap
        </Badge>
      </div>

      {/* Workflows Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Organization Workflows</h3>
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading workflows...</div>
        ) : workflows.length === 0 ? (
          <div className="py-10 border border-dashed border-slate-200 rounded-xl text-center space-y-1">
            <Clock className="w-6 h-6 text-slate-300 mx-auto" />
            <div className="text-xs font-bold text-slate-700">No Workflows Created Yet</div>
            <p className="text-[11px] text-slate-400">
              Organization workflows persisted in Supabase will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {workflows.map((wf) => (
              <div key={wf.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{wf.name}</div>
                  <div className="text-[11px] text-slate-500">
                    Trigger: {wf.trigger_type} • v{wf.version}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleWorkflow(wf)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                    wf.is_active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {wf.is_active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{wf.is_active ? 'Active' : 'Paused'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
};
