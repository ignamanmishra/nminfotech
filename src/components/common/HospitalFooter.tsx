import React from 'react';

export const HospitalFooter: React.FC = () => {
  return (
    <footer className="w-full py-3 px-6 border-t border-[#E6E8F0] bg-white/90 text-[#5B647A] text-[12px] flex flex-col sm:flex-row items-center justify-between gap-3 mt-auto">
      <div className="flex items-center gap-2.5">
        <img
          src="/RIAVRA_Complete_Antigravity_UI_UX_Package/riavra-logo.svg"
          alt="RIAVRA Automation Cloud"
          className="w-6 h-6 rounded-md object-contain bg-white p-0.5 border border-[#E6E8F0]"
        />
        <span className="font-bold text-[#0F172A] text-[12px] tracking-tight">
          RIAVRA Automation Cloud
        </span>
        <span className="text-[12px] text-[#5B647A]">• Multi-Tenant Platform</span>
      </div>

      <div className="flex items-center gap-4 text-[12px]">
        <span className="flex items-center gap-1.5 text-[#13B981] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#13B981] animate-pulse" />
          All Services Operational
        </span>
        <span className="text-[12px] px-2 py-0.5 rounded-lg bg-[#EEF0FF] font-bold text-[#5B5BF6]">
          RIAVRA Cloud
        </span>
      </div>
    </footer>
  );
};
