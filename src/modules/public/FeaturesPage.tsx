import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Layers, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { FEATURE_PAGES } from './data/publicCatalog';
import { ScrollReveal, FaqAccordion } from '@/components/public/MotionPrimitives';
import { usePageMeta } from '@/components/public/usePageMeta';

export const FeaturesPage: React.FC<{ mode?: 'overview' | 'tour' }> = ({ mode }) => {
  const { slug } = useParams<{ slug?: string }>();
  const data = slug && FEATURE_PAGES[slug] ? FEATURE_PAGES[slug] : null;

  usePageMeta({
    title: data ? `${data.title} | RIAVRA` : mode === 'tour' ? 'Product Tour | RIAVRA' : 'All Features | RIAVRA Automation Cloud',
    description: data ? data.subtitle : 'Explore every module inside RIAVRA Automation Cloud: AI Studio, Social Publishing, CRM, Director Approvals, and Campaigns.',
    canonicalPath: slug ? `/features/${slug}` : '/features',
  });

  if (!data) {
    const all = Object.values(FEATURE_PAGES);
    return (
      <PublicLayout>
        <section className="bg-gradient-to-br from-[#0F172A] via-[#0B1026] to-[#7C3AED] text-white py-20">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-[#12BDEB] text-[12px] font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5" /> {mode === 'tour' ? 'Interactive Product Tour' : 'Complete Platform Directory'}
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              {mode === 'tour' ? 'Inside the RIAVRA Command Center' : 'All RIAVRA Automation Cloud Features'}
            </h1>
            <p className="text-[17px] text-indigo-100/85 max-w-2xl mx-auto">
              Every module is built on multi-tenant PostgreSQL RLS, OAuth 2.0 Edge Functions, and human-in-the-loop governance.
            </p>
          </div>
        </section>

        <section className="py-20 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {all.map((item, idx) => (
            <ScrollReveal key={item.slug} delay={idx * 80}>
              <div className="h-full rounded-3xl bg-white border border-[#E6E8F0] p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between">
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${item.gradient} text-white text-[11px] font-bold uppercase tracking-wider mb-4`}>
                    {item.badge}
                  </span>
                  <h2 className="text-2xl font-bold text-[#0F172A] mb-3">{item.title}</h2>
                  <p className="text-[15px] text-[#5B647A] leading-relaxed mb-6">{item.intro}</p>
                  <ul className="space-y-2 mb-6">
                    {item.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-[14px] text-[#0F172A] font-medium">
                        <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={`/features/${item.slug}`}
                  className="inline-flex items-center gap-2 text-[14px] font-bold text-[#5B5BF6] hover:text-[#7C3AED]"
                >
                  <span>Explore {item.badge}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* 1. Hero */}
      <section className={`bg-gradient-to-br ${data.gradient} text-white py-20`}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-[12px] font-bold uppercase tracking-wider mb-4">
              {data.badge}
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">{data.title}</h1>
            <p className="text-[18px] text-white/90 leading-relaxed mb-8">{data.subtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="h-11 px-6 rounded-xl bg-white text-[#0F172A] font-bold text-[14px] inline-flex items-center gap-2 shadow-lg">
                Get Started <ChevronRight className="w-4 h-4" />
              </Link>
              <Link to="/contact" className="h-11 px-6 rounded-xl bg-white/15 border border-white/30 text-white font-bold text-[14px] inline-flex items-center">
                Book a Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2-4. Intro, Problem, How It Works */}
      <section className="py-16 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-7">
          <h2 className="text-[18px] font-bold text-[#0F172A] mb-3">Overview</h2>
          <p className="text-[14px] text-[#5B647A] leading-relaxed">{data.intro}</p>
        </div>
        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-7">
          <h2 className="text-[18px] font-bold text-[#0F172A] mb-3">The Problem It Solves</h2>
          <p className="text-[14px] text-[#5B647A] leading-relaxed">{data.problem}</p>
        </div>
        <div className="rounded-3xl bg-gradient-to-br from-[#EEF0FF] to-white border border-[#5B5BF6]/20 p-7">
          <h2 className="text-[18px] font-bold text-[#0F172A] mb-3">How It Works</h2>
          <ol className="space-y-2 text-[14px] text-[#0F172A]">
            {data.howItWorks.map((step, i) => (
              <li key={step} className="flex gap-2">
                <span className="font-bold text-[#5B5BF6]">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5-7. Main Features & Workflow Example */}
      <section className="py-12 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-6">Core Capabilities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.mainFeatures.map((f) => (
              <div key={f.title} className="rounded-2xl bg-white border border-[#E6E8F0] p-5">
                <h3 className="text-[15px] font-bold text-[#0F172A] mb-1.5">{f.title}</h3>
                <p className="text-[13px] text-[#5B647A] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-7">
          <h2 className="text-2xl font-bold text-[#0F172A] mb-6">Real Workflow Example</h2>
          <div className="space-y-4">
            {data.workflowExample.map((w) => (
              <div key={w.step} className="p-4 rounded-2xl bg-[#F6F7FB] border border-[#E6E8F0]">
                <p className="text-[13px] font-bold text-[#5B5BF6]">{w.step}</p>
                <p className="text-[14px] text-[#0F172A] mt-1">{w.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8-11. Benefits, Integrations, Security */}
      <section className="py-12 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-6">
          <h3 className="text-[16px] font-bold text-[#0F172A] mb-3">Operational Benefits</h3>
          <ul className="space-y-2">
            {data.benefits.map((b) => (
              <li key={b} className="flex items-center gap-2 text-[14px] text-[#5B647A]">
                <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-6">
          <h3 className="text-[16px] font-bold text-[#0F172A] mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#168BFA]" /> Connected Modules
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.integrations.map((intg) => (
              <span key={intg} className="px-3 py-1 rounded-full bg-[#F6F7FB] border border-[#E6E8F0] text-[12px] font-semibold text-[#0F172A]">
                {intg}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-[#0F172A] text-white p-6">
          <h3 className="text-[16px] font-bold mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#12BDEB]" /> Security &amp; Isolation
          </h3>
          <p className="text-[13px] text-indigo-100/85 leading-relaxed">{data.securityNote}</p>
        </div>
      </section>

      {/* 12. FAQs */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-6 text-center">Frequently Asked Questions</h2>
        <FaqAccordion items={data.faqs} />
      </section>
    </PublicLayout>
  );
};
