import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Rocket } from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePageMeta } from '@/components/public/usePageMeta';
import { SITE } from './content/site';
import { LeadForm } from './components/LeadForm';
import { Container, PageHero } from './components/ui';

export const ContactPage: React.FC = () => {
  usePageMeta({
    title: 'Contact us or ask for a demo',
    description: `Ask RIAVRA for a demo or a price. Send the form or email ${SITE.email}.`,
    canonicalPath: '/contact',
  });

  return (
    <PublicLayout>
      <PageHero eyebrow="Contact" title="Tell us about your business" subtitle="Send the form and you will get a confirmation email right away." tone="sky" />
      <section className="py-14">
        <Container className="grid gap-8 lg:grid-cols-[1fr_1.4fr] items-start">
          <div className="space-y-4">
            <a href={`mailto:${SITE.email}`} className="flex items-center gap-4 rounded-3xl bg-indigo-50 border border-indigo-200 p-5">
              <span className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center"><Mail className="w-6 h-6" /></span>
              <span>
                <span className="block text-[13px] font-bold text-indigo-700">Email</span>
                <span className="block text-[15px] font-bold text-slate-900 break-all">{SITE.email}</span>
              </span>
            </a>
            <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-5">
              <h2 className="text-[16px] font-bold text-slate-900">What we can help with</h2>
              <ul className="mt-3 space-y-2 text-[14px] text-slate-700">
                {['A demo on your own business', 'Choosing the right plan', 'Connecting Google Business Profile', 'Several branches or a group', 'Features you need that are still rolling out'].map((t) => (
                  <li key={t} className="flex gap-2"><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" /> {t}</li>
                ))}
              </ul>
            </div>
            <Link to="/register" className="flex items-center gap-4 rounded-3xl bg-gradient-to-r from-pink-500 to-orange-500 text-white p-5">
              <Rocket className="w-8 h-8 shrink-0" />
              <span>
                <span className="block font-bold">Ready to start?</span>
                <span className="block text-[13px] text-white/90">Register your company directly.</span>
              </span>
            </Link>
          </div>
          <LeadForm />
        </Container>
      </section>
    </PublicLayout>
  );
};
