import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Play, Save, Workflow, Zap, Bot, MessageSquare, Globe, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  WorkflowNodeItem,
  WorkflowEdgeItem,
  saveWorkflowGraph,
  executeWorkflowServer,
} from '@/services/saas/workflowService';

const DEFAULT_NODES: WorkflowNodeItem[] = [
  {
    id: 'node-1',
    type: 'trigger',
    label: 'New Lead / Review Trigger',
    config: { event: 'lead.created' },
    position: { x: 40, y: 80 },
  },
  {
    id: 'node-2',
    type: 'ai_gemini',
    label: 'Gemini AI Personalizer',
    config: { model: 'gemini-2.5-flash' },
    position: { x: 300, y: 80 },
  },
  {
    id: 'node-3',
    type: 'whatsapp',
    label: 'Send WhatsApp Cloud Reply',
    config: { template: 'welcome_followup' },
    position: { x: 560, y: 80 },
  },
];

const DEFAULT_EDGES: WorkflowEdgeItem[] = [
  { id: 'e1-2', source: 'node-1', target: 'node-2' },
  { id: 'e2-3', source: 'node-2', target: 'node-3' },
];

export const WorkflowBuilderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const orgId = user?.organizationId || '';

  const [workflowName, setWorkflowName] = useState(id && id !== 'new' ? `Workflow ${id.slice(0, 8)}` : 'Lead Welcome Automation');
  const [nodes, setNodes] = useState<WorkflowNodeItem[]>(DEFAULT_NODES);
  const [edges, setEdges] = useState<WorkflowEdgeItem[]>(DEFAULT_EDGES);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-1');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  const handleAddNode = (type: WorkflowNodeItem['type']) => {
    const newId = `node-${nodes.length + 1}-${Date.now().toString().slice(-3)}`;
    const prev = nodes[nodes.length - 1];
    const newNode: WorkflowNodeItem = {
      id: newId,
      type,
      label:
        type === 'ai_gemini'
          ? 'Gemini AI Step'
          : type === 'whatsapp'
          ? 'WhatsApp Action'
          : type === 'webhook'
          ? 'Outbound HTTPS Webhook'
          : 'Condition Branch',
      config: type === 'webhook' ? { url: 'https://api.example.com/hook' } : {},
      position: { x: (nodes.length % 4) * 240 + 40, y: Math.floor(nodes.length / 4) * 140 + 80 },
    };
    setNodes((curr) => [...curr, newNode]);
    if (prev) {
      setEdges((curr) => [...curr, { id: `e-${prev.id}-${newId}`, source: prev.id, target: newId }]);
    }
    setSelectedNodeId(newId);
  };

  const handleSave = async () => {
    setStatusMsg(null);
    setSaving(true);
    const res = await saveWorkflowGraph({
      organizationId: orgId,
      workflowId: id !== 'new' ? id : undefined,
      name: workflowName,
      nodes,
      edges,
    });
    setSaving(false);
    setStatusMsg(
      res.success
        ? { type: 'ok', text: `Workflow saved (${res.workflowId}).` }
        : { type: 'err', text: res.error || 'Could not save workflow.' }
    );
  };

  const handleExecute = async () => {
    setStatusMsg(null);
    const res = await executeWorkflowServer(orgId, id || 'new');
    setStatusMsg(
      res.success
        ? { type: 'ok', text: `Execution status: ${res.status}` }
        : { type: 'err', text: res.error || 'Workflow executor Edge Function not configured yet.' }
    );
  };

  const nodeIcon = (type: WorkflowNodeItem['type']) => {
    switch (type) {
      case 'trigger':
        return <Zap className="w-4 h-4 text-amber-500" />;
      case 'ai_gemini':
        return <Bot className="w-4 h-4 text-[#5B5BF6]" />;
      case 'whatsapp':
        return <MessageSquare className="w-4 h-4 text-emerald-600" />;
      case 'webhook':
        return <Globe className="w-4 h-4 text-sky-600" />;
      default:
        return <Workflow className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <PageContainer
      title="Automation Cloud Visual Builder"
      subtitle="Design multi-step triggers, Gemini AI steps, and SSRF-protected webhooks"
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/automation"
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#5B5BF6]" /> {saving ? 'Saving...' : 'Save Graph'}
          </button>
          <button
            type="button"
            onClick={handleExecute}
            className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Run Test
          </button>
        </div>
      }
    >
      {statusMsg && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {statusMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <input
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="text-sm font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200"
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => handleAddNode('ai_gemini')} className="px-2.5 py-1.5 rounded-lg bg-[#EEF0FF] text-[#5B5BF6] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                <Plus className="w-3 h-3" /> Gemini AI
              </button>
              <button type="button" onClick={() => handleAddNode('whatsapp')} className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                <Plus className="w-3 h-3" /> WhatsApp
              </button>
              <button type="button" onClick={() => handleAddNode('webhook')} className="px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                <Plus className="w-3 h-3" /> Webhook
              </button>
            </div>
          </div>

          <div className="min-h-[320px] rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 flex flex-wrap items-center gap-4">
            {nodes.map((node, idx) => (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`p-4 rounded-2xl bg-white border text-left w-52 shadow-xs transition-all cursor-pointer ${
                    selectedNodeId === node.id ? 'border-[#5B5BF6] ring-2 ring-[#5B5BF6]/20' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    {nodeIcon(node.type)}
                    <span className="text-[11px] font-bold uppercase text-slate-400">{node.type}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">{node.label}</div>
                </button>
                {idx < nodes.length - 1 && <span className="text-slate-400 font-bold">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 h-fit">
          <h3 className="text-sm font-bold text-slate-900">Node Inspector</h3>
          {selectedNode ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Step Label</label>
                <input
                  type="text"
                  value={selectedNode.label}
                  onChange={(e) =>
                    setNodes((curr) =>
                      curr.map((n) => (n.id === selectedNode.id ? { ...n, label: e.target.value } : n))
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="text-[11px] text-slate-500">
                Type: <span className="font-mono font-bold text-slate-800">{selectedNode.type}</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Connected edges: {edges.filter((e) => e.source === selectedNode.id || e.target === selectedNode.id).length}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Select a node to inspect its configuration.</p>
          )}
        </div>
      </div>
    </PageContainer>
  );
};
