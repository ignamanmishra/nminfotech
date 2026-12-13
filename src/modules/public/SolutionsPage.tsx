import React from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { PublicLayout } from './PublicLayout';
import { usePageMeta } from '@/components/public/usePageMeta';
import { INDUSTRIES, findIndustry } from './content/industries';
import { FEATURES } from './content/features';
import {
  Container, CtaBand, FaqList, FeatureGrid, HeroButton, IndustryGrid, PageHero, PointGrid, SectionTitle, Steps, faqJsonLd,
} from './components/ui';

const IndustryIndex: React.FC = () => {
  usePageMeta({
    title: 'Solutions by industry: hospitals, salons, hotels, schools and more',
    description: 'See how RIAVRA helps your kind of business manage Google reviews, enquiries, approvals and campaigns.',
    canonicalPath: '/industries',
  });

  return (
    <PublicLayout>
      <PageHero eyebrow="Solutions" title="Built around how your business works" subtitle="Pick your industry to see a practical playbook." tone="violet">
        <HeroButton to="/register">Get started</HeroButton>
      </PageHero>
      <section className="py-14">
        <Container>
          <IndustryGrid items={INDUSTRIES} />
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};

const IndustryDetail: React.FC<{ slug: string }> = ({ slug }) => {
  const industry = findIndustry(slug)!;
  const features = FEATURES.filter((f) => industry.features.includes(f.slug));

  usePageMeta({
    title: `${industry.name}: ${industry.headline}`,
    description: industry.summary,
    canonicalPath: `/industries/${industry.slug}`,
    jsonLd: faqJsonLd(industry.faqs),
  });

  return (
    <PublicLayout>
      <PageHero eyebrow={industry.name} title={industry.headline} subtitle={industry.summary} tone={industry.tone}>
        <HeroButton to="/register">Get started</HeroButton>
        <HeroButton to="/contact" ghost>Ask for a demo</HeroButton>
      </PageHero>

      <section className="py-14">
        <Container>
          <p className="max-w-3xl mx-auto text-center text-[17px] text-slate-700 leading-relaxed mb-12">{industry.intro}</p>
          <SectionTitle eyebrow="Challenges" title="What usually goes wrong" />
          <PointGrid items={industry.challenges} />
        </Container>
      </section>

      <section className="py-14 bg-gradient-to-b from-indigo-50 to-pink-50">
        <Container>
          <SectionTitle eyebrow="Playbook" title="How to fix it with RIAVRA" />
          <Steps items={industry.playbook} />
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <SectionTitle eyebrow="Features" title="What you will use most" />
          <FeatureGrid items={features} />
          <div className="mt-14">
            <SectionTitle eyebrow="Questions" title={`${industry.name} FAQ`} />
            <FaqList items={industry.faqs} />
          </div>
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};

export const SolutionsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { pathname } = useLocation();
  const industry = findIndustry(slug);

  if (!slug && pathname.startsWith('/industries')) return <IndustryIndex />;
  if (!industry) return <Navigate to="/industries" replace />;
  return <IndustryDetail key={industry.slug} slug={industry.slug} />;
};
