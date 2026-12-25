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
    'abyss-liquid text-[#F5F4FF] border border-[#A78BFA]/35 hover:text-white active:translate-y-px',
  secondary:
    'abyss-neumo abyss-neumo-hover text-[#F5F4FF] hover:text-white',
  outline:
    'bg-[#101329]/55 text-[#F5F4FF] border border-[#A5A7C4]/22 hover:border-[#A78BFA]/55 hover:bg-[#17182B]/85 active:bg-[#17182B]',
  ghost:
    'bg-transparent text-[#A5A7C4] hover:text-[#F5F4FF] hover:bg-[#17182B]/80 active:bg-[#17182B] border border-transparent',
  danger:
    'bg-rose-500/12 text-rose-200 hover:bg-rose-500/22 active:bg-rose-500/28 border border-rose-400/35 hover:border-rose-300/55',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-[10px]',
  md: 'h-10 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-xl',
  icon: 'h-10 w-10 p-0 rounded-xl justify-center',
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
          'relative inline-flex items-center justify-center font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer select-none',
          'transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-200 ease-out',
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
