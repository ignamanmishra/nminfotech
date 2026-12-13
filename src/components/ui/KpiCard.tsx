import React from 'react';
import { cn } from '@/utils/cn';

type KpiAccent = 'violet' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink' | 'surface';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  accent?: KpiAccent;
  trend?: string;
  loading?: boolean;
  className?: string;
}

const ACCENT_MAP: Record<KpiAccent, string> = {
  violet: 'bg-gradient-to-br from-[#5B5BF6] to-[#7C3AED] text-white border-transparent shadow-md shadow-[#5B5BF6]/20',
  blue: 'bg-gradient-to-br from-[#168BFA] to-[#12BDEB] text-white border-transparent shadow-md shadow-[#168BFA]/20',
  cyan: 'bg-gradient-to-br from-[#06B6D4] to-[#168BFA] text-white border-transparent shadow-md shadow-[#06B6D4]/20',
  green: 'bg-gradient-to-br from-[#13B981] to-teal-600 text-white border-transparent shadow-md shadow-[#13B981]/20',
  orange: 'bg-gradient-to-br from-[#F59E0B] to-orange-500 text-white border-transparent shadow-md shadow-[#F59E0B]/20',
  pink: 'bg-gradient-to-br from-[#E83EBC] to-[#5B5BF6] text-white border-transparent shadow-md shadow-[#E83EBC]/20',
  surface: 'bg-white text-[#0F172A] border-[#E6E8F0] shadow-xs',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accent = 'surface',
  trend,
  loading = false,
  className,
}) => {
  const isSolid = accent !== 'surface';
  return (
    <div
      className={cn(
        'rounded-[18px] border p-5 transition-all duration-150 hover:-translate-y-0.5',
        ACCENT_MAP[accent],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'text-[12px] font-bold uppercase tracking-wider',
            isSolid ? 'text-white/85' : 'text-[#5B647A]'
          )}
        >
          {title}
        </span>
        {icon && (
          <div
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
              isSolid ? 'bg-white/20 text-white' : 'bg-[#EEF0FF] text-[#5B5BF6]'
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-8 w-24 rounded-lg bg-current/15 animate-pulse mt-2.5" />
      ) : (
        <div className="text-[28px] sm:text-[32px] font-bold tracking-tight leading-tight mt-2">
          {value}
        </div>
      )}

      {(subtitle || trend) && (
        <div className="flex items-center justify-between gap-2 mt-2 text-[12px]">
          <span className={isSolid ? 'text-white/85' : 'text-[#5B647A]'}>{subtitle}</span>
          {trend && (
            <span
              className={cn(
                'font-bold px-2 py-0.5 rounded-full',
                isSolid ? 'bg-white/20 text-white' : 'bg-[#EEF0FF] text-[#5B5BF6]'
              )}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
