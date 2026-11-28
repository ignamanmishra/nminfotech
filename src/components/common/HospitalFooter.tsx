import React from 'react';
import { ShieldCheck, Activity } from 'lucide-react';

export const HospitalFooter: React.FC = () => {
  return (
    <footer
      id="hospital-fixed-footer"
      className="fixed bottom-0 left-0 right-0 w-full py-1 z-2000 overflow-hidden select-none border-t border-indigo-400/20 shadow-[0_-4px_20px_rgba(112,101,240,0.15)]"
      style={{ background: 'linear-gradient(90deg, #3a57e8 0%, #7065f0 50%, #5e52e4 100%)' }}
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-white/10"></div>
      <div className="max-w-full mx-auto px-4 md:px-10 relative z-10">
        
        {/* 📱 MOBILE VIEW */}
        <div className="flex flex-col items-center justify-center md:hidden py-0.5">
          <a
            href="https://www.sbhhospital.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 no-underline text-white"
          >
            <ShieldCheck size={11} className="text-white" />
            <span className="text-[9px] font-black text-white uppercase tracking-widest leading-none">
              SBH Group Of Hospitals
            </span>
          </a>
          <a
            href="https://namanmishra.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 no-underline mt-1 opacity-95 hover:opacity-100 text-white transition-opacity"
            title="Visit Developer Portfolio — Naman Mishra"
          >
            <span className="text-[8px] font-bold text-white/90 uppercase tracking-widest italic leading-none">
              Architected by{' '}
              <span className="ml-1 text-[9px] font-black text-white uppercase tracking-widest not-italic">
                Naman Mishra
              </span>
            </span>
            <span className="bg-white rounded-[4px] px-1 py-[2px] flex items-center justify-center text-[8px] font-black text-[#7065f0] shadow-xs">
              NM
            </span>
          </a>
        </div>
        {/* 💻 DESKTOP VIEW */}
        <div className="hidden md:flex items-center justify-between gap-6 h-6 text-white">
          {/* Left System Status Badge */}
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-md shadow-xs">
              <Activity size={11} className="text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[9px] font-black text-white uppercase tracking-widest leading-none">
                SBH INTEL
              </span>
              <span className="text-[7.5px] font-extrabold text-white/80 tracking-wider mt-0.5">
                SYSTEM OPERATIONAL
              </span>
            </div>
          </div>
          {/* Center Hospital Link */}
          <a
            href="https://www.sbhhospital.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 py-0.5 px-3 bg-white/15 hover:bg-white/25 rounded-full border border-white/25 backdrop-blur-lg transition-all transform hover:scale-105 group no-underline shadow-xs text-white"
          >
            <ShieldCheck size={11} className="text-white" />
            <span className="text-[9px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-1 leading-none">
              SBH Group Of Hospitals
            </span>
          </a>
          {/* Right Architected By Link */}
          <a
            href="https://namanmishra.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col text-right group no-underline hover:opacity-100 text-white transition-opacity"
            title="Visit Developer Portfolio — Naman Mishra"
          >
            <span className="text-[7.5px] font-bold text-white/80 uppercase tracking-widest italic leading-none mb-0.5">
              Architected by
            </span>
            <span className="text-[9.5px] font-black text-white uppercase tracking-widest flex items-center justify-end gap-1.5 leading-none text-white">
              Naman Mishra
              <span className="bg-white rounded-[4px] px-1 py-[2px] flex items-center justify-center text-[8px] font-black text-[#7065f0] shadow-xs group-hover:scale-110 transition-transform">
                NM
              </span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default HospitalFooter;
