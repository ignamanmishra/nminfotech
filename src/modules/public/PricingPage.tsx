import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { DEFAULT_SAAS_PLANS, fetchPlans } from '@/services/saas/plansService';
import { Plan } from '@/types/saas';
import { ScrollReveal, FaqAccordion } from '@/components/public/MotionPrimitives';
import { usePageMeta } from '@/components/public/usePageMeta';

const PRICING_FAQS = [
  {
    q: 'Are prices and limits pulled from live configuration?',
    a: 'Yes. RIAVRA reads active plan definitions, intervals, and feature entitlements directly from the Supabase subscription configuration.',
  },
  {
    q: 'Can we switch between monthly and yearly billing?',
    a: 'Yes, you can select Monthly or Annual billing during registration or from your workspace Billing & Subscription settings.',
  },
  {
    q: 'How are AI credits and social accounts metered?',
    a: 'Each plan specifies monthly AI credits, maximum social accounts, workspace count, and user seats enforced at the tenant level.',
  },
];

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_SAAS_PLANS);

  usePageMeta({
    title: 'Pricing & Plans | RIAVRA Automation Cloud',
    description: 'Transparent multi-tenant SaaS pricing for RIAVRA Automation Cloud. Compare plans, user limits, social accounts, and AI credits.',
    canonicalPath: '/pricing',
  });

  useEffect(() => {
    fetchPlans().then((rows) => {
      if (Array.isArray(rows) && rows.length > 0) setPlans(rows);
    });
  }, []);

  const handleSelectPlan = (planId: string) => {
    navigate(`/register?plan=${planId}&cycle=${billingCycle}`);
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#0B1026] to-[#7C3AED] text-white pt-20 pb-24 text-center px-4">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-[#12BDEB] text-[12px] font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Flexible Multi-Tenant Commercial Plans</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
            Simple, Transparent Pricing for Every Team
          </h1>
          <p className="text-[17px] text-indigo-100/85 max-w-2xl mx-auto mb-8 leading-relaxed">
            Unlock OAuth social publishing, AI Studio drafting, CRM pipelines, and Director Approval workflows with clear tenant limits.
          </p>

          {/* Animated Billing Cycle Switcher */}
          <div className="inline-flex items-center p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
            <button
              type="button"
              onClick={() => setBillingCycle('MONTHLY')}
              className={`px-5 py-2.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
                billingCycle === 'MONTHLY'
                  ? 'bg-white text-[#0F172A] shadow-md'
                  : 'text-indigo-100 hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('YEARLY')}
              className={`px-5 py-2.5 rounded-xl text-[13px] font-bold flex items-center gap-2 transition-all cursor-pointer ${
                billingCycle === 'YEARLY'
                  ? 'bg-white text-[#0F172A] shadow-md'
                  : 'text-indigo-100 hover:text-white'
              }`}
            >
              <span>Annual Billing</span>
              <span className="bg-[#13B981] text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                SAVE
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Plan Cards */}
      <section className="-mt-12 pb-20 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {plans.map((plan, idx) => {
            const isPopular = Boolean(plan.isPopular) || idx === 1;
            const price = billingCycle === 'YEARLY' ? plan.priceAnnual : plan.priceMonthly;
            return (
              <ScrollReveal key={plan.id} delay={idx * 80}>
                <div
                  className={`h-full rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 ${
                    isPopular
                      ? 'bg-gradient-to-b from-[#0F172A] to-[#0B1026] text-white border-2 border-[#5B5BF6] shadow-2xl shadow-[#5B5BF6]/25 scale-[1.01]'
                      : 'bg-white text-[#0F172A] border border-[#E6E8F0] shadow-sm hover:shadow-xl'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-xl font-bold">{plan.name}</h2>
                      {isPopular && (
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#5B5BF6] to-[#12BDEB] text-white text-[11px] font-bold uppercase">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className={`text-[13px] mb-6 ${isPopular ? 'text-indigo-200' : 'text-[#5B647A]'}`}>
                      {plan.description}
                    </p>

                    <div className="mb-6">
                      <span className="text-4xl font-bold">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      <span className={`text-[13px] ml-1.5 ${isPopular ? 'text-indigo-200' : 'text-[#5B647A]'}`}>
                        / {billingCycle === 'YEARLY' ? 'year' : 'month'}
                      </span>
                    </div>

                    <ul className="space-y-3 mb-8">
                      <li className="flex items-center gap-2.5 text-[14px]">
                        <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                        <span>Up to {plan.entitlements.maxUsers} team users</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-[14px]">
                        <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                        <span>{plan.entitlements.maxPostsPerMonth.toLocaleString()} scheduled posts / month</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-[14px]">
                        <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                        <span>{plan.entitlements.maxSocialAccounts} connected social accounts</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-[14px]">
                        <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                        <span>{plan.entitlements.maxAiCredits.toLocaleString()} AI credits / month</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`w-full h-12 rounded-2xl font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      isPopular
                        ? 'bg-gradient-to-r from-[#5B5BF6] to-[#12BDEB] text-white hover:shadow-lg'
                        : 'bg-[#EEF0FF] text-[#5B5BF6] hover:bg-[#5B5BF6] hover:text-white'
                    }`}
                  >
                    <span>Select {plan.name}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Enterprise CTA */}
      <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#EEF0FF] via-white to-[#E0F2FE] border border-[#E6E8F0] p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#5B5BF6] uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" /> Enterprise &amp; Custom Limits
            </span>
            <h2 className="text-2xl font-bold text-[#0F172A]">Need Custom Workspaces or Dedicated Onboarding?</h2>
            <p className="text-[14px] text-[#5B647A] mt-1">
              Talk to our team for multi-branch rollouts, custom limits, and guided setup.
            </p>
          </div>
          <Link
            to="/contact"
            className="shrink-0 h-11 px-6 rounded-xl bg-[#0F172A] text-white font-bold text-[14px] inline-flex items-center gap-2 hover:bg-[#0B1026]"
          >
            <span>Contact Sales</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-[#0F172A] text-center mb-6">Pricing FAQs</h2>
        <FaqAccordion items={PRICING_FAQS} />
      </section>
    </PublicLayout>
  );
};
