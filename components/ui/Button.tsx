'use client';

import * as React from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingLabel?: string;
  /** Floating action button: pill-shaped, elevated accent control. */
  fab?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'abyss-btn-primary',
  secondary: 'abyss-btn-secondary',
  outline: 'abyss-btn-outline',
  ghost: 'abyss-btn-ghost',
  danger: 'abyss-btn-danger',
  destructive: 'abyss-btn-danger',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-[3px]',
  md: 'h-10 px-5 text-sm gap-2 rounded-[3px]',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-[3px]',
  icon: 'h-10 w-10 p-0 rounded-[3px] justify-center',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingLabel,
      fab = false,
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
        data-variant={variant}
        className={cn(
          'abyss-btn shrink-0',
          VARIANT_CLASSES[variant],
          fab ? 'abyss-fab abyss-btn-primary h-12 w-12 rounded-full p-0 text-base' : SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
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

export interface ButtonLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Floating action button: pill-shaped, elevated accent control. */
  fab?: boolean;
}

/**
 * Navigation-styled button. Renders a single anchor (never a button nested
 * inside a link) so keyboard and screen-reader semantics stay valid.
 */
export const ButtonLink = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      fab = false,
      href,
      children,
      ...props
    },
    ref
  ) => (
    <Link
      ref={ref}
      href={href}
      data-variant={variant}
      className={cn(
        'abyss-btn shrink-0',
        VARIANT_CLASSES[variant],
        fab ? 'abyss-fab abyss-btn-primary h-12 w-12 rounded-full p-0 text-base' : SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  )
);
ButtonLink.displayName = 'ButtonLink';
