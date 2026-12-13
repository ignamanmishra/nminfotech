import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';

export const TermsPage: React.FC = () => {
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
            <Link to="/privacy-policy" className="text-slate-600 hover:text-slate-900">
              Privacy Policy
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold">
            <FileText size={14} />
            <span>Terms &amp; Conditions of Service</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-orange-500 bg-clip-text text-transparent">
            Terms &amp; Conditions — RIAVRA Automation Cloud
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Effective Date: {effectiveDate} • Website:{' '}
            <a href="https://digikhojindia.online/" className="text-emerald-700 underline">
              https://digikhojindia.online/
            </a>{' '}
            • Support: <span className="font-mono text-slate-700">info@namanmishra.in</span>
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-7 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By registering a company account, accessing, or using NM Infotech Automation Cloud at{' '}
              <strong>https://digikhojindia.online/</strong>, you agree to be bound by these Terms &amp; Conditions and our{' '}
              <Link to="/privacy-policy" className="text-emerald-700 font-semibold underline">
                Privacy Policy
              </Link>
              . If you are entering into these terms on behalf of a company or organization, you represent that you have authority to bind that entity.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Account Registration, Approval &amp; Sub-Accounts</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                New company registrations are subject to platform verification and Super Admin activation before workspace access is granted.
              </li>
              <li>
                The primary Company Administrator is responsible for all sub-accounts, role permissions, business units, and connected social/ad credentials created within their organization.
              </li>
              <li>
                You must keep your login credentials confidential and notify us immediately at <code>info@namanmishra.in</code> if unauthorized access is suspected.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Third-Party Integrations &amp; Platform Policies</h2>
            <p>
              When connecting Google Business Profile, YouTube, Facebook Pages, Instagram Business, Meta Ads, or WhatsApp messaging, you agree to comply with the respective terms and policies of Google LLC and Meta Platforms, Inc. You must only connect accounts and ad assets that you own or are legally authorized to manage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Subscriptions, Renewals &amp; Messaging Credits</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Paid SaaS plans (monthly or annual) and WhatsApp automation credit packs are billed as agreed on your active subscription.
              </li>
              <li>
                Automated renewal reminders are sent prior to expiry; failure to renew may temporarily suspend workspace access until renewed.
              </li>
              <li>
                Ad spend on Meta Ads is billed directly by Meta Platforms to your own connected Ad Account payment method.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>5. AI-Assisted Content &amp; Human Review</span>
            </h2>
            <p>
              AI-generated review replies, social captions, and campaign recommendations are provided as productivity aids. Your organization remains responsible for reviewing and approving outgoing replies, advertisements, and customer communications before publication.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">6. Prohibited Use &amp; Termination</h2>
            <p>
              You may not use the platform for spam, unauthorized scraping, deceptive advertising, harassment, or attempting to access another tenant&apos;s data. We reserve the right to suspend or terminate accounts that violate these terms or applicable laws.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">7. Limitation of Liability &amp; Governing Law</h2>
            <p>
              The platform is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. To the maximum extent permitted by law, NM Infotech shall not be liable for indirect or consequential damages, third-party API outages (Google/Meta), or ad account restrictions. These Terms are governed by the laws of India.
            </p>
          </section>

          <section className="space-y-2 pt-2 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Mail size={16} className="text-emerald-600" />
              <span>8. Contact</span>
            </h2>
            <p>
              Questions about these Terms &amp; Conditions may be sent to{' '}
              <a href="mailto:info@namanmishra.in" className="text-emerald-700 font-bold underline">
                info@namanmishra.in
              </a>{' '}
              or via{' '}
              <a href="https://digikhojindia.online/" className="text-emerald-700 underline">
                https://digikhojindia.online/
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};
