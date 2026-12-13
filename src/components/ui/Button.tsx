import React from 'react';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  ...props
}) => {
  const variantStyles = {
    primary:
      'bg-[#5B5BF6] hover:bg-[#4A47E0] text-white shadow-xs border border-transparent',
    secondary:
      'bg-[#EEF0FF] hover:bg-[#E6E8F0] text-[#0F172A] border border-[#E6E8F0]',
    outline:
      'bg-white hover:bg-[#F6F7FB] text-[#0F172A] border border-[#E6E8F0]',
    ghost:
      'bg-transparent hover:bg-[#EEF0FF]/70 text-[#5B647A] hover:text-[#0F172A]',
    danger:
      'bg-[#EF4444] hover:bg-rose-600 text-white shadow-xs border border-transparent',
    teal:
      'bg-[#13B981] hover:bg-emerald-600 text-white shadow-xs border border-transparent',
  };

  const sizeStyles = {
    sm: 'text-[13px] font-semibold min-h-[36px] px-3.5 py-1.5 rounded-xl gap-1.5',
    md: 'text-[14px] font-semibold min-h-[42px] px-4 py-2 rounded-xl gap-2',
    lg: 'text-[15px] font-bold min-h-[44px] px-5 py-2.5 rounded-xl gap-2.5',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center transition-all duration-150 ease-out active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#5B5BF6]/30',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
};
