import { Workflow, WorkflowExecution } from '@/types/saas';

export interface AppDefinition {
  id: string;
  name: string;
  category: string;
  iconName: string;
  color: string;
  triggers: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  actions: Array<{
    id: string;
    name: string;
    description: string;
  }>;
}

export const AVAILABLE_AUTOMATION_APPS: AppDefinition[] = [
  {
    id: 'google_business',
    name: 'Google My Business',
    category: 'Google',
    iconName: 'MapPin',
    color: '#4285F4',
    triggers: [
      { id: 'new_review', name: 'New Review', description: 'Triggers when a new review is submitted for a specific location.' },
      { id: 'new_review_multi', name: 'New Review Multi Location', description: 'Triggers when a new review is submitted for any of the selected locations.' },
      { id: 'new_post', name: 'New Post', description: 'Triggers when a new post or update is published on GMB.' },
    ],
    actions: [
      { id: 'reply_to_review', name: 'Reply to Review', description: 'Publishes an official owner response to a Google review.' },
      { id: 'create_gmb_post', name: 'Create GMB Post', description: 'Publishes a new update or event on Google Business Profile.' },
    ],
  },
  {
    id: 'meta_ads',
    name: 'Meta Ads Manager',
    category: 'Advertising',
    iconName: 'TrendingUp',
    color: '#0668E1',
    triggers: [
      { id: 'new_ad_lead', name: 'New Ad Lead Generated', description: 'Triggers when a patient fills an instant lead form or clicks to WhatsApp.' },
      { id: 'budget_threshold', name: 'Daily Budget Alert', description: 'Triggers when ad spend reaches 90% of configured daily limit.' },
    ],
    actions: [
      { id: 'pause_ad_set', name: 'Pause Ad Set', description: 'Pauses underperforming ad creative or exhausted campaign.' },
      { id: 'sync_ad_insights', name: 'Sync Ad Metrics', description: 'Fetches latest impressions, CPL, and clicks into command center.' },
    ],
  },
  {
    id: 'whatsapp_cloud',
    name: 'WhatsApp Business API',
    category: 'Messaging',
    iconName: 'MessageSquare',
    color: '#25D366',
    triggers: [
      { id: 'incoming_chat', name: 'New Patient Message', description: 'Triggers on incoming customer WhatsApp message or keyword enquiry.' },
    ],
    actions: [
      { id: 'send_template_msg', name: 'Send Template Message', description: 'Dispatches pre-approved appointment or feedback template.' },
      { id: 'send_text_reply', name: 'Send Custom Reply', description: 'Sends verified reply text from front-desk or AI assistant.' },
    ],
  },
  {
    id: 'claude_ai',
    name: 'AI Marketing Studio (Claude)',
    category: 'AI Tools',
    iconName: 'Sparkles',
    color: '#D97706',
    triggers: [],
    actions: [
      { id: 'generate_review_reply', name: 'Generate AI Review Reply', description: 'Drafts human-quality response adhering to sentiment, tone and keywords.' },
      { id: 'generate_social_caption', name: 'Generate Social Caption', description: 'Creates engaging post caption with hashtags in Hindi and English.' },
    ],
  },
  {
    id: 'webhooks',
    name: 'Custom Webhooks',
    category: 'Integrations',
    iconName: 'Webhook',
    color: '#7065F0',
    triggers: [
      { id: 'catch_hook', name: 'Catch Inbound Webhook', description: 'Triggers when an external HTTP POST request is received on your dedicated URL.' },
    ],
    actions: [
      { id: 'dispatch_http_post', name: 'Dispatch HTTP POST', description: 'Sends structured JSON payload to any external API or webhook endpoint.' },
    ],
  },
  {
    id: 'schedule_timer',
    name: 'Schedule / Cron Timer',
    category: 'Core',
    iconName: 'Clock',
    color: '#10B981',
    triggers: [
      { id: 'daily_trigger', name: 'Daily at Specified Time', description: 'Runs every day at a configured hour (e.g., 09:00 AM IST).' },
      { id: 'weekly_trigger', name: 'Weekly Schedule', description: 'Runs once per week on specified days (e.g., Monday morning).' },
    ],
    actions: [],
  },
];

