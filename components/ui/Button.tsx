'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingLabel?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#6D4AFF] text-[#F5F4FF] hover:bg-[#5C39F0] active:bg-[#4F2EE0] border border-transparent shadow-sm',
  secondary:
    'bg-[#17182B] text-[#F5F4FF] hover:bg-[#1F213B] active:bg-[#252847] border border-[#A5A7C4]/22',
  outline:
    'bg-transparent text-[#F5F4FF] hover:bg-[#17182B]/70 active:bg-[#17182B] border border-[#A5A7C4]/25 hover:border-[#A78BFA]/55',
  ghost:
    'bg-transparent text-[#A5A7C4] hover:text-[#F5F4FF] hover:bg-[#17182B]/80 active:bg-[#17182B] border border-transparent',
  danger:
    'bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 active:bg-rose-500/30 border border-rose-400/35',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-lg',
  icon: 'h-10 w-10 p-0 rounded-lg justify-center',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingLabel,
      disabled,
      type = 'button',
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;
    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer select-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#50C6E8]',
          'disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            {loadingLabel ? <span>{loadingLabel}</span> : children}
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
