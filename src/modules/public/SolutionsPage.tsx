import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Workflow } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { SOLUTION_PAGES } from './data/publicCatalog';
import { FaqAccordion } from '@/components/public/MotionPrimitives';
import { usePageMeta } from '@/components/public/usePageMeta';

export const SolutionsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const data = (slug && SOLUTION_PAGES[slug]) || SOLUTION_PAGES.businesses;

  usePageMeta({
    title: `${data.title} | RIAVRA Solutions`,
    description: data.subtitle,
    canonicalPath: slug ? `/solutions/${slug}` : '/solutions/businesses',
  });

  return (
    <PublicLayout>
      <section className={`bg-gradient-to-br ${data.gradient} text-white py-20`}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 text-[12px] font-bold uppercase tracking-wider mb-4">
            {data.badge}
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">{data.title}</h1>
          <p className="text-[18px] text-white/90 leading-relaxed mb-8">{data.subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="h-11 px-6 rounded-xl bg-white text-[#0F172A] font-bold text-[14px] inline-flex items-center gap-2">
              Get Started <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to="/pricing" className="h-11 px-6 rounded-xl bg-white/15 border border-white/30 text-white font-bold text-[14px] inline-flex items-center">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-8">
          <h2 className="text-xl font-bold text-[#0F172A] mb-4">Business Challenges</h2>
          <ul className="space-y-3">
            {data.challenges.map((c) => (
              <li key={c} className="text-[14px] text-[#5B647A] flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#E83EBC] mt-2 shrink-0" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-8">
          <h2 className="text-xl font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <Workflow className="w-5 h-5 text-[#5B5BF6]" /> Proposed Workflows
          </h2>
          <ul className="space-y-3">
            {data.workflows.map((w) => (
              <li key={w} className="p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] text-[14px] font-medium text-[#0F172A]">
                {w}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-8 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#EEF0FF] to-white border border-[#5B5BF6]/20 p-8">
          <h2 className="text-xl font-bold text-[#0F172A] mb-3">How RIAVRA Helps</h2>
          <p className="text-[15px] text-[#5B647A] leading-relaxed mb-5">{data.howRiavraHelps}</p>
          <div className="flex flex-wrap gap-2">
            {data.modules.map((m) => (
              <span key={m} className="px-3 py-1 rounded-full bg-white border border-[#E6E8F0] text-[12px] font-bold text-[#5B5BF6]">
                {m}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E8F0] p-8">
          <h2 className="text-xl font-bold text-[#0F172A] mb-4">Expected Operational Benefits</h2>
          <ul className="space-y-2.5">
            {data.benefits.map((b) => (
              <li key={b} className="flex items-center gap-2 text-[14px] text-[#0F172A] font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#13B981] shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-6 text-center">Solution FAQs</h2>
        <FaqAccordion items={data.faqs} />
      </section>
    </PublicLayout>
  );
};
