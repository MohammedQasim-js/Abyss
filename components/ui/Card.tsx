'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassPanel } from './Glass';

export type CardVariant = 'default' | 'elevated' | 'subtle' | 'interactive';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

/**
 * Backwards-compatible Card export. Delegates to the canonical glass
 * primitives so existing screens and new GlassCard consumers share one surface.
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const rounded = 'rounded-[var(--abyss-radius-lg)]';

    if (variant === 'elevated') {
      return (
        <GlassPanel
          ref={ref}
          variant="elevated"
          className={cn(rounded, className)}
          {...props}
        />
      );
    }

    if (variant === 'subtle') {
      return (
        <GlassCard ref={ref} variant="subtle" className={cn(rounded, className)} {...props} />
      );
    }

    if (variant === 'interactive') {
      return (
        <GlassCard
          ref={ref}
          interactive
          className={cn(rounded, 'abyss-card-hover cursor-pointer', className)}
          {...props}
        />
      );
    }

    return <GlassCard ref={ref} className={cn(rounded, className)} {...props} />;
  }
);
Card.displayName = 'Card';

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col gap-1.5 p-5 sm:p-6', className)} {...props} />
));
CardHeader.displayName = 'CardHeader';

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('font-display text-xl font-normal tracking-[-0.01em] text-[#f1e9d8]', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm leading-relaxed text-[#96a1aa]', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('px-5 pb-5 sm:px-6 sm:pb-6', className)} {...props} />
));
CardContent.displayName = 'CardContent';

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex items-center justify-between gap-3 border-t border-[#f1e9d8]/10 px-5 py-4 sm:px-6',
      className
    )}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';
