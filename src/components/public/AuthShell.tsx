import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BellRing, Building2, ShieldCheck, Sparkles, Star, type LucideIcon } from 'lucide-react';
import { RiavraLogo } from '@/components/ui/RiavraLogo';
import './auth.css';

export interface ShellPoint {
  icon: LucideIcon;
  title: string;
  text: string;
}

const FEATURES: ShellPoint[] = [
  { icon: Star, title: 'Google reviews in one place', text: 'New reviews arrive on their own, checked every two minutes.' },
  { icon: Sparkles, title: 'Automatic replies', text: 'Switch on AI replies for happy and unhappy customers.' },
  { icon: BellRing, title: 'Complaint alerts', text: 'Low ratings are emailed to your managers.' },
  { icon: Building2, title: 'Your own workspace', text: 'Every company and branch stays separate.' },
];

interface AuthShellProps {
  children: React.ReactNode;
  wide?: boolean;
  heading?: React.ReactNode;
  points?: ShellPoint[];
  /** Extra panel under the points, for example the live plan summary. */
  panel?: React.ReactNode;
}

/** Shared layout of the sign-in and registration screens. */
export const AuthShell: React.FC<AuthShellProps> = ({ children, wide = false, heading, points = FEATURES, panel }) => (
  <div className="riavra-auth auth-stage min-h-screen lg:grid lg:grid-cols-12 text-[#0F172A]">
    <aside className="auth-aside hidden lg:flex lg:col-span-5 xl:col-span-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto flex-col justify-between gap-8 p-8 xl:p-12 text-white">
      <Link to="/" className="self-start">
        <RiavraLogo variant="light" subtitle="Automation Cloud" />
      </Link>

      <div className="auth-rise">
        <h1 className="text-[30px] xl:text-[36px] leading-[1.15] font-bold text-white">
          {heading ?? (
            <>
              Your reviews answered,{' '}
              <span className="bg-gradient-to-r from-[#FDE68A] via-[#F9A8D4] to-[#67E8F9] bg-clip-text text-transparent">
                even while you sleep
              </span>
            </>
          )}
        </h1>
        <ul className="mt-7 space-y-3">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-3.5">
              <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-[13px] text-indigo-100/80 mt-0.5">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        {panel}
      </div>

      <p className="flex items-center gap-2 text-xs text-indigo-100/70">
        <ShieldCheck className="w-4 h-4 text-emerald-300" /> Encrypted connection • Managed by Naman Mishra
      </p>
    </aside>

    <main className="lg:col-span-7 xl:col-span-8 min-h-screen flex flex-col items-center justify-center px-3 sm:px-8 py-6 sm:py-10">
      <div className={`w-full ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
        <div className="flex items-center justify-between gap-3 mb-5">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-500 hover:text-[#5B5BF6]">
            <ArrowLeft className="w-4 h-4" /> Website
          </Link>
          <Link to="/" className="lg:hidden">
            <RiavraLogo variant="dark" subtitle="Automation Cloud" />
          </Link>
        </div>
        <div className="auth-rise rounded-[28px] border border-white bg-white/95 p-5 sm:p-9 shadow-[0_30px_80px_-40px_rgba(49,46,129,0.45)]">
          {children}
        </div>
      </div>
    </main>
  </div>
);
