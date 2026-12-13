import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Building2, Share2, ShieldCheck, Star } from 'lucide-react';
import { RiavraLogo } from '@/components/ui/RiavraLogo';

const FEATURES = [
  { icon: Share2, title: 'Social media automation', text: 'Plan, approve and publish for every business unit.' },
  { icon: Star, title: 'Google review desk', text: 'AI reply drafts and instant escalation for low ratings.' },
  { icon: Bot, title: 'AI content studio', text: 'Captions, campaigns and replies in your brand voice.' },
  { icon: Building2, title: 'Built for hospitals & companies', text: 'Each company gets its own workspace and units.' },
];

/** Shared layout of the sign-in and registration screens. */
export const AuthShell: React.FC<{ children: React.ReactNode; wide?: boolean }> = ({ children, wide = false }) => (
  <div className="riavra-auth min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7FB] text-[#0F172A]">
    <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden flex-col justify-between p-10 xl:p-14 text-white bg-[#0B1026]">
      <div className="absolute -top-32 -right-24 w-[420px] h-[420px] rounded-full bg-[#5B5BF6]/45 blur-[110px] riavra-float" />
      <div className="absolute top-1/2 -left-32 w-[360px] h-[360px] rounded-full bg-[#EC4899]/25 blur-[110px]" />
      <div className="absolute -bottom-32 right-0 w-[360px] h-[360px] rounded-full bg-[#22D3EE]/25 blur-[110px] riavra-float" />

      <Link to="/" className="relative">
        <RiavraLogo variant="light" subtitle="Automation Cloud" />
      </Link>

      <div className="relative max-w-lg">
        <h1 className="text-[34px] xl:text-[42px] leading-[1.12] font-bold">
          Run all your marketing from{' '}
          <span className="bg-gradient-to-r from-[#A5B4FC] via-[#67E8F9] to-[#F9A8D4] bg-clip-text text-transparent">
            one AI command centre
          </span>
        </h1>
        <div className="mt-9 space-y-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-3.5">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5B5BF6] to-[#8B5CF6] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-[13px] text-slate-300 mt-0.5">{text}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative flex items-center gap-2 text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Encrypted sign-in • RIAVRA by NM Infotech</span>
      </div>
    </aside>

    <main className="lg:col-span-7 flex flex-col items-center justify-center px-4 sm:px-8 py-10">
      <div className={`w-full ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        <Link to="/" className="lg:hidden flex justify-center mb-6">
          <RiavraLogo variant="dark" subtitle="Automation Cloud" />
        </Link>
        <div className="rounded-[28px] border border-[#E6E8F0] bg-white p-6 sm:p-9 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.35)]">
          {children}
        </div>
      </div>
    </main>
  </div>
);
