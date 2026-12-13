import React from 'react';
import { cn } from '@/utils/cn';

export interface TabOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface TabsProps {
  items: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ items, activeId, onChange, className }) => {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#EEF0FF]/70 border border-[#E6E8F0]',
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer',
              active
                ? 'bg-[#5B5BF6] text-white shadow-xs'
                : 'text-[#5B647A] hover:text-[#0F172A] hover:bg-white/70'
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-[12px] font-bold leading-none',
                  active ? 'bg-white/20 text-white' : 'bg-white text-[#0F172A]'
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
