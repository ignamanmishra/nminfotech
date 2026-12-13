import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, CheckCircle2, Sparkles, Star } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { ScrollReveal } from '@/components/public/MotionPrimitives';
import { usePageMeta } from '@/components/public/usePageMeta';
import { DEFAULT_SAAS_PLANS, fetchPlans } from '@/services/saas/plansService';
import { Plan } from '@/types/saas';
import { FEATURES } from './content/features';
import { INDUSTRIES } from './content/industries';
import { GUIDES } from './content/guides';
import { AUTOMATIONS, AUTOMATION_STEPS } from './content/automation';
import { HOME_FAQS, SITE } from './content/site';
import {
  Container, CtaBand, FaqList, FeatureGrid, HeroButton, IndustryGrid, PointGrid, SectionTitle, Steps, TONES, faqJsonLd,
} from './components/ui';

export const LandingPage: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_SAAS_PLANS);

  useEffect(() => {
    fetchPlans().then((rows) => {
      if (Array.isArray(rows) && rows.length > 0) setPlans(rows);
    });
  }, []);

  usePageMeta({
    title: 'RIAVRA Automation Cloud — Google review automation, CRM and approvals',
    description: SITE.description,
    canonicalPath: '/',
    jsonLd: faqJsonLd(HOME_FAQS),
  });

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#5B5BF6] via-fuchsia-600 to-orange-500 text-white">
        <div aria-hidden="true" className="absolute -top-24 -left-20 w-96 h-96 rounded-full bg-cyan-300/30 blur-3xl riavra-float" />
        <div aria-hidden="true" className="absolute -bottom-32 right-0 w-[28rem] h-[28rem] rounded-full bg-yellow-300/30 blur-3xl riavra-float" />
        <Container className="relative py-16 sm:py-24 grid gap-12 lg:grid-cols-[1.15fr_1fr] items-center">
          <div className="riavra-fade-up">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-[13px] font-bold">
              <Sparkles className="w-4 h-4" /> Automation included in every plan
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.1] tracking-tight text-white">
              Your Google reviews, answered automatically
            </h1>
            <p className="mt-5 text-[17px] sm:text-[19px] text-white/90 max-w-xl leading-relaxed">
              RIAVRA collects reviews, replies to them, alerts your managers about complaints and keeps approvals, leads and campaigns in one colourful workspace. From ₹599 a month.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <HeroButton to="/register">Register your company</HeroButton>
              <HeroButton to="/automation" ghost>See what is automated</HeroButton>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-semibold">
              {['No per-reply charge', 'Your own company workspace', 'Hindi and English replies'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-lime-300" /> {t}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-white/15 border border-white/30 p-4 backdrop-blur-xl shadow-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider mb-3 text-white/80">Illustration of the flow (sample text)</p>
            <div className="rounded-2xl bg-white text-slate-900 p-4">
              <div className="flex gap-0.5 text-amber-500" aria-label="5 stars">
                {Array.from({ length: 5 }, (_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="mt-2 text-[14px]">“Staff was very helpful and the visit was quick.”</p>
              <div className="mt-3 rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-[13px]">
                <span className="font-bold text-indigo-700">Automatic reply</span>
                <p className="mt-1 text-slate-700">Thank you for the kind words about our team. We are glad your visit was smooth and look forward to seeing you again.</p>
              </div>
            </div>
            <div className="mt-3 rounded-2xl bg-white text-slate-900 p-4 flex gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0"><BellRing className="w-5 h-5" /></span>
              <p className="text-[13px]"><span className="font-bold block">A low rating arrives</span>Your managers get an email with the comment, and a calm apology is posted.</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionTitle eyebrow="Automation" title="Work that happens while you are busy" />
          <PointGrid items={AUTOMATIONS} />
          <p className="mt-8 text-center">
            <Link to="/automation" className="font-bold text-[#5B5BF6] underline">How the automation works and what it costs</Link>
          </p>
        </Container>
      </section>

      <section className="py-16 bg-gradient-to-b from-indigo-50 to-pink-50">
        <Container>
          <SectionTitle eyebrow="Start" title="Four steps to autopilot" />
          <Steps items={AUTOMATION_STEPS} />
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionTitle eyebrow="Features" title="Everything in one place" subtitle="Each card shows whether the feature is live today, needs a one-time setup or is still rolling out." />
          <ScrollReveal>
            <FeatureGrid items={FEATURES.slice(0, 9)} />
          </ScrollReveal>
          <p className="mt-8 text-center">
            <Link to="/features" className="inline-flex h-12 px-7 items-center rounded-2xl bg-[#5B5BF6] text-white font-bold">
              See all {FEATURES.length} features
            </Link>
          </p>
        </Container>
      </section>

      <section className="py-16 bg-gradient-to-b from-emerald-50 to-sky-50">
        <Container>
          <SectionTitle eyebrow="Industries" title="Made for businesses that live on reputation" />
          <IndustryGrid items={INDUSTRIES.slice(0, 6)} />
          <p className="mt-8 text-center">
            <Link to="/industries" className="font-bold text-[#5B5BF6] underline">All industries</Link>
          </p>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionTitle eyebrow="Pricing" title="Low monthly price, clear limits" />
          <div className="grid gap-5 md:grid-cols-3">
            {plans.slice(0, 3).map((plan, i) => {
              const tone = TONES[(['sky', 'violet', 'pink'] as const)[i]];
              return (
                <div key={plan.id} className={`rounded-3xl border-2 ${tone.border} ${tone.soft} p-6 flex flex-col`}>
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <p className="mt-1 text-[13px] text-slate-600 flex-1">{plan.description}</p>
                  <p className={`mt-4 text-4xl font-bold ${tone.text}`}>
                    ₹{plan.priceMonthly.toLocaleString('en-IN')}
                    <span className="text-[13px] font-medium text-slate-500">/month</span>
                  </p>
                  <Link to="/pricing" className={`mt-4 h-11 rounded-xl bg-gradient-to-r ${tone.solid} text-white font-bold text-[14px] flex items-center justify-center`}>
                    Compare plans
                  </Link>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="py-16 bg-gradient-to-b from-amber-50 to-white">
        <Container>
          <SectionTitle eyebrow="Learn" title="Free guides" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GUIDES.slice(0, 4).map((g) => (
              <Link key={g.slug} to={`/resources/guides/${g.slug}`} className={`rounded-2xl bg-white border ${TONES[g.tone].border} p-5 hover:shadow-lg`}>
                <span className={`block h-1.5 w-12 rounded-full bg-gradient-to-r ${TONES[g.tone].solid}`} />
                <span className="mt-3 block text-[15px] font-bold text-slate-900">{g.title}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionTitle eyebrow="Questions" title="Frequently asked" />
          <FaqList items={HOME_FAQS} />
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};
