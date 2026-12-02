import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  BarChart3,
  Globe2,
  Users,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Building2,
  Bot,
  Lock,
  ChevronRight,
  Target
} from 'lucide-react';
import { DEFAULT_SAAS_PLANS } from '@/services/saas/plansService';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-orange-50/50 text-slate-900 flex flex-col selection:bg-emerald-600 selection:text-white">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-orange-500 text-white text-xs font-semibold py-2 px-4 text-center tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        <span>NM Infotech Automation Cloud v2.5 — Commercial Multi-Tenant AI Platform Active</span>
        <span className="hidden sm:inline bg-white/20 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">
          Enterprise Ready
        </span>
      </div>

      {/* Modern SaaS Navigation */}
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
              <p className="text-[10px] text-slate-500 font-medium">Automation & Marketing Command Center</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-emerald-600 transition-colors">Features</a>
            <Link to="/pricing" className="hover:text-emerald-600 transition-colors">Pricing</Link>
            <a href="#security" className="hover:text-emerald-600 transition-colors">Security</a>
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
              className="text-sm font-semibold text-white px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
            >
              Start Free Trial <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-6 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-emerald-300/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-orange-300/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-emerald-200 text-emerald-700 text-xs font-semibold mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>Unified Multi-Tenant Automation Platform for Businesses & Agencies</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6">
            Scale Every Business Unit with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-orange-500">
              Zero-Dummy Live Automation
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
            Connect Facebook, Instagram, Threads, YouTube, and Google My Business with verified OAuth.
            Schedule content simultaneously across units, track authentic Meta Ads ROI, and automate AI review responses—all from one secure command center.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 group transition-all"
            >
              Get Started for Your Company
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/pricing"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-all flex items-center justify-center gap-2"
            >
              Explore Pricing Plans (from ₹599/mo)
            </Link>
          </div>

          {/* Vibrant Colourful Matrix Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md fluent-card-hover">
              <div className="text-2xl sm:text-3xl font-extrabold mb-1">100% Live</div>
              <div className="text-xs text-emerald-50 font-medium">Zero Synthetic / Dummy Data</div>
            </div>
            <div className="p-5 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md fluent-card-hover">
              <div className="text-2xl sm:text-3xl font-extrabold mb-1">5+ Networks</div>
              <div className="text-xs text-orange-50 font-medium">Meta, IG, Threads, YT & GMB</div>
            </div>
            <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-md fluent-card-hover">
              <div className="text-2xl sm:text-3xl font-extrabold mb-1">Strict RLS</div>
              <div className="text-xs text-teal-50 font-medium">Multi-Tenant Company Isolation</div>
            </div>
            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-md fluent-card-hover">
              <div className="text-2xl sm:text-3xl font-extrabold mb-1">Claude Pro</div>
              <div className="text-xs text-indigo-50 font-medium">AI Intelligence & Auto-Reply</div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Platform Preview Banner */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto rounded-3xl p-1 bg-gradient-to-r from-emerald-200 via-teal-200 to-orange-200 shadow-lg">
          <div className="rounded-[22px] bg-white p-6 sm:p-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Live Operating Environment</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">NM Infotech Command Dashboard Architecture</h3>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 transition-colors"
                >
                  Live Operator Sign In
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                  <Building2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base mb-1">Unit-Wise Asset Isolation</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect distinct brand units and regional branches. Each unit maintains its isolated Facebook page, Instagram profile, GMB listing, and YouTube channel.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center mb-3">
                  <Globe2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base mb-1">Simultaneous Cross-Publishing</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Compose once and target Facebook, Instagram, Threads, and YouTube with precision asset selection. Review calendars and schedules unit-by-unit with zero cross-contamination.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                  <Bot className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base mb-1">Claude AI Intelligence Studio</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Analyze post performance, detect sentiment trends, generate contextual 24/7 human-like review replies, and receive keyword-driven content suggestions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-emerald-600 tracking-wider uppercase mb-2">Core SaaS Capabilities</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Engineered for Real Growth, Not Fake Metrics
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all fluent-card-hover">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Dynamic Facebook Popup OAuth</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Connect via Facebook's native OAuth modal. Inspect and approve only the specific assets and pages you want to manage.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all fluent-card-hover">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Genuine Meta Ads & CPL Insights</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Direct integration with Meta Marketing API. Only live ad campaigns, genuine spend figures, and real captured leads are reported.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all fluent-card-hover">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Google My Business & Local SEO</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Manage location profiles, automate review gating with QR standees, and dispatch intelligent human-like AI replies.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all fluent-card-hover">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-4">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">WhatsApp Business Hub</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Broadcast compliant template updates, coordinate client inquiries, and trigger automated engagement drip sequences.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all fluent-card-hover">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Company Sub-User Management</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Purchaser accounts can invite team members, assign workspace access, and customize role permissions securely.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all fluent-card-hover">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Naman Mishra Super Admin</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Centralized platform governance to monitor MRR, approve new signups, manage client organizations, and set pricing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-orange-600 tracking-wider uppercase mb-2">Commercial SaaS Plans</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
              Simple, Transparent Multi-Tier Pricing
            </p>
            <p className="text-slate-600 text-sm">
              Choose the package that fits your organization. Switch plans or add seats anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {DEFAULT_SAAS_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between p-8 rounded-3xl border transition-all fluent-card-hover ${
                  plan.isPopular
                    ? 'bg-white border-emerald-400 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-400/30'
                    : 'bg-white border-slate-200'
                }`}
              >
                {plan.badgeLabel && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-emerald-600 to-orange-500 text-white tracking-wider uppercase shadow-md">
                    {plan.badgeLabel}
                  </span>
                )}

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mb-6 leading-relaxed min-h-[36px]">{plan.description}</p>

                  <div className="mb-6 flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900">₹{plan.priceMonthly.toLocaleString()}</span>
                    <span className="text-xs text-slate-500 font-medium">/ month</span>
                  </div>

                  <div className="space-y-3 mb-8 border-t border-slate-100 pt-6">
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  to={`/register?plan=${plan.id}`}
                  className={`w-full py-3 rounded-xl text-xs font-bold text-center transition-all ${
                    plan.isPopular
                      ? 'bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white shadow-md'
                      : 'bg-slate-100 hover:bg-emerald-50 text-slate-800 border border-slate-200'
                  }`}
                >
                  Get Started with {plan.name}
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Compare all plan features & annual discount options <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Security & RLS Section */}
      <section id="security" className="py-16 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Enterprise Multi-Tenant Security by Design</h2>
          <p className="text-slate-600 text-sm leading-relaxed max-w-2xl mx-auto mb-6">
            Every business customer enjoys rigorous Row-Level Security (RLS) database isolation. Client marketing data, OAuth tokens, inquiries, and ad spend records are never accessible across organizations.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 font-medium">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Supabase RLS Partitioning</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Per-Company OAuth Token Isolation</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Complete Cache Invalidation on Sign Out</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-12 px-6">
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

          <div className="flex items-center gap-6 text-xs text-slate-500 flex-wrap justify-center">
            <Link to="/pricing" className="hover:text-slate-900">Pricing</Link>
            <Link to="/login" className="hover:text-slate-900">Client Sign In</Link>
            <Link to="/register" className="hover:text-slate-900">Register Company</Link>
            <Link to="/privacy-policy" className="hover:text-slate-900">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-slate-900">Terms &amp; Conditions</Link>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} NM Infotech. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
