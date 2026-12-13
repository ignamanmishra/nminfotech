import React from 'react';
import { cn } from '@/utils/cn';

interface RiavraLogoProps {
  variant?: 'light' | 'dark';
  collapsed?: boolean;
  subtitle?: string;
  className?: string;
}

export const RiavraLogo: React.FC<RiavraLogoProps> = ({
  variant = 'dark',
  collapsed = false,
  subtitle = 'Automation Cloud',
  className,
}) => {
  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div className="w-10 h-10 rounded-xl bg-white/95 p-1.5 shadow-sm border border-[#E6E8F0]/60 flex items-center justify-center shrink-0">
        <img
          src="/RIAVRA_Complete_Antigravity_UI_UX_Package/riavra-logo.svg"
          alt="RIAVRA Automation Cloud"
          className="w-full h-full object-contain"
        />
      </div>
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              'text-[16px] font-bold tracking-tight truncate',
              variant === 'light' ? 'text-white' : 'text-[#0F172A]'
            )}
          >
            RIAVRA
          </div>
          <div
            className={cn(
              'text-[12px] font-semibold tracking-wide truncate',
              variant === 'light' ? 'text-purple-200/85' : 'text-[#5B647A]'
            )}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