export const INITIAL_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-gmb-review-bot',
    organizationId: 'org-sbh-master',
    businessId: 'all',
    name: 'Google 5-Star Review Auto-Responder & Escalation',
    description: 'Instantly drafts AI reply for 4-5 star reviews; routes 1-3 star negative reviews for management escalation with Removal Protection.',
    triggerType: 'GOOGLE_REVIEW',
    isActive: true,
    version: 1,
    nodes: [
      {
        id: 'node-1',
        type: 'trigger',
        label: '1. Google My Business — New Review',
        position: { x: 250, y: 50 },
        data: {
          appId: 'google_business',
          appName: 'Google My Business',
          eventType: 'new_review_multi',
          eventDescription: 'When any customer leaves a Google review',
          config: { locationIds: ['all'] },
        },
      },
      {
        id: 'node-2',
        type: 'condition',
        label: '2. Check Star Rating (>= 4 Stars)',
        position: { x: 250, y: 180 },
        data: {
          appId: 'condition',
          appName: 'Conditional Filter',
          eventType: 'star_filter',
          eventDescription: 'If star rating is 4 or 5',
          config: { operator: 'greater_or_equal', value: 4 },
        },
      },
      {
        id: 'node-3',
        type: 'action',
        label: '3. Claude AI — Draft & Publish Verified Reply',
        position: { x: 100, y: 320 },
        data: {
          appId: 'claude_ai',
          appName: 'AI Marketing Studio',
          eventType: 'generate_review_reply',
          eventDescription: 'Draft tailored response in Professional tone and post to Google',
          config: { tone: 'Professional', length: 'Medium', autoPublish: true },
        },
      },
      {
        id: 'node-4',
        type: 'action',
        label: '4. WhatsApp Alert — Negative Review Escalation',
        position: { x: 420, y: 320 },
        data: {
          appId: 'whatsapp_cloud',
          appName: 'WhatsApp Business API',
          eventType: 'send_template_msg',
          eventDescription: 'Send instant critical alert to Patient Relations Desk with Google Removal Shield',
          config: { recipient: '+919876543210', template: 'negative_review_alert' },
        },
      },
    ],
    edges: [
      { id: 'edge-1-2', source: 'node-1', target: 'node-2' },
      { id: 'edge-2-3', source: 'node-2', target: 'node-3', label: 'Positive (4-5 ★)' },
      { id: 'edge-2-4', source: 'node-2', target: 'node-4', label: 'Negative (1-3 ★)' },
    ],
    lastExecutedAt: '2026-11-28T18:45:00.000Z',
    createdAt: '2026-11-15T10:00:00.000Z',
    updatedAt: '2026-11-28T18:45:00.000Z',
  },
  {
    id: 'wf-meta-lead-whatsapp',
    organizationId: 'org-sbh-master',
    businessId: 'sbh-women',
    name: 'Meta Ads WhatsApp Lead Instant Welcome & Doctor OPD Link',
    description: 'When patient clicks Meta Ad to WhatsApp, automatically send verified hospital greeting, doctor schedule and booking confirmation link.',
    triggerType: 'META_AD_LEAD',
    isActive: true,
    version: 1,
    nodes: [
      {
        id: 'node-1',
        type: 'trigger',
        label: '1. Meta Ads — New Patient Lead',
        position: { x: 250, y: 50 },
        data: {
          appId: 'meta_ads',
          appName: 'Meta Ads Manager',
          eventType: 'new_ad_lead',
          eventDescription: 'When patient inquires from active Meta Ad campaign',
          config: { adAccountId: 'act_1457917466299916' },
        },
      },
      {
        id: 'node-2',
        type: 'action',
        label: '2. WhatsApp — Send Instant OPD Consultation Link',
        position: { x: 250, y: 200 },
        data: {
          appId: 'whatsapp_cloud',
          appName: 'WhatsApp Business API',
          eventType: 'send_template_msg',
          eventDescription: 'Send hospital welcome message and senior doctor consultation slots',
          config: { template: 'lead_instant_welcome' },
        },
      },
    ],
    edges: [{ id: 'edge-1-2', source: 'node-1', target: 'node-2' }],
    lastExecutedAt: '2026-11-28T16:20:00.000Z',
    createdAt: '2026-11-18T12:00:00.000Z',
    updatedAt: '2026-11-28T16:20:00.000Z',
  },
];

