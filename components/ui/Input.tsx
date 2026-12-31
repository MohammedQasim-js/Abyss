'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, helperText, error, id, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const message = error || helperText;
    const describedBy = [ariaDescribedBy, message ? messageId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium tracking-[0.02em] text-[#f1e9d8]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-errormessage={error ? messageId : undefined}
          aria-describedby={describedBy}
          className={cn(
            'abyss-field h-11 w-full rounded-[3px] px-3.5 text-sm text-[#f1e9d8] placeholder:text-[#96a1aa]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62c7d6]',
            'disabled:cursor-not-allowed disabled:opacity-45',
            error && '!border-[#e0797b]/65',
            className
          )}
          {...props}
        />
        {error ? (
          <p id={messageId} className="text-xs text-[#f2b7b6]">{error}</p>
        ) : helperText ? (
          <p id={messageId} className="text-xs leading-relaxed text-[#96a1aa]">{helperText}</p>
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
  ({ className, label, helperText, options, id, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    const helperId = `${selectId}-helper`;
    const describedBy = [ariaDescribedBy, helperText ? helperId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-medium tracking-[0.02em] text-[#f1e9d8]"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          aria-describedby={describedBy}
          className={cn(
            'abyss-field h-11 w-full cursor-pointer rounded-[3px] px-3 text-sm text-[#f1e9d8]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62c7d6]',
            'disabled:cursor-not-allowed disabled:opacity-45',
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#11171e] text-[#f1e9d8]">
              {opt.label}
            </option>
          ))}
        </select>
        {helperText && (
          <p id={helperId} className="text-xs leading-relaxed text-[#96a1aa]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Select.displayName = 'Select';

export interface RangeProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  /** Formatted current value shown beside the label. */
  valueLabel?: React.ReactNode;
  helperText?: string;
  /** Optional min/max captions rendered under the rail. */
  minLabel?: React.ReactNode;
  maxLabel?: React.ReactNode;
}

/**
 * Neumorphic range slider in the shared control language.
 * Uses the global `input[type=range]` rail/thumb styling with an optional
 * label row and range captions; native keyboard and touch behavior is kept.
 */
export const Range = React.forwardRef<HTMLInputElement, RangeProps>(
  (
    {
      className,
      label,
      valueLabel,
      helperText,
      minLabel,
      maxLabel,
      id,
      'aria-describedby': ariaDescribedBy,
      'aria-valuetext': ariaValueText,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const rangeId = id ?? generatedId;
    const helperId = `${rangeId}-helper`;
    const describedBy = [ariaDescribedBy, helperText ? helperId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;
    const derivedValueText =
      typeof valueLabel === 'string' || typeof valueLabel === 'number'
        ? String(valueLabel)
        : undefined;

    const control = (
      <input
        ref={ref}
        id={rangeId}
        type="range"
        aria-describedby={describedBy}
        aria-valuetext={ariaValueText ?? derivedValueText}
        className={cn('abyss-range mt-2 w-full', className)}
        {...props}
      />
    );

    if (!label && !valueLabel && !minLabel && !maxLabel && !helperText) {
      return control;
    }

    return (
      <div className="w-full">
        {(label || valueLabel) && (
          <div className="flex items-center justify-between gap-3 text-xs">
            {label && (
              <label htmlFor={rangeId} className="font-medium text-[#f1e9d8]">
                {label}
              </label>
            )}
            {valueLabel !== undefined && (
              <span className="font-mono text-[#62c7d6] tabular-nums">{valueLabel}</span>
            )}
          </div>
        )}
        {control}
        {(minLabel || maxLabel) && (
          <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#96a1aa]/75">
            <span>{minLabel}</span>
            <span>{maxLabel}</span>
          </div>
        )}
        {helperText && (
          <p id={helperId} className="mt-1 text-xs leading-relaxed text-[#96a1aa]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Range.displayName = 'Range';

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Accessible name for the group. */
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Single-select segmented control built on the shared `.abyss-segmented`
 * primitive. Supports roving arrow-key navigation within the group.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onValueChange,
  label,
  size = 'md',
  className,
}: SegmentedControlProps<T>) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      return;
    }
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button[role="radio"]:not([disabled])'
      )
    );
    if (buttons.length === 0) return;
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % buttons.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = buttons.length - 1;
    }
    event.preventDefault();
    const next = buttons[nextIndex];
    next.focus();
    const option = options.find((opt) => String(opt.value) === next.dataset.value);
    if (option) onValueChange(option.value);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={cn(
        'abyss-segmented max-w-full',
        size === 'sm' && 'gap-0.5 p-0.5',
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-value={option.value}
            data-active={active ? 'true' : undefined}
            tabIndex={active ? 0 : -1}
            disabled={option.disabled}
            onClick={() => onValueChange(option.value)}
            className={cn(
              'abyss-segmented-item',
              size === 'sm' && 'px-2.5 py-1 text-[11px]',
              option.disabled && 'cursor-not-allowed opacity-45'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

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
        <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-[#f1e9d8]">
          {label}
        </label>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-[#96a1aa]">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn('abyss-toggle shrink-0', disabled && 'cursor-not-allowed')}
      >
        <span className="abyss-toggle-thumb" aria-hidden="true" />
      </button>
    </div>
  );
}
