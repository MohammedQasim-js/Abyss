'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type GlassNavigationVariant = 'sidebar' | 'bar' | 'floating' | 'pill' | 'drawer';

export interface GlassNavigationProps extends React.HTMLAttributes<HTMLElement> {
  variant?: GlassNavigationVariant;
  /** Semantic element rendered by this navigation surface. */
  as?: 'nav' | 'aside' | 'header' | 'div' | 'footer';
}

const VARIANT_CLASSES: Record<GlassNavigationVariant, string> = {
  sidebar: 'abyss-glass-nav abyss-glass-nav-sidebar',
  bar: 'abyss-glass-nav abyss-glass-nav-bar',
  floating: 'abyss-glass-nav abyss-glass-nav-floating',
  pill: 'abyss-glass-nav abyss-glass-nav-pill',
  drawer: 'abyss-glass-nav abyss-glass-nav-drawer',
};

/**
 * Shared glass chrome for the app shell, mobile navigation and public header.
 * Renders a real <nav> by default; pass `as` when the surface wraps a larger
 * landmark (for example `aside` for the desktop sidebar).
 */
export const GlassNavigation = React.forwardRef<HTMLElement, GlassNavigationProps>(
  ({ variant = 'bar', as = 'nav', className, ...props }, ref) => {
    const Component = as as React.ElementType;
    return (
      <Component
        ref={ref}
        className={cn(VARIANT_CLASSES[variant], className)}
        {...props}
      />
    );
  }
);
GlassNavigation.displayName = 'GlassNavigation';

export interface FloatingToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Required accessible name for the toolbar. */
  label: string;
  orientation?: 'horizontal' | 'vertical';
}

/** Floating glass toolbar for grouped simulation / viewport controls. */
export const FloatingToolbar = React.forwardRef<HTMLDivElement, FloatingToolbarProps>(
  ({ label, orientation = 'horizontal', className, ...props }, ref) => (
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      data-orientation={orientation}
      className={cn(
        'abyss-floating-toolbar',
        orientation === 'vertical' && 'flex-col',
        className
      )}
      {...props}
    />
  )
);
FloatingToolbar.displayName = 'FloatingToolbar';
