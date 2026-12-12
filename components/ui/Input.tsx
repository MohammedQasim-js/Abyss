'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, helperText, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-[#F5F4FF]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            'h-10 w-full rounded-lg border bg-[#090B1B] px-3.5 text-sm text-[#F5F4FF] placeholder:text-[#A5A7C4]/55 transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#50C6E8]',
            'disabled:cursor-not-allowed disabled:opacity-45',
            error
              ? 'border-rose-400/60 focus:border-rose-400'
              : 'border-[#A5A7C4]/22 hover:border-[#A5A7C4]/40 focus:border-[#6D4AFF]',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-rose-300">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-[#A5A7C4]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, helperText, options, id, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-xs font-medium text-[#F5F4FF]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'h-10 w-full rounded-lg border border-[#A5A7C4]/22 bg-[#090B1B] px-3 text-sm text-[#F5F4FF] transition-colors',
            'hover:border-[#A5A7C4]/40 focus:border-[#6D4AFF]',
            'disabled:cursor-not-allowed disabled:opacity-45',
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#101329] text-[#F5F4FF]">
              {opt.label}
            </option>
          ))}
        </select>
        {helperText && <p className="text-xs text-[#A5A7C4]">{helperText}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
}: SwitchProps) {
  const id = React.useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm font-medium text-[#F5F4FF] cursor-pointer">
          {label}
        </label>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-[#A5A7C4]">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150',
          checked
            ? 'border-[#6D4AFF] bg-[#6D4AFF]'
            : 'border-[#A5A7C4]/25 bg-[#090B1B]',
          disabled && 'cursor-not-allowed opacity-45'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-4 w-4 rounded-full bg-[#F5F4FF] transition-transform duration-150',
            checked ? 'translate-x-5' : 'translate-x-1'
          )}
        />
      </button>
    </div>
  );
}
