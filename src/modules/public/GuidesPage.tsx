import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePageMeta } from '@/components/public/usePageMeta';
import { GUIDES, findGuide } from './content/guides';
import { SITE } from './content/site';
import { Guide } from './content/types';
import { Container, CtaBand, PageHero, TONES } from './components/ui';

const GuideCards: React.FC<{ items: Guide[] }> = ({ items }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((g) => (
      <Link
        key={g.slug}
        to={`/resources/guides/${g.slug}`}
        className={`flex flex-col h-full rounded-3xl overflow-hidden bg-white border ${TONES[g.tone].border} transition-all hover:-translate-y-1 hover:shadow-xl`}
      >
        <span className={`h-2 bg-gradient-to-r ${TONES[g.tone].solid}`} />
        <span className="p-6 flex flex-col flex-1">
          <span className={`inline-flex items-center gap-1 text-[12px] font-bold ${TONES[g.tone].text}`}>
            <Clock className="w-3.5 h-3.5" /> {g.minutes} min read
          </span>
          <span className="mt-2 text-[17px] font-bold text-slate-900">{g.title}</span>
          <span className="mt-2 text-[14px] text-slate-600">{g.summary}</span>
        </span>
      </Link>
    ))}
  </div>
);

const GuideIndex: React.FC = () => {
  usePageMeta({
    title: 'Guides: Google reviews, local SEO and marketing',
    description: 'Practical guides on replying to Google reviews, getting more reviews, local SEO, health camps and marketing approvals.',
    canonicalPath: '/resources/guides',
  });

  return (
    <PublicLayout>
      <PageHero eyebrow="Guides" title="Practical guides for growing your reputation" subtitle="Short, honest and free to read." tone="pink" />
      <section className="py-14">
        <Container>
          <GuideCards items={GUIDES} />
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};

const GuideDetail: React.FC<{ slug: string }> = ({ slug }) => {
  const guide = findGuide(slug)!;

  usePageMeta({
    title: guide.title,
    description: guide.summary,
    canonicalPath: `/resources/guides/${guide.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.summary,
      author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    },
  });

  return (
    <PublicLayout>
      <PageHero eyebrow={`${guide.minutes} min read`} title={guide.title} subtitle={guide.summary} tone={guide.tone} />
      <article className="py-14">
        <Container className="max-w-3xl space-y-8">
          {guide.sections.map((section, i) => (
            <section key={section.heading} className={`rounded-2xl bg-white border ${TONES[guide.tone].border} p-6`}>
              <h2 className="text-xl font-bold text-slate-900">
                <span className={TONES[guide.tone].text}>{i + 1}.</span> {section.heading}
              </h2>
              {section.body.map((p) => (
                <p key={p} className="mt-3 text-[15px] text-slate-700 leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
        </Container>
      </article>
      <section className="pb-6">
        <Container>
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">Keep reading</h2>
          <GuideCards items={GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3)} />
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};

export const GuidesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  if (!slug) return <GuideIndex />;
  if (!findGuide(slug)) return <Navigate to="/resources/guides" replace />;
  return <GuideDetail key={slug} slug={slug} />;
};