export const INITIAL_EXECUTIONS: WorkflowExecution[] = [
  {
    id: 'exec-101',
    workflowId: 'wf-gmb-review-bot',
    workflowName: 'Google 5-Star Review Auto-Responder & Escalation',
    organizationId: 'org-sbh-master',
    triggerEvent: 'Google Review received from Rohit Keshri (5 Stars)',
    status: 'SUCCESS',
    startedAt: '2026-11-27T10:30:00.000Z',
    completedAt: '2026-11-27T10:30:02.450Z',
    durationMs: 2450,
    steps: [
      { nodeId: 'node-1', nodeLabel: 'Trigger: GMB Review Inbound', status: 'SUCCESS', output: { rating: 5, author: 'Rohit Keshri' } },
      { nodeId: 'node-2', nodeLabel: 'Condition: Star >= 4 (True)', status: 'SUCCESS', output: { branch: 'Positive' } },
      { nodeId: 'node-3', nodeLabel: 'Action: Claude AI Reply Published', status: 'SUCCESS', output: { replyId: 'reply-101', textLength: 142 } },
    ],
  },
  {
    id: 'exec-102',
    workflowId: 'wf-meta-lead-whatsapp',
    workflowName: 'Meta Ads WhatsApp Lead Instant Welcome & Doctor OPD Link',
    organizationId: 'org-sbh-master',
    triggerEvent: 'Meta Ad Lead: Christmas Offer Skin Package (Ad ID: 120253074027580695)',
    status: 'SUCCESS',
    startedAt: '2026-11-28T16:20:00.000Z',
    completedAt: '2026-11-28T16:20:01.820Z',
    durationMs: 1820,
    steps: [
      { nodeId: 'node-1', nodeLabel: 'Trigger: Meta Click-to-WhatsApp Lead', status: 'SUCCESS', output: { campaign: 'New Year - Christmas Offer Skin Package' } },
      { nodeId: 'node-2', nodeLabel: 'Action: WhatsApp Welcome Dispatched', status: 'SUCCESS', output: { messageId: 'wa-msg-847291', status: 'DELIVERED' } },
    ],
  },
];

const STORAGE_KEY_WF = 'sbh_saas_workflows';
const STORAGE_KEY_EXEC = 'sbh_saas_workflow_executions';

export function getWorkflows(): Workflow[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_WF);
    if (saved) return JSON.parse(saved);
  } catch {
    // fallback
  }
  return INITIAL_WORKFLOWS;
}

export function saveWorkflows(wfs: Workflow[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_WF, JSON.stringify(wfs));
  } catch {
    // ignore
  }
}

export function toggleWorkflowActive(workflowId: string): Workflow[] {
  const current = getWorkflows();
  const updated = current.map((w) =>
    w.id === workflowId ? { ...w, isActive: !w.isActive, updatedAt: new Date().toISOString() } : w
  );
  saveWorkflows(updated);
  return updated;
}

export function getWorkflowExecutions(): WorkflowExecution[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_EXEC);
    if (saved) return JSON.parse(saved);
  } catch {
    // fallback
  }
  return INITIAL_EXECUTIONS;
}

export function recordExecution(execution: WorkflowExecution): WorkflowExecution[] {
  const all = getWorkflowExecutions();
  const updated = [execution, ...all];
  try {
    localStorage.setItem(STORAGE_KEY_EXEC, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}
