import { FaqItem } from '@/components/public/MotionPrimitives';

export interface FeaturePageData {
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  gradient: string;
  accentColor: string;
  intro: string;
  problem: string;
  howItWorks: string[];
  mainFeatures: { title: string; desc: string }[];
  workflowExample: { step: string; detail: string }[];
  benefits: string[];
  integrations: string[];
  securityNote: string;
  faqs: FaqItem[];
  relatedSlugs: string[];
}

export const FEATURE_PAGES: Record<string, FeaturePageData> = {
  'ai-studio': {
    slug: 'ai-studio',
    badge: 'AI & Automation',
    title: 'Gemini-Powered AI Studio & Smart Drafting',
    subtitle: 'Generate on-brand captions, campaign briefs, and customer reply drafts with human-in-the-loop governance.',
    gradient: 'from-[#5B5BF6] via-[#7C3AED] to-[#E83EBC]',
    accentColor: '#5B5BF6',
    intro: 'RIAVRA AI Studio embeds Google Gemini directly into your marketing and operations workspace so teams draft faster without leaving their approval or publishing pipeline.',
    problem: 'Teams waste hours switching between disconnected AI chat tabs and their publishing or CRM tools, with no audit trail or director sign-off.',
    howItWorks: [
      'Select a business unit and campaign context inside Content Studio or Inbox.',
      'Provide a short prompt or customer message to generate structured copy or reply drafts.',
      'Route AI-generated drafts through the Director Approval System before anything goes live.',
    ],
    mainFeatures: [
      { title: 'Context-Aware Captioning', desc: 'Generate platform-tailored copy for Facebook, Instagram, LinkedIn, and YouTube.' },
      { title: 'AI Reply Drafting', desc: 'Draft polite, accurate responses for Google Reviews and Unified Inbox messages.' },
      { title: 'Human-in-the-Loop Gate', desc: 'Every AI-assisted external action can require explicit human or Director approval.' },
      { title: 'Credit & Usage Tracking', desc: 'Transparent AI credit metering per workspace and billing cycle.' },
    ],
    workflowExample: [
      { step: '1. Prompt', detail: 'Marketing executive enters a product launch brief in Content Studio.' },
      { step: '2. Generate', detail: 'AI Studio produces 3 platform-specific post variations.' },
      { step: '3. Approve & Publish', detail: 'Director approves the selected draft and schedules it to connected pages.' },
    ],
    benefits: ['Eliminates context switching', 'Maintains brand consistency across business units', 'Full audit trail of who generated and approved content'],
    integrations: ['Google Gemini', 'Content Studio', 'Unified Inbox', 'Director Approval System'],
    securityNote: 'AI prompts and responses are scoped to your tenant workspace via Supabase RLS and never shared across customer organizations.',
    faqs: [
      { q: 'Does AI Studio publish automatically without review?', a: 'No. By default, AI-generated drafts require human review and can be gated behind Director Approval.' },
      { q: 'Are AI credits tracked per business?', a: 'Yes, AI usage is metered against your active subscription plan.' },
    ],
    relatedSlugs: ['social-publishing', 'approvals', 'content-studio'],
  },
  'social-publishing': {
    slug: 'social-publishing',
    badge: 'Social Media Management',
    title: 'Multi-Channel Social Publishing & Analytics',
    subtitle: 'Connect Facebook Pages, Instagram Business, YouTube, LinkedIn, and Google Business Profile in one command center.',
    gradient: 'from-[#168BFA] via-[#5B5BF6] to-[#12BDEB]',
    accentColor: '#168BFA',
    intro: 'Manage all your brand social channels from a single multi-tenant workspace with real OAuth connections, unit-level account scoping, and live analytics sync.',
    problem: 'Sharing raw social passwords across team members creates security risks, while juggling native platform dashboards makes reporting slow.',
    howItWorks: [
      'Connect social accounts securely via OAuth 2.0 Edge Functions.',
      'Assign each connected page or channel to a specific business unit.',
      'Schedule posts in Social Publishing Studio and sync performance metrics via social-analytics-sync.',
    ],
    mainFeatures: [
      { title: 'OAuth 2.0 Account Linking', desc: 'Secure token exchange via Supabase Edge Functions with zero frontend secrets.' },
      { title: 'Unit-Wise Page Selection', desc: 'Scope Facebook Pages, Instagram accounts, and YouTube channels to specific businesses.' },
      { title: 'Unified Publishing Studio', desc: 'Compose, preview, and schedule posts with optional Director Approval.' },
      { title: 'Comment & Review Inbox', desc: 'Monitor and respond to social comments and Google Reviews centrally.' },
    ],
    workflowExample: [
      { step: '1. Connect', detail: 'Admin links a Facebook Page and Instagram Business account via OAuth.' },
      { step: '2. Compose', detail: 'Team creates a scheduled post in Social Publishing Studio.' },
      { step: '3. Sync', detail: 'Analytics sync pulls reach, engagement, and status updates into the dashboard.' },
    ],
    benefits: ['No shared social passwords', 'Centralized multi-brand calendar', 'Real-time publishing status tracking'],
    integrations: ['Facebook Pages', 'Instagram Business', 'YouTube', 'LinkedIn', 'Google Business Profile'],
    securityNote: 'OAuth tokens are stored server-side and accessed only by authorized Edge Functions.',
    faqs: [
      { q: 'Which social platforms are supported?', a: 'Facebook Pages, Instagram Business, YouTube, LinkedIn, and Google Business Profile.' },
      { q: 'Can different branches have their own social accounts?', a: 'Yes, every connected account is scoped to a business_id.' },
    ],
    relatedSlugs: ['content-studio', 'approvals', 'analytics'],
  },
  'crm': {
    slug: 'crm',
    badge: 'CRM & Sales Management',
    title: 'Multi-Tenant CRM, Leads & Pipeline Management',
    subtitle: 'Capture leads, manage contacts, and track conversions alongside your marketing campaigns.',
    gradient: 'from-[#13B981] via-[#12BDEB] to-[#168BFA]',
    accentColor: '#13B981',
    intro: 'RIAVRA CRM connects your marketing campaigns directly to lead capture and sales follow-ups, giving every business unit a clean pipeline.',
    problem: 'Marketing generates leads in one tool while sales tracks them in spreadsheets, breaking attribution and slowing follow-ups.',
    howItWorks: [
      'Capture leads from campaigns, WhatsApp inquiries, or manual entry.',
      'Assign leads to team members with status stages and follow-up tasks.',
      'Track conversion progress in the CRM Workspace.',
    ],
    mainFeatures: [
      { title: 'Lead & Contact Directory', desc: 'Structured contact records scoped by business unit.' },
      { title: 'Pipeline Stages', desc: 'Track leads from new inquiry to qualified and converted.' },
      { title: 'Task & Follow-up Linking', desc: 'Create follow-up tasks directly from lead records.' },
      { title: 'Campaign Attribution', desc: 'See which campaigns and channels drive new leads.' },
    ],
    workflowExample: [
      { step: '1. Capture', detail: 'A new lead enters from a Meta Ads or WhatsApp campaign.' },
      { step: '2. Assign', detail: 'Sales coordinator assigns the lead and schedules a follow-up task.' },
      { step: '3. Convert', detail: 'Status updates to Converted and reflects in campaign reporting.' },
    ],
    benefits: ['Zero spreadsheet silos', 'Clear lead ownership', 'Tight marketing-to-sales alignment'],
    integrations: ['Campaigns', 'WhatsApp Automation', 'Tasks Module', 'Analytics'],
    securityNote: 'Strict tenant isolation ensures each business unit only sees its own leads and contacts.',
    faqs: [
      { q: 'Is CRM data isolated per business?', a: 'Yes, all CRM tables enforce business_id scoping and Supabase RLS.' },
    ],
    relatedSlugs: ['campaigns', 'tasks', 'automation-builder'],
  },
  'approvals': {
    slug: 'approvals',
    badge: 'Director Approval System',
    title: 'Central Director Approval & Governance Engine',
    subtitle: 'Ensure every campaign, social post, and sensitive action is reviewed and signed off before execution.',
    gradient: 'from-[#7C3AED] via-[#5B5BF6] to-[#168BFA]',
    accentColor: '#7C3AED',
    intro: 'The Director Approval System gives leadership a dedicated workspace to approve, reject, or request revisions on queued campaigns and social posts.',
    problem: 'Unapproved posts or budget changes can damage brand reputation or cause compliance issues when teams publish directly.',
    howItWorks: [
      'Team members submit content or campaign changes for approval.',
      'The director-approval-engine Edge Function routes items to authorized Directors.',
      'Directors review, comment, and approve or reject in one click; reminders are sent via approval-reminder-engine.',
    ],
    mainFeatures: [
      { title: 'Dedicated Approval Workspace', desc: 'Filter pending, approved, and rejected items across business units.' },
      { title: 'Automated Reminders', desc: 'Configurable escalation and reminder notifications for pending approvals.' },
      { title: 'Audit Logging', desc: 'Immutable record of every approval decision and timestamp.' },
      { title: 'Publishing Gate', desc: 'Approved items flow directly to Social Publishing Studio.' },
    ],
    workflowExample: [
      { step: '1. Submit', detail: 'Content creator submits a scheduled Instagram post for review.' },
      { step: '2. Notify', detail: 'Director receives an approval notification.' },
      { step: '3. Sign-Off', detail: 'Director clicks Approve, unlocking scheduled publishing.' },
    ],
    benefits: ['100% brand & compliance control', 'Faster turnaround with reminders', 'Complete auditability'],
    integrations: ['Social Publishing', 'Campaigns', 'Notifications', 'Audit Logs'],
    securityNote: 'Only users with Director or Super Admin roles can execute approval state transitions.',
    faqs: [
      { q: 'Can Directors manage approvals for multiple business units?', a: 'Yes, authorized Directors can review items across all assigned units.' },
    ],
    relatedSlugs: ['social-publishing', 'campaigns', 'ai-studio'],
  },
};

