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
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <img
        src="/riavra-logo.svg"
        alt="RIAVRA Automation Cloud logo"
        width={44}
        height={44}
        className={cn('w-11 h-11 shrink-0 rounded-xl shadow-md', variant === 'light' && 'ring-2 ring-white/50')}
      />
      {!collapsed && (
        <div className="min-w-0 leading-tight text-left">
          <div
            className={cn(
              'text-[21px] font-extrabold tracking-[0.04em] truncate',
              variant === 'light'
                ? 'text-white'
                : 'bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#DB2777] bg-clip-text text-transparent'
            )}
            style={{ fontFamily: 'Sora, Geist, sans-serif' }}
          >
            RIAVRA
          </div>
          <div
            className={cn(
              'text-[11px] font-bold tracking-wide truncate',
              variant === 'light' ? 'text-white/80' : 'text-[#475569]'
            )}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
