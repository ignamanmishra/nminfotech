import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  hover = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'fluent-card p-6 bg-white border border-[#f0f1f8]',
        hover && 'fluent-card-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
