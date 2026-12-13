import React from 'react';

/** The header band used at the top of every panel page. */
export const PageHero: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, icon, eyebrow, actions }) => (
  <header className="relative rounded-[26px] bg-[#0B1026] text-white px-5 py-6 sm:px-8 sm:py-7">
    <div className="absolute inset-0 overflow-hidden rounded-[26px] pointer-events-none">
      <div className="absolute -top-24 right-10 w-72 h-72 rounded-full bg-[#5B5BF6]/55 blur-[80px]" />
      <div className="absolute -bottom-28 left-1/3 w-72 h-72 rounded-full bg-[#EC4899]/30 blur-[90px]" />
      <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#22D3EE]/25 blur-[70px]" />
    </div>
    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
      <div className="flex items-start gap-4 min-w-0">
        {icon && (
          <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#8B5CF6] flex items-center justify-center shrink-0 shadow-lg shadow-indigo-900/50">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300 mb-1">{eyebrow}</p>}
          <h1 className="text-[26px] sm:text-[30px] leading-tight font-bold">{title}</h1>
          {subtitle && <p className="mt-1.5 text-[15px] text-slate-300 max-w-2xl">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center flex-wrap gap-2.5 shrink-0">{actions}</div>}
    </div>
  </header>
);
