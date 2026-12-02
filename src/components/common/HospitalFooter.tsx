import React from 'react';

export const HospitalFooter: React.FC = () => {
  return (
    <footer className="w-full py-3 px-6 border-t border-slate-200/80 bg-white/80 text-slate-500 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 mt-auto">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-slate-900 text-white flex items-center justify-center font-black text-[10px]">
          NM
        </div>
        <span className="font-bold text-slate-800 text-[11px] tracking-tight">
          NM Infotech Automation Cloud
        </span>
        <span className="text-[10px] text-slate-400">• Multi-Tenant Platform</span>
      </div>

      <div className="flex items-center gap-4 text-[11px]">
        <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          All Services Operational
        </span>
        <a
          href="https://namanmishra.in"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-600 hover:text-slate-900 font-bold transition-colors flex items-center gap-1"
          title="Naman Mishra Portfolio"
        >
          <span>Created by Naman Mishra</span>
          <span className="text-[9px] px-1 py-0.2 rounded bg-slate-100 font-mono text-slate-700">namanmishra.in</span>
        </a>
      </div>
    </footer>
  );
};
