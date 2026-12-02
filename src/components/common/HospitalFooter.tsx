import React from 'react';

export const HospitalFooter: React.FC = () => {
  return (
    <footer className="w-full py-3 px-6 border-t border-slate-200/80 bg-white/80 text-slate-500 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 mt-auto">
      <div className="flex items-center gap-2">
        <img
          src="/nm-logo.jpg"
          alt="NM Infotech"
          className="w-6 h-6 rounded-md object-contain bg-white border border-slate-200"
        />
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
          href="https://digikhojindia.online"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-600 hover:text-slate-900 font-bold transition-colors flex items-center gap-1"
          title="NM Infotech"
        >
          <span>Powered by</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-800">NM Infotech</span>
        </a>
      </div>
    </footer>
  );
};
