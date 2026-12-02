import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  CheckCircle2,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_SAAS_PLANS } from '@/services/saas/plansService';

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');

  const handleSelectPlan = (planId: string) => {
    navigate(`/register?plan=${planId}&cycle=${billingCycle}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-orange-50/50 text-slate-900 flex flex-col selection:bg-emerald-600 selection:text-white">
      {/* Header Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 border-b border-emerald-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-orange-500 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">NM INFOTECH</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200">
                  CLOUD
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Commercial SaaS Plans</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link to="/" className="hover:text-emerald-600 transition-colors">Home</Link>
            <Link to="/pricing" className="text-emerald-600 font-bold transition-colors">Pricing</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700 hover:text-slate-900 px-4 py-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm font-semibold text-white px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 shadow-md transition-all flex items-center gap-1.5"
            >
              Start Free Trial <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Pricing Header */}
      <section className="pt-16 pb-12 px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          <span>Flexible Commercial Multi-Tenant Packages</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
          Simple, Transparent Pricing for Every Business
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
          Unlock genuine social media publishing, unit-wise asset selection, Meta Ads tracking, and Claude AI automated replies without hidden platform fees.
        </p>

        {/* Billing Cycle Switcher */}
        <div className="inline-flex items-center p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <button
            onClick={() => setBillingCycle('MONTHLY')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'MONTHLY'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setBillingCycle('YEARLY')}
            className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              billingCycle === 'YEARLY'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Annual Billing</span>
            <span className="bg-orange-100 text-orange-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-orange-200">
              SAVE ~17%
            </span>
          </button>
        </div>
      </section>

      {/* Tier Cards Grid */}
      <section className="px-6 pb-20 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {DEFAULT_SAAS_PLANS.map((plan) => {
            const price = billingCycle === 'YEARLY' ? Math.round(plan.priceAnnual / 12) : plan.priceMonthly;
            const billedAnnuallyText = billingCycle === 'YEARLY' ? `Billed ₹${plan.priceAnnual.toLocaleString()} / year` : 'Billed monthly';

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between p-8 rounded-3xl border transition-all fluent-card-hover ${
                  plan.isPopular
                    ? 'bg-white border-emerald-400 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-400/30'
                    : 'bg-white border-slate-200'
                }`}
              >
                {plan.badgeLabel && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[10px] font-black bg-gradient-to-r from-emerald-600 to-orange-500 text-white tracking-wider uppercase shadow-md">
                    {plan.badgeLabel}
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                    <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {plan.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-6 leading-relaxed min-h-[38px]">{plan.description}</p>

                  <div className="mb-2 flex items-baseline gap-1.5">
                    <span className="text-4xl sm:text-5xl font-black text-slate-900">₹{price.toLocaleString()}</span>
                    <span className="text-xs text-slate-500 font-medium">/ month</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium mb-6">{billedAnnuallyText}</div>

                  <button
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`w-full py-3.5 rounded-xl text-xs font-bold transition-all mb-8 cursor-pointer ${
                      plan.isPopular
                        ? 'bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white shadow-md'
                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-800 border border-slate-200'
                    }`}
                  >
                    Select {plan.name}
                  </button>

                  <div className="space-y-3.5 border-t border-slate-100 pt-6">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Included Features:</div>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Seats: {plan.entitlements.maxUsers} users</span>
                  <span>Accounts: {plan.entitlements.maxSocialAccounts} channels</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="py-16 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Detailed Platform Feature Comparison</h2>
            <p className="text-xs text-slate-500">Compare quotas, integrations, and capabilities across tiers</p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="py-4 px-6 font-bold">Capabilities</th>
                  <th className="py-4 px-6 font-bold">Starter Pro (₹599)</th>
                  <th className="py-4 px-6 font-bold text-emerald-700">Basic Business (₹999)</th>
                  <th className="py-4 px-6 font-bold text-orange-600">Enterprise Suite (₹2,999)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Team Seats & Users</td>
                  <td className="py-3.5 px-6">2 Users</td>
                  <td className="py-3.5 px-6 font-semibold text-emerald-700">5 Users</td>
                  <td className="py-3.5 px-6 font-semibold text-orange-600">15 Users</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Connected Social & Ad Channels</td>
                  <td className="py-3.5 px-6">3 Accounts</td>
                  <td className="py-3.5 px-6 font-semibold text-emerald-700">10 Accounts</td>
                  <td className="py-3.5 px-6 font-semibold text-orange-600">25 Accounts</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Unit-Wise Asset Isolation</td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Simultaneous Multi-Post (FB, IG, Threads, YT)</td>
                  <td className="py-3.5 px-6">60 Posts/mo</td>
                  <td className="py-3.5 px-6 font-semibold text-emerald-700">300 Posts/mo</td>
                  <td className="py-3.5 px-6 font-semibold text-orange-600">1,000 Posts/mo</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Live Meta Ads & CPL Lead Engine</td>
                  <td className="py-3.5 px-6"><X className="w-4 h-4 text-slate-400" /></td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Claude Pro AI Content Analysis & Strategy</td>
                  <td className="py-3.5 px-6">Basic Scans</td>
                  <td className="py-3.5 px-6 text-emerald-700">Full Analysis & Keyword Suggestions</td>
                  <td className="py-3.5 px-6 text-orange-600">Custom Brand Voice & Pro AI Studio</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Automated GMB AI Review Responder</td>
                  <td className="py-3.5 px-6">Positive Only</td>
                  <td className="py-3.5 px-6 text-emerald-700">Intelligent Defense & Escalations</td>
                  <td className="py-3.5 px-6 text-orange-600">Multi-Location Instant Human-Like Auto-Reply</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">WhatsApp Broadcast & Automated Drips</td>
                  <td className="py-3.5 px-6"><X className="w-4 h-4 text-slate-400" /></td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                  <td className="py-3.5 px-6"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-medium text-slate-900">Support & SLA</td>
                  <td className="py-3.5 px-6">Standard Email</td>
                  <td className="py-3.5 px-6 text-emerald-700">Priority Support</td>
                  <td className="py-3.5 px-6 text-orange-600">Enterprise 24/7 Dedicated Manager</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-orange-500 flex items-center justify-center text-white font-black text-sm">
              NM
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">NM Infotech Automation Cloud</p>
              <p className="text-[11px] text-slate-500">Founded by Naman Mishra. Commercial Multi-Tenant Platform.</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-500">
            <Link to="/" className="hover:text-slate-900">Home</Link>
            <Link to="/login" className="hover:text-slate-900">Client Sign In</Link>
            <Link to="/register" className="hover:text-slate-900">Register Company</Link>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} NM Infotech. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
