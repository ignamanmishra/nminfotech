import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PublicLayout } from './PublicLayout';
import { usePageMeta } from '@/components/public/usePageMeta';
import { FEATURES, FEATURE_GROUPS, findFeature } from './content/features';
import {
  Container, CtaBand, FaqList, FeatureGrid, HeroButton, PageHero, PointGrid, SectionTitle, StatusBadge, Steps, faqJsonLd,
} from './components/ui';

const FeatureIndex: React.FC<{ tour: boolean }> = ({ tour }) => {
  usePageMeta({
    title: 'All features: review automation, CRM, approvals and marketing',
    description: 'Every RIAVRA feature with its current status: Google review sync, automatic replies, complaint alerts, approvals, CRM, campaigns and more.',
    canonicalPath: '/features',
  });

  return (
    <PublicLayout>
      <PageHero
        eyebrow={tour ? 'Product tour' : 'All features'}
        title="One cloud for reviews, marketing and teamwork"
        subtitle="Each feature shows what works today, what needs a one-time setup and what is still rolling out."
      >
        <HeroButton to="/register">Get started</HeroButton>
        <HeroButton to="/pricing" ghost>See prices</HeroButton>
      </PageHero>

      {FEATURE_GROUPS.map((group, i) => (
        <section key={group} className={i % 2 ? 'py-14 bg-gradient-to-b from-indigo-50 to-pink-50' : 'py-14'}>
          <Container>
            <SectionTitle eyebrow={group} title={`${group} features`} />
            <FeatureGrid items={FEATURES.filter((f) => f.group === group)} />
          </Container>
        </section>
      ))}
      <CtaBand />
    </PublicLayout>
  );
};

export const FeaturesPage: React.FC<{ mode?: 'overview' | 'tour' }> = ({ mode }) => {
  const { slug } = useParams<{ slug?: string }>();
  const feature = findFeature(slug);

  if (!slug) return <FeatureIndex tour={mode === 'tour'} />;
  if (!feature) return <Navigate to="/features" replace />;
  return <FeatureDetail key={feature.slug} slug={feature.slug} />;
};

const FeatureDetail: React.FC<{ slug: string }> = ({ slug }) => {
  const feature = findFeature(slug)!;
  const related = FEATURES.filter((f) => f.group === feature.group && f.slug !== feature.slug).slice(0, 3);

  usePageMeta({
    title: feature.name,
    description: feature.summary,
    canonicalPath: `/features/${feature.slug}`,
    jsonLd: faqJsonLd(feature.faqs),
  });

  return (
    <PublicLayout>
      <PageHero eyebrow={feature.name} title={feature.headline} subtitle={feature.summary} tone={feature.tone}>
        <HeroButton to="/register">Get started</HeroButton>
        <HeroButton to="/contact" ghost>Ask for a demo</HeroButton>
      </PageHero>

      <section className="py-14">
        <Container className="max-w-3xl text-center">
          <StatusBadge status={feature.status} />
          <p className="mt-4 text-[17px] text-slate-700 leading-relaxed">{feature.intro}</p>
          <div className="mt-6 rounded-2xl bg-rose-50 border border-rose-200 p-5 text-left">
            <h2 className="text-[14px] font-bold text-rose-700 uppercase tracking-wider">The problem it solves</h2>
            <p className="mt-2 text-[15px] text-slate-700">{feature.problem}</p>
          </div>
        </Container>
      </section>

      <section className="py-14 bg-gradient-to-b from-indigo-50 to-white">
        <Container>
          <SectionTitle eyebrow="What you get" title="Highlights" />
          <PointGrid items={feature.highlights} />
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <SectionTitle eyebrow="How it works" title="Four simple steps" />
          <Steps items={feature.steps} />
        </Container>
      </section>

      <section className="py-14 bg-gradient-to-b from-pink-50 to-white">
        <Container>
          <SectionTitle eyebrow="Questions" title={`${feature.name} FAQ`} />
          <FaqList items={feature.faqs} />
          {related.length > 0 && (
            <div className="mt-14">
              <SectionTitle eyebrow="Also useful" title="Related features" />
              <FeatureGrid items={related} />
              <p className="mt-8 text-center">
                <Link to="/features" className="font-bold text-indigo-700 underline">See all features</Link>
              </p>
            </div>
          )}
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};
