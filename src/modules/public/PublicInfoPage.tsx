import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePageSeo } from '@/utils/seo';

interface PublicInfoPageProps {
  page: 'about' | 'security' | 'cookies' | 'help' | 'integrations' | 'faq';
}

const CONTENT: Record<PublicInfoPageProps['page'], { badge: string; title: string; subtitle: string; items: string[] }> = {
  about: {
    badge: 'Company',
    title: 'About RIAVRA Automation Cloud',
    subtitle: 'We build multi-tenant marketing operations, AI intelligence, and workflow automation software.',
    items: [
      'Designed for multi-unit organizations, healthcare networks, and marketing agencies',
      'Built on React, TypeScript, PostgreSQL Row Level Security, and Supabase Edge Functions',
      'Focused on truthful analytics, human-in-the-loop approvals, and zero fake metrics',
    ],
  },
  security: {
    badge: 'Trust & Security',
    title: 'Security & Multi-Tenant Isolation',
    subtitle: 'Zero-trust architecture protecting customer organizations, credentials, and audit trails.',
    items: [
      'Strict organization_id and business_id scoping enforced via PostgreSQL RLS policies',
      'Server-side OAuth Vault & Edge Function secrets; zero credentials in browser storage',
      'HMAC-signed Razorpay webhooks, SSRF webhook filtering, and append-only audit_logs',
    ],
  },
  faq: {
    badge: 'FAQ',
    title: 'Frequently Asked Questions',
    subtitle: 'Clear answers about RIAVRA Automation Cloud, multi-tenant workspaces, approvals, and billing.',
    items: [
      'How does tenant isolation work? Every organization is isolated via PostgreSQL Row Level Security (RLS) on organization_id.',
      'Can creators publish without approval? No — the Central Director Approval System enforces Director sign-off before scheduling or publishing.',
      'Are OAuth tokens stored in the browser? No — Meta, Google, and YouTube tokens are managed server-side.',
      'How do plans and billing work? Choose Monthly or Yearly billing on Starter, Professional, Business, or Enterprise plans.',
    ],
  },
  cookies: {
    badge: 'Legal',
    title: 'Cookie & Session Policy',
    subtitle: 'Minimal essential session state only — no third-party ad tracking cookies.',
    items: [
      'Essential authentication session state managed by Supabase Auth',
      'Temporary CSRF state tokens during OAuth provider authorization flows',
      'Zero behavioral advertising or cross-site tracking pixels',
    ],
  },
  help: {
    badge: 'Help Center',
    title: 'Documentation & Support',
    subtitle: 'Guides for onboarding, OAuth connections, approvals, and Razorpay billing.',
    items: [
      'Company registration & email verification walk-through',
      'Connecting Meta Ads, Facebook, Instagram, YouTube, and Google Business Profile',
      'Managing team roles, permissions, and approval-only review replies',
    ],
  },
  integrations: {
    badge: 'Integrations',
    title: 'Supported Platform Integrations',
    subtitle: 'Connect official provider APIs with scoped OAuth and server-side token management.',
    items: [
      'Meta (Facebook Pages, Instagram Business, Meta Ads & Spend)',
      'Google (Google Business Profile, YouTube Channels, GA4, Search Console)',
      'WhatsApp Cloud API & LinkedIn Organization Pages',
      'Razorpay Subscriptions & GST Invoicing',
    ],
  },
};

export const PublicInfoPage: React.FC<PublicInfoPageProps> = ({ page }) => {
  const data = CONTENT[page];
  usePageSeo(data.title, data.subtitle);
  return (
    <PublicLayout>
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EEF0FF] text-[#5B5BF6]">
            {data.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">{data.title}</h1>
          <p className="text-base text-slate-600">{data.subtitle}</p>
        </div>

        <div className="space-y-3">
          {data.items.map((item) => (
            <div key={item} className="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3">
              {page === 'security' ? (
                <ShieldCheck className="w-5 h-5 text-[#5B5BF6] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#5B5BF6] shrink-0 mt-0.5" />
              )}
              <span className="text-sm text-slate-700">{item}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/register"
            className="h-10 px-5 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-sm font-semibold inline-flex items-center"
          >
            Get Started
          </Link>
          <Link
            to="/contact"
            className="h-10 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};
