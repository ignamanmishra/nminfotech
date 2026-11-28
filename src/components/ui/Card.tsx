import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  glow = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-slate-900/90 border border-slate-800/80 rounded-xl p-5 backdrop-blur-sm transition-all',
        glow && 'hover:border-slate-700 hover:shadow-xl hover:shadow-cyan-950/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
