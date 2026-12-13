import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, BellRing, Briefcase, Building2, Car, CheckCircle2, ChevronRight, GraduationCap,
  HeartPulse, Home, Hotel, LineChart, ListChecks, Lock, Megaphone, MessageCircle, Network, Newspaper,
  Rocket, Scissors, Share2, ShieldCheck, ShoppingBag, Sparkles, Star, Users, Utensils, Wand2, Workflow,
  type LucideIcon,
} from 'lucide-react';
import { ScrollReveal } from '@/components/public/MotionPrimitives';
import { Availability, Faq, Feature, Industry, Point, Tone } from '../content/types';

const ICONS: Record<string, LucideIcon> = {
  BarChart3, BellRing, Briefcase, Building2, Car, GraduationCap, HeartPulse, Home, Hotel, LineChart, ListChecks,
  Lock, Megaphone, MessageCircle, Network, Newspaper, Rocket, Scissors, Share2, ShieldCheck, ShoppingBag,
  Sparkles, Star, Users, Utensils, Wand2, Workflow,
};
export const iconFor = (name: string): LucideIcon => ICONS[name] || Sparkles;

export const TONES: Record<Tone, { solid: string; soft: string; text: string; border: string }> = {
  indigo: { solid: 'from-indigo-500 to-violet-600', soft: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  pink: { solid: 'from-pink-500 to-fuchsia-600', soft: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  emerald: { solid: 'from-emerald-500 to-teal-600', soft: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  amber: { solid: 'from-amber-500 to-orange-600', soft: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  sky: { solid: 'from-sky-500 to-blue-600', soft: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
  violet: { solid: 'from-violet-500 to-purple-700', soft: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
  rose: { solid: 'from-rose-500 to-red-600', soft: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  teal: { solid: 'from-teal-500 to-cyan-600', soft: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
};

export const TONE_ORDER: Tone[] = ['indigo', 'pink', 'emerald', 'amber', 'sky', 'violet', 'rose', 'teal'];

export const Container: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
);

export const PageHero: React.FC<{
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  tone?: Tone;
  children?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, tone = 'indigo', children }) => (
  <section className={`relative overflow-hidden bg-gradient-to-br ${TONES[tone].solid} text-white`}>
    <div aria-hidden="true" className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-yellow-300/30 blur-3xl riavra-float" />
    <div aria-hidden="true" className="absolute -bottom-28 right-0 w-96 h-96 rounded-full bg-cyan-300/30 blur-3xl riavra-float" />
    <Container className="relative py-16 sm:py-20 text-center riavra-fade-up">
      <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-[12px] font-bold uppercase tracking-wider">
        {eyebrow}
      </span>
      <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15] max-w-4xl mx-auto text-white">{title}</h1>
      <p className="mt-4 text-[16px] sm:text-[18px] text-white/90 max-w-2xl mx-auto leading-relaxed">{subtitle}</p>
      {children && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>}
    </Container>
  </section>
);

export const HeroButton: React.FC<{ to: string; ghost?: boolean; children: React.ReactNode }> = ({ to, ghost, children }) => (
  <Link
    to={to}
    className={`h-12 px-7 rounded-2xl font-bold text-[15px] inline-flex items-center gap-2 transition-all hover:-translate-y-0.5 ${
      ghost ? 'bg-white/15 border border-white/40 text-white hover:bg-white/25' : 'bg-white text-slate-900 shadow-xl'
    }`}
  >
    {children}
    {!ghost && <ArrowRight className="w-4 h-4" />}
  </Link>
);

export const SectionTitle: React.FC<{ eyebrow: string; title: string; subtitle?: string }> = ({ eyebrow, title, subtitle }) => (
  <ScrollReveal className="text-center max-w-2xl mx-auto mb-12">
    <span className="inline-block px-3.5 py-1 rounded-full bg-gradient-to-r from-indigo-100 to-pink-100 text-indigo-700 text-[12px] font-bold uppercase tracking-wider">
      {eyebrow}
    </span>
    <h2 className="mt-3 text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">{title}</h2>
    {subtitle && <p className="mt-3 text-[16px] text-slate-600 leading-relaxed">{subtitle}</p>}
  </ScrollReveal>
);

const STATUS_STYLE: Record<Availability, string> = {
  Live: 'bg-emerald-100 text-emerald-800',
  'Needs setup': 'bg-amber-100 text-amber-800',
  'Rolling out': 'bg-sky-100 text-sky-800',
};

export const StatusBadge: React.FC<{ status: Availability }> = ({ status }) => (
  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${STATUS_STYLE[status]}`}>{status}</span>
);

const Card: React.FC<{ to: string; icon: string; tone: Tone; title: string; text: string; badge?: React.ReactNode }> = ({
  to, icon, tone, title, text, badge,
}) => {
  const Icon = iconFor(icon);
  return (
    <Link
      to={to}
      className={`group flex flex-col h-full rounded-3xl border ${TONES[tone].border} ${TONES[tone].soft} p-6 transition-all hover:-translate-y-1 hover:shadow-xl`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${TONES[tone].solid} text-white flex items-center justify-center shadow-md`}>
          <Icon className="w-6 h-6" />
        </span>
        {badge}
      </div>
      <h3 className="mt-4 text-[18px] font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-[14px] text-slate-600 leading-relaxed flex-1">{text}</p>
      <span className={`mt-4 inline-flex items-center gap-1 text-[13px] font-bold ${TONES[tone].text}`}>
        Learn more <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </span>
    </Link>
  );
};

export const FeatureGrid: React.FC<{ items: Feature[] }> = ({ items }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((f) => (
      <Card key={f.slug} to={`/features/${f.slug}`} icon={f.icon} tone={f.tone} title={f.name} text={f.summary} badge={<StatusBadge status={f.status} />} />
    ))}
  </div>
);

export const IndustryGrid: React.FC<{ items: Industry[] }> = ({ items }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((i) => (
      <Card key={i.slug} to={`/industries/${i.slug}`} icon={i.icon} tone={i.tone} title={i.name} text={i.summary} />
    ))}
  </div>
);

export const PointGrid: React.FC<{ items: Point[]; columns?: 2 | 3 }> = ({ items, columns = 3 }) => (
  <div className={`grid gap-4 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`}>
    {items.map((item, i) => {
      const tone = TONES[TONE_ORDER[i % TONE_ORDER.length]];
      return (
        <div key={item.title} className={`rounded-2xl bg-white border ${tone.border} p-5 shadow-xs`}>
          <CheckCircle2 className={`w-5 h-5 ${tone.text}`} />
          <h3 className="mt-3 text-[15px] font-bold text-slate-900">{item.title}</h3>
          <p className="mt-1.5 text-[14px] text-slate-600 leading-relaxed">{item.text}</p>
        </div>
      );
    })}
  </div>
);

export const Steps: React.FC<{ items: Point[] }> = ({ items }) => (
  <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {items.map((item, i) => {
      const tone = TONES[TONE_ORDER[i % TONE_ORDER.length]];
      return (
        <li key={item.title} className={`rounded-2xl ${tone.soft} border ${tone.border} p-5`}>
          <span className={`w-9 h-9 rounded-full bg-gradient-to-br ${tone.solid} text-white font-bold flex items-center justify-center`}>{i + 1}</span>
          <h3 className="mt-3 text-[15px] font-bold text-slate-900">{item.title}</h3>
          <p className="mt-1.5 text-[14px] text-slate-600">{item.text}</p>
        </li>
      );
    })}
  </ol>
);

/** Native details/summary: answers stay in the page for search engines. */
export const FaqList: React.FC<{ items: Faq[] }> = ({ items }) => (
  <div className="max-w-3xl mx-auto space-y-3">
    {items.map((f, i) => (
      <details key={f.q} open={i === 0} className="group rounded-2xl bg-white border border-indigo-100 p-5 shadow-xs">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-[15px] font-bold text-slate-900">
          {f.q}
          <ChevronRight className="w-4 h-4 shrink-0 text-indigo-600 transition-transform group-open:rotate-90" />
        </summary>
        <p className="mt-3 text-[14px] text-slate-600 leading-relaxed">{f.a}</p>
      </details>
    ))}
  </div>
);

export const faqJsonLd = (items: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const CtaBand: React.FC<{ title?: string; text?: string }> = ({
  title = 'Put your reviews and follow-ups on autopilot',
  text = 'Automation is included in every plan. Start from ₹599 per month.',
}) => (
  <section className="py-16">
    <Container>
      <div className="rounded-[32px] bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-orange-500 text-white text-center px-6 py-12 shadow-2xl">
        <h2 className="text-2xl sm:text-4xl font-bold text-white">{title}</h2>
        <p className="mt-3 text-white/90 max-w-xl mx-auto">{text}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <HeroButton to="/register">Register your company</HeroButton>
          <HeroButton to="/contact" ghost>Ask for a demo</HeroButton>
        </div>
      </div>
    </Container>
  </section>
);
