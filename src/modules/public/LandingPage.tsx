import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Share2,
  Users,
  ShieldCheck,
  Megaphone,
  Workflow,
  ChevronRight,
  Lock,
  Layers,
  Zap,
  Globe,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { ScrollReveal, GradientOrb, FaqAccordion } from '@/components/public/MotionPrimitives';
import { usePageMeta } from '@/components/public/usePageMeta';
import { DEFAULT_SAAS_PLANS, fetchPlans } from '@/services/saas/plansService';
import { Plan } from '@/types/saas';

const CAPABILITIES = [
  {
    title: 'AI Studio & Smart Drafting',
    desc: 'Generate platform-specific social captions, campaign briefs, and review reply drafts powered by Google Gemini with human approval gates.',
    to: '/features/ai-studio',
    icon: Sparkles,
    gradient: 'from-[#5B5BF6] to-[#E83EBC]',
    tint: 'bg-[#EEF0FF] text-[#5B5BF6]',
  },
  {
    title: 'Social Media Management',
    desc: 'Connect Facebook Pages, Instagram Business, YouTube, LinkedIn, and Google Business Profile via OAuth 2.0 and publish from one studio.',
    to: '/features/social-publishing',
    icon: Share2,
    gradient: 'from-[#168BFA] to-[#12BDEB]',
    tint: 'bg-[#E0F2FE] text-[#168BFA]',
  },
  {
    title: 'CRM & Sales Pipeline',
    desc: 'Capture leads from campaigns, manage contacts, assign follow-up tasks, and track conversions per business unit.',
    to: '/features/crm',
    icon: Users,
    gradient: 'from-[#13B981] to-[#12BDEB]',
    tint: 'bg-[#ECFDF5] text-[#13B981]',
  },
  {
    title: 'Director Approval System',
    desc: 'Route sensitive campaigns, social posts, and AI drafts through multi-level Director sign-off with automated reminders and audit logs.',
    to: '/features/approvals',
    icon: ShieldCheck,
    gradient: 'from-[#7C3AED] to-[#5B5BF6]',
    tint: 'bg-[#F3E8FF] text-[#7C3AED]',
  },
  {
    title: 'Campaign & Offline Tracking',
    desc: 'Coordinate digital campaigns alongside Meta Ads, Health Camps, Hoardings, and Newspaper Ads in one unified calendar.',
    to: '/features/campaigns',
    icon: Megaphone,
    gradient: 'from-[#F59E0B] to-[#E83EBC]',
    tint: 'bg-[#FEF3C7] text-[#F59E0B]',
  },
  {
    title: 'Workflow & Automation Builder',
    desc: 'Build event-driven rules, WhatsApp automation triggers, and task routing across departments without code.',
    to: '/features/automation-builder',
    icon: Workflow,
    gradient: 'from-[#12BDEB] to-[#5B5BF6]',
    tint: 'bg-[#E0F7FA] text-[#12BDEB]',
  },
];

const INTEGRATIONS = [
  'Facebook Pages',
  'Instagram Business',
  'YouTube',
  'LinkedIn',
  'Google Business Profile',
  'Google Analytics',
  'Google Search Console',
  'Google Gemini AI',
  'WhatsApp Business',
];

const HOME_FAQS = [
  {
    q: 'What is RIAVRA Automation Cloud?',
    a: 'RIAVRA Automation Cloud is an independent multi-tenant SaaS platform that unifies AI-assisted content creation, social media publishing, CRM lead management, campaign tracking, and Director approval workflows in one workspace.',
  },
  {
    q: 'How does multi-tenant isolation work?',
    a: 'Every organization and business unit is isolated at the database layer using PostgreSQL Row Level Security (RLS) and business_id scoping. Users only access workspaces they are explicitly authorized for.',
  },
  {
    q: 'Does RIAVRA publish AI content automatically?',
    a: 'No. RIAVRA enforces human-in-the-loop governance: AI-generated drafts and sensitive campaign actions can be routed through the Director Approval System before publishing.',
  },
  {
    q: 'Can we manage multiple branches or client accounts?',
    a: 'Yes. You can switch between business units from the top bar, with each unit maintaining its own connected social accounts, CRM leads, tasks, and analytics.',
  },
];

