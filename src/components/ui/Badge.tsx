import React from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'teal' | 'demo';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'sm',
  children,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    primary: 'bg-[#eff0fe] text-[#7065f0] border-[#7065f0]/20',
    success: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    warning: 'bg-amber-50 text-amber-600 border-amber-200',
    danger: 'bg-rose-50 text-rose-600 border-rose-200',
    info: 'bg-sky-50 text-sky-600 border-sky-200',
    teal: 'bg-teal-50 text-[#3bb7b8] border-teal-200',
    demo: 'bg-[#eff0fe] text-[#7065f0] border-[#7065f0]/30 font-mono',
  };

  const sizeStyles = {
    sm: 'text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border',
    md: 'text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-xl border',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 leading-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
