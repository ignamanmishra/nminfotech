import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';

interface BaseFieldProps {
  label?: string;
  error?: string;
  hint?: string;
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const fieldId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={fieldId} className="block text-[13px] font-semibold text-[#0F172A]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          className={cn(
            'w-full min-h-[42px] px-3.5 py-2 rounded-xl border bg-white text-[14px] text-[#0F172A] placeholder:text-[#5B647A]/70 transition-colors',
            'focus:outline-hidden focus:ring-2 focus:ring-[#5B5BF6]/25 focus:border-[#5B5BF6]',
            error ? 'border-[#EF4444]' : 'border-[#E6E8F0]',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-[12px] font-medium text-[#EF4444]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[#5B647A]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = 'Input';

export const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const fieldId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={fieldId} className="block text-[13px] font-semibold text-[#0F172A]">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={fieldId}
            type={visible ? 'text' : 'password'}
            className={cn(
              'w-full min-h-[42px] pl-3.5 pr-11 py-2 rounded-xl border bg-white text-[14px] text-[#0F172A] placeholder:text-[#5B647A]/70 transition-colors',
              'focus:outline-hidden focus:ring-2 focus:ring-[#5B5BF6]/25 focus:border-[#5B5BF6]',
              error ? 'border-[#EF4444]' : 'border-[#E6E8F0]',
              className
            )}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B647A] hover:text-[#0F172A] p-1 cursor-pointer"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {error ? (
          <p className="text-[12px] font-medium text-[#EF4444]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[#5B647A]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
PasswordInput.displayName = 'PasswordInput';

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>,
    BaseFieldProps {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const fieldId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={fieldId} className="block text-[13px] font-semibold text-[#0F172A]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={fieldId}
          className={cn(
            'w-full min-h-[42px] px-3.5 py-2 rounded-xl border bg-white text-[14px] text-[#0F172A] transition-colors',
            'focus:outline-hidden focus:ring-2 focus:ring-[#5B5BF6]/25 focus:border-[#5B5BF6]',
            error ? 'border-[#EF4444]' : 'border-[#E6E8F0]',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-[12px] font-medium text-[#EF4444]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[#5B647A]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = 'Select';
