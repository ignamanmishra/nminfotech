import React from 'react';
import { Check, Clock, IndianRupee } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePageMeta } from '@/components/public/usePageMeta';
import { FEATURES } from './content/features';
import { PRICE_SUMMARY } from './content/site';
import { Container, CtaBand, FaqList, FeatureGrid, HeroButton, PageHero, PointGrid, SectionTitle, Steps, faqJsonLd } from './components/ui';
import { AUTOMATION_FAQS, AUTOMATIONS, AUTOMATION_STEPS, COMPARISON } from './content/automation';

export const AutomationPage: React.FC = () => {
  usePageMeta({
    title: 'Automation included at no extra cost, from ₹599 per month',
    description: 'Automatic Google review replies, review sync every two minutes and complaint alerts are included in every RIAVRA plan. No per-reply charge.',
    canonicalPath: '/automation',
    jsonLd: faqJsonLd(AUTOMATION_FAQS),
  });

  return (
    <PublicLayout>
      <PageHero
        eyebrow="Automation included"
        title="The automation costs nothing extra"
        subtitle="Review sync, automatic replies and complaint alerts come with your plan. No per-reply fee and no separate add-on."
        tone="emerald"
      >
        <HeroButton to="/register">Start from ₹599 / month</HeroButton>
        <HeroButton to="/contact" ghost>Ask for a demo</HeroButton>
      </PageHero>

      <section className="py-14">
        <Container>
          <SectionTitle eyebrow="Runs on its own" title="What happens without you clicking anything" />
          <PointGrid items={AUTOMATIONS} />
        </Container>
      </section>

      <section className="py-14 bg-gradient-to-b from-emerald-50 to-sky-50">
        <Container>
          <SectionTitle eyebrow="Set up once" title="From sign-up to autopilot" />
          <Steps items={AUTOMATION_STEPS} />
        </Container>
      </section>

      <section className="py-14">
        <Container className="max-w-4xl">
          <SectionTitle eyebrow="The difference" title="Doing it by hand or with RIAVRA" />
          <div className="overflow-x-auto rounded-3xl border border-indigo-100 bg-white shadow-xl">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white">
                <tr>
                  <th className="p-4">Task</th>
                  <th className="p-4"><Clock className="inline w-4 h-4 mr-1" /> By hand</th>
                  <th className="p-4"><Check className="inline w-4 h-4 mr-1" /> With RIAVRA</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.task} className="border-t border-indigo-50">
                    <th scope="row" className="p-4 font-bold text-slate-900">{row.task}</th>
                    <td className="p-4 text-slate-600">{row.manual}</td>
                    <td className="p-4 bg-emerald-50 text-emerald-900 font-semibold">{row.riavra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="py-14 bg-gradient-to-b from-amber-50 to-pink-50">
        <Container>
          <SectionTitle eyebrow="Low price" title="Simple monthly plans" subtitle="Yearly billing lowers the effective monthly price." />
          <div className="grid gap-5 md:grid-cols-3">
            {PRICE_SUMMARY.map((p) => (
              <div key={p.code} className="rounded-3xl bg-white border-2 border-amber-200 p-6 text-center">
                <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                <p className="mt-2 text-4xl font-bold text-indigo-700 inline-flex items-center">
                  <IndianRupee className="w-7 h-7" />{p.monthly.toLocaleString('en-IN')}
                </p>
                <p className="text-[13px] text-slate-500">per month, or ₹{p.yearly.toLocaleString('en-IN')} per year</p>
                <ul className="mt-4 space-y-1 text-[14px] text-slate-700">
                  <li>{p.users} team users</li>
                  <li>{p.accounts} connected accounts</li>
                  <li>{p.credits.toLocaleString('en-IN')} AI credits a month</li>
                  <li className="font-bold text-emerald-700">Review automation included</li>
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <SectionTitle eyebrow="Also included" title="Reputation and team features" />
          <FeatureGrid items={FEATURES.filter((f) => f.group === 'Reputation' || f.group === 'Sales & Teams')} />
          <div className="mt-14">
            <SectionTitle eyebrow="Questions" title="About automation and price" />
            <FaqList items={AUTOMATION_FAQS} />
          </div>
        </Container>
      </section>
      <CtaBand />
    </PublicLayout>
  );
};