export const LandingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'publishing' | 'approvals' | 'crm'>('publishing');
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_SAAS_PLANS);

  useEffect(() => {
    fetchPlans().then((rows) => {
      if (Array.isArray(rows) && rows.length > 0) setPlans(rows);
    });
  }, []);

  usePageMeta({
    title: 'RIAVRA Automation Cloud — AI Marketing, CRM & Approval Platform',
    description: 'Multi-tenant SaaS platform unifying AI Studio, social media publishing, CRM pipelines, and Director approval workflows.',
    canonicalPath: '/',
  });

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#0B1026] to-[#7C3AED] text-white pt-20 pb-28">
        <GradientOrb className="w-96 h-96 bg-[#5B5BF6] -top-20 -left-20" />
        <GradientOrb className="w-80 h-80 bg-[#12BDEB] bottom-0 right-0" />
        <GradientOrb className="w-64 h-64 bg-[#E83EBC] top-24 right-1/4 opacity-20" />

        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center riavra-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[13px] font-semibold text-indigo-100 mb-6">
              <Sparkles className="w-4 h-4 text-[#12BDEB]" />
              <span>Multi-Tenant Marketing, CRM &amp; AI Operations Cloud</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-tight leading-[1.08] mb-6">
              Run Every Campaign, Channel &amp; Approval in{' '}
              <span className="bg-gradient-to-r from-[#12BDEB] via-[#5B5BF6] to-[#E83EBC] bg-clip-text text-transparent riavra-animated-gradient">
                One Intelligent Cloud
              </span>
            </h1>

            <p className="text-[17px] sm:text-[19px] text-indigo-100/85 leading-relaxed mb-10 max-w-2xl mx-auto">
              RIAVRA Automation Cloud brings together AI-assisted content creation, OAuth social publishing, CRM lead pipelines, and Director sign-off workflows—built for teams that need speed without sacrificing governance.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto h-12 px-7 rounded-2xl bg-gradient-to-r from-[#5B5BF6] via-[#168BFA] to-[#12BDEB] text-white font-bold text-[15px] shadow-xl shadow-[#5B5BF6]/30 hover:shadow-2xl hover:-translate-y-0.5 inline-flex items-center justify-center gap-2 transition-all"
              >
                <span>Get Started Free</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto h-12 px-7 rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 text-white font-bold text-[15px] hover:bg-white/20 inline-flex items-center justify-center gap-2 transition-all"
              >
                <span>Book a Demo</span>
              </Link>
            </div>
          </div>

          {/* Interactive Application Preview */}
          <ScrollReveal delay={150} className="mt-16">
            <div className="rounded-3xl border border-white/15 bg-white/10 backdrop-blur-xl p-3 sm:p-5 shadow-2xl">
              <div className="rounded-2xl bg-[#F6F7FB] text-[#0F172A] overflow-hidden border border-[#E6E8F0]">
                {/* Mockup Topbar */}
                <div className="px-5 py-3.5 bg-white border-b border-[#E6E8F0] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
                    <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                    <span className="w-3 h-3 rounded-full bg-[#13B981]" />
                    <span className="ml-3 text-[12px] font-bold text-[#5B647A]">RIAVRA Command Center</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#F6F7FB] p-1 rounded-xl border border-[#E6E8F0]">
                    {(['publishing', 'approvals', 'crm'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className={`px-3 py-1 rounded-lg text-[12px] font-bold capitalize cursor-pointer transition-all ${
                          activeTab === tab ? 'bg-[#5B5BF6] text-white shadow-xs' : 'text-[#5B647A] hover:text-[#0F172A]'
                        }`}
                      >
                        {tab === 'crm' ? 'CRM Pipeline' : tab === 'approvals' ? 'Director Approvals' : 'Social Studio'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mockup Body */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-[#E6E8F0] shadow-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B647A]">Active Workspace</p>
                    <p className="text-[18px] font-bold text-[#0F172A] mt-1">
                      {activeTab === 'publishing' ? 'Multi-Channel Queue' : activeTab === 'approvals' ? 'Director Sign-Off' : 'Lead Pipeline'}
                    </p>
                    <p className="text-[13px] text-[#5B647A] mt-1">
                      {activeTab === 'publishing'
                        ? 'Schedule posts across Facebook, Instagram, YouTube & LinkedIn.'
                        : activeTab === 'approvals'
                          ? 'Review, approve, or request revisions with full audit logs.'
                          : 'Track incoming campaign leads and assign follow-up tasks.'}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#EEF0FF] to-white border border-[#5B5BF6]/20">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B5BF6]">Governance Status</p>
                    <p className="text-[18px] font-bold text-[#0F172A] mt-1">RLS &amp; OAuth 2.0 Active</p>
                    <p className="text-[13px] text-[#5B647A] mt-1">Tenant-isolated data with server-side Edge Function token exchange.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-white border border-[#13B981]/20">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#13B981]">AI Assistance</p>
                    <p className="text-[18px] font-bold text-[#0F172A] mt-1">Human-in-the-Loop</p>
                    <p className="text-[13px] text-[#5B647A] mt-1">Gemini-drafted copy &amp; replies gated behind team review.</p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-24 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EEF0FF] text-[#5B5BF6] text-[12px] font-bold uppercase tracking-wider mb-3">
            Platform Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            Everything Your Marketing &amp; Operations Teams Need
          </h2>
          <p className="text-[16px] text-[#5B647A] mt-3 leading-relaxed">
            Built on a unified multi-tenant architecture so every department works from the same source of truth.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <ScrollReveal key={cap.to} delay={idx * 70}>
                <Link
                  to={cap.to}
                  className="group block h-full rounded-3xl bg-white border border-[#E6E8F0] p-7 shadow-sm hover:shadow-xl hover:shadow-[#5B5BF6]/10 hover:-translate-y-1 hover:border-[#5B5BF6]/40 transition-all duration-300"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cap.gradient} text-white flex items-center justify-center shadow-md mb-5 group-hover:scale-105 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-[20px] font-bold text-[#0F172A] group-hover:text-[#5B5BF6] transition-colors mb-2">
                    {cap.title}
                  </h3>
                  <p className="text-[14px] text-[#5B647A] leading-relaxed mb-5">{cap.desc}</p>
                  <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#5B5BF6]">
                    Explore module <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Integrations Strip */}
      <section className="py-16 bg-gradient-to-r from-[#EEF0FF] via-white to-[#E0F2FE] border-y border-[#E6E8F0]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[13px] font-bold uppercase tracking-wider text-[#5B5BF6] mb-6">
            Connected Ecosystem &amp; OAuth Integrations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {INTEGRATIONS.map((name) => (
              <span
                key={name}
                className="px-4 py-2 rounded-full bg-white border border-[#E6E8F0] text-[13px] font-semibold text-[#0F172A] shadow-xs"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Governance */}
      <section className="py-24 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#0F172A] to-[#7C3AED] text-white p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <ScrollReveal>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#12BDEB] text-[12px] font-bold mb-4">
              <Lock className="w-3.5 h-3.5" /> Zero-Trust Multi-Tenant Security
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Built for Governance, Isolation &amp; Auditability
            </h2>
            <p className="text-[15px] text-indigo-100/85 leading-relaxed mb-6">
              Every query is scoped by business_id and enforced via Supabase Row Level Security. OAuth tokens and AI keys stay on the server inside Edge Functions—never exposed in browser code.
            </p>
            <Link
              to="/security"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#0F172A] font-bold text-[14px] hover:bg-indigo-50 transition-colors"
            >
              Read Security Architecture <ChevronRight className="w-4 h-4" />
            </Link>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: ShieldCheck, title: 'Supabase RLS', desc: 'Database-level tenant isolation per business unit.' },
              { icon: Layers, title: 'Director Gates', desc: 'Human approval required before sensitive publishing.' },
              { icon: Zap, title: 'Edge Functions', desc: 'Server-side OAuth & publishing execution.' },
              { icon: Globe, title: 'Audit Logs', desc: 'Trackable history of approvals and user actions.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
                  <Icon className="w-5 h-5 text-[#12BDEB] mb-2" />
                  <h3 className="text-[15px] font-bold mb-1">{item.title}</h3>
                  <p className="text-[13px] text-indigo-100/80">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-16 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#0F172A]">Transparent Plans for Every Stage</h2>
          <p className="text-[15px] text-[#5B647A] mt-2">Live commercial tiers synced from your subscription configuration.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.slice(0, 3).map((plan) => (
            <div key={plan.id} className="rounded-3xl bg-white border border-[#E6E8F0] p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">{plan.name}</h3>
                <p className="text-[13px] text-[#5B647A] mt-1 mb-4">{plan.description}</p>
                <p className="text-3xl font-bold text-[#5B5BF6] mb-4">
                  ₹{plan.priceMonthly.toLocaleString('en-IN')}
                  <span className="text-[13px] font-medium text-[#5B647A]">/mo</span>
                </p>
              </div>
              <Link
                to="/pricing"
                className="h-10 rounded-xl bg-[#EEF0FF] text-[#5B5BF6] font-bold text-[13px] inline-flex items-center justify-center hover:bg-[#5B5BF6] hover:text-white transition-colors"
              >
                Compare Plan Limits
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-12">
          <h2 className="text-3xl font-bold text-[#0F172A]">Frequently Asked Questions</h2>
          <p className="text-[15px] text-[#5B647A] mt-2">Clear answers about RIAVRA Automation Cloud.</p>
        </ScrollReveal>
        <FaqAccordion items={HOME_FAQS} />
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-[#5B5BF6] via-[#168BFA] to-[#12BDEB] p-10 sm:p-14 text-center text-white shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Unify Your Marketing &amp; Operations?</h2>
          <p className="text-[16px] text-white/90 max-w-2xl mx-auto mb-8">
            Create your company workspace or schedule a walkthrough with our team.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="h-12 px-7 rounded-2xl bg-white text-[#0F172A] font-bold text-[15px] hover:bg-indigo-50 inline-flex items-center gap-2 shadow-lg"
            >
              <span>Create Workspace</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pricing"
              className="h-12 px-7 rounded-2xl bg-white/15 border border-white/30 text-white font-bold text-[15px] hover:bg-white/25 inline-flex items-center gap-2"
            >
              <span>View Pricing</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