export interface SolutionPageData {
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  gradient: string;
  challenges: string[];
  workflows: string[];
  howRiavraHelps: string;
  modules: string[];
  benefits: string[];
  faqs: FaqItem[];
}

export const SOLUTION_PAGES: Record<string, SolutionPageData> = {
  businesses: {
    slug: 'businesses',
    badge: 'Business Automation',
    title: 'Unified Operations for Growing Businesses',
    subtitle: 'Replace fragmented tools with one multi-tenant cloud for marketing, CRM, approvals, and team tasks.',
    gradient: 'from-[#5B5BF6] to-[#168BFA]',
    challenges: ['Disconnected tools for social, CRM, and tasks', 'No central visibility for leadership', 'Manual approval bottlenecks'],
    workflows: ['Lead capture -> CRM assignment -> Follow-up task', 'Content draft -> Director approval -> Scheduled publish'],
    howRiavraHelps: 'RIAVRA brings every operational workflow into one role-based workspace with clear tenant isolation.',
    modules: ['CRM & Sales', 'Social Publishing', 'Director Approvals', 'Tasks & Calendar', 'Analytics'],
    benefits: ['Lower tool sprawl', 'Faster team execution', 'Full leadership visibility'],
    faqs: [{ q: 'Can we manage multiple branches?', a: 'Yes, RIAVRA supports multi-business unit scoping out of the box.' }],
  },
  marketing: {
    slug: 'marketing',
    badge: 'Marketing Automation',
    title: 'End-to-End Marketing & Campaign Orchestration',
    subtitle: 'Plan campaigns, generate AI copy, get Director sign-off, and publish across channels.',
    gradient: 'from-[#E83EBC] to-[#5B5BF6]',
    challenges: ['Slow content review cycles', 'Inconsistent posting schedules', 'Fragmented analytics'],
    workflows: ['Campaign brief -> AI Studio copy -> Director Approval -> Multi-channel publish'],
    howRiavraHelps: 'Combines Content Studio, Social Publishing, Meta Ads tracking, and Google Analytics in one place.',
    modules: ['Campaigns', 'Content Studio', 'AI Studio', 'Social Publishing', 'Google Analytics'],
    benefits: ['Consistent brand voice', 'Zero unapproved posts', 'Unified campaign reporting'],
    faqs: [{ q: 'Does it support offline campaigns too?', a: 'Yes, RIAVRA includes modules for Camps, Hoardings, and Newspaper Ads.' }],
  },
  healthcare: {
    slug: 'healthcare',
    badge: 'Healthcare',
    title: 'Multi-Branch Marketing & Patient Outreach for Healthcare',
    subtitle: 'Coordinate hospital, clinic, and health camp campaigns with strict Director approval governance.',
    gradient: 'from-[#13B981] to-[#12BDEB]',
    challenges: ['Managing multiple clinic branches', 'Strict medical & brand approval requirements', 'Tracking health camps and local reviews'],
    workflows: ['Branch campaign -> Medical Director approval -> Social & Google Business publish'],
    howRiavraHelps: 'Built-in multi-unit isolation, Google Reviews monitoring, Health Camps tracking, and Director Approval gates.',
    modules: ['Director Approvals', 'Google Reviews', 'Camps Module', 'Social Publishing', 'CRM'],
    benefits: ['Compliant multi-branch publishing', 'Centralized patient review responses', 'Clear branch-level reporting'],
    faqs: [{ q: 'Can each clinic branch have its own social accounts?', a: 'Yes, accounts are scoped per business unit.' }],
  },
  agencies: {
    slug: 'agencies',
    badge: 'Digital Marketing Agencies',
    title: 'Multi-Client Command Center for Agencies',
    subtitle: 'Manage client workspaces, approvals, and social publishing without mixing client data.',
    gradient: 'from-[#F59E0B] to-[#E83EBC]',
    challenges: ['Client data mixing', 'Chasing client approvals over email', 'Manual monthly reporting'],
    workflows: ['Client workspace -> Draft posts -> Approval link -> Scheduled publish & report'],
    howRiavraHelps: 'True multi-tenant workspace isolation with dedicated approval queues and analytics.',
    modules: ['Multi-Business Switcher', 'Social Publishing', 'Director Approvals', 'Reports'],
    benefits: ['Clean client separation', 'Faster sign-offs', 'Centralized agency operations'],
    faqs: [{ q: 'Are client workspaces isolated?', a: 'Yes, every workspace is isolated at the database level via RLS.' }],
  },
};
