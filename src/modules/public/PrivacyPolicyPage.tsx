import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock, Globe, Mail, Trash2 } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  const effectiveDate = 'December 2, 2026';

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-orange-500 flex items-center justify-center text-white font-bold text-xs">
              NM
            </div>
            <div>
              <span className="font-bold text-sm text-[#0F172A] block leading-none">RIAVRA Cloud</span>
              <span className="text-[11px] font-semibold text-emerald-600">digikhojindia.online</span>
            </div>
          </Link>
          <div className="flex items-center gap-4 text-xs font-bold">
            <Link to="/terms" className="text-slate-600 hover:text-slate-900">
              Terms &amp; Conditions
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <ShieldCheck size={14} />
            <span>Privacy Policy &amp; API Data Disclosure</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-orange-500 bg-clip-text text-transparent">
            Privacy Policy — RIAVRA Automation Cloud
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Effective Date: {effectiveDate} • Website:{' '}
            <a href="https://digikhojindia.online/" className="text-emerald-700 underline">
              https://digikhojindia.online/
            </a>{' '}
            • Contact: <span className="font-mono text-slate-700">info@namanmishra.in</span>
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-7 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Overview &amp; Scope</h2>
            <p>
              NM Infotech Automation Cloud (&ldquo;Platform&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, operated by Naman Mishra at{' '}
              <strong>https://digikhojindia.online/</strong>) provides a multi-tenant marketing, reputation management, analytics, and messaging automation SaaS workspace for businesses. This Privacy Policy explains what data we collect, how we process data from connected Google, Meta (Facebook &amp; Instagram), YouTube, and WhatsApp Business accounts, and how users can manage or delete their data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Account &amp; Organization Information:</strong> Company name, industry, administrator name, email address, phone number, subscription plan, and business unit names created inside your workspace.
              </li>
              <li>
                <strong>OAuth Tokens &amp; Connected Channel Metadata:</strong> When you explicitly authorize Google Business Profile, YouTube Data API v3, Facebook Pages, Instagram Business, or Meta Ads via OAuth 2.0, we receive scoped access tokens and basic profile/channel identifiers needed to display your live analytics and publish responses you approve.
              </li>
              <li>
                <strong>Customer Engagement &amp; Review Data:</strong> Reviews, comments, and campaign metrics fetched strictly from the accounts you choose to connect inside your isolated company tenant.
              </li>
            </ul>
          </section>

          <section className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Globe size={16} />
              <span>3. Google API Services User Data Policy (Limited Use Disclosure)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700">
              Our platform integrates with <strong>Google Business Profile API</strong> and <strong>YouTube Data API v3</strong> only after explicit user consent via Google OAuth 2.0.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
              <li>
                <strong>Strict Purpose Limitation:</strong> Google user data is used solely to display your connected Google Business locations, customer reviews, review replies you authorize, and your YouTube channel statistics inside your private company dashboard.
              </li>
              <li>
                <strong>No Sale or Advertising Use:</strong> We do <strong>not</strong> sell Google user data, use it for personalized advertising, or share it with third-party data brokers.
              </li>
              <li>
                <strong>Limited Use Compliance:</strong> NM Infotech Automation Cloud&apos;s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 font-semibold underline"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Meta (Facebook, Instagram &amp; Meta Ads) Data Usage</h2>
            <p>
              When you connect Facebook Pages, Instagram Business accounts, or Meta Ad Accounts via Facebook Login, we access only the permissions you grant (such as{' '}
              <code>pages_show_list</code>, <code>pages_read_engagement</code>, <code>pages_manage_posts</code>, <code>instagram_basic</code>, <code>ads_read</code>, and <code>ads_management</code>) to display your pages, ad spend, leads, and publish posts or replies initiated by your team. We never access private personal friend lists or unrelated personal data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock size={16} className="text-emerald-600" />
              <span>5. Multi-Tenant Isolation &amp; Data Security</span>
            </h2>
            <p>
              Each registered company operates in a strictly isolated tenant scope (<code>organization_id</code>). One company cannot view, query, or access another company&apos;s business units, OAuth tokens, reviews, ad metrics, or sub-users. All API communications run over HTTPS/TLS encryption.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Trash2 size={16} className="text-rose-600" />
              <span>6. Data Retention, Revocation &amp; Deletion Instructions</span>
            </h2>
            <p>You retain full ownership and control of your connected accounts and data:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Instant Panel Removal:</strong> You can disconnect or remove any Google Business Profile, YouTube channel, Facebook Page, Instagram Business account, or Meta Ad Account directly from your dashboard at any time.
              </li>
              <li>
                <strong>Third-Party Permission Revocation:</strong> You can revoke OAuth access anytime via{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 underline"
                >
                  Google Account Permissions
                </a>{' '}
                or{' '}
                <a
                  href="https://www.facebook.com/settings?tab=business_tools"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 underline"
                >
                  Facebook Business Integrations
                </a>
                .
              </li>
              <li>
                <strong>Full Account &amp; Data Deletion Request:</strong> Email{' '}
                <a href="mailto:info@namanmishra.in" className="text-emerald-700 font-bold underline">
                  info@namanmishra.in
                </a>{' '}
                from your registered company email with subject <em>&ldquo;Data Deletion Request&rdquo;</em>; we permanently erase all organization records and tokens within 48 hours.
              </li>
            </ul>
          </section>

          <section className="space-y-2 pt-2 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Mail size={16} className="text-emerald-600" />
              <span>7. Contact Information</span>
            </h2>
            <p>
              For privacy questions, compliance verification, or data requests, contact:<br />
              <strong>Naman Mishra — NM Infotech Automation Cloud</strong><br />
              Website: <a href="https://digikhojindia.online/" className="text-emerald-700 underline">https://digikhojindia.online/</a><br />
              Email: <a href="mailto:info@namanmishra.in" className="text-emerald-700 underline">info@namanmishra.in</a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};
