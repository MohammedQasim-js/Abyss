'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type GlassPanelVariant = 'default' | 'elevated' | 'subtle' | 'flat' | 'inset';

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: GlassPanelVariant;
  interactive?: boolean;
}

const PANEL_VARIANT_CLASSES: Record<GlassPanelVariant, string> = {
  default: 'abyss-glass-panel',
  elevated: 'abyss-glass-panel abyss-glass-panel-elevated',
  subtle: 'abyss-glass-panel abyss-glass-panel-subtle',
  flat: 'abyss-glass-flat',
  inset: 'abyss-neumo-inset',
};

/**
 * Glassmorphism surface primitive.
 * Defaults to a translucent panel with a soft inner reflection, hairline border
 * and moderate blur. Use `flat` over canvases or image-heavy regions.
 */
export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, variant = 'default', interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'relative',
        PANEL_VARIANT_CLASSES[variant],
        interactive && 'abyss-glass-card-interactive',
        className
      )}
      {...props}
    />
  )
);
GlassPanel.displayName = 'GlassPanel';

export type GlassCardVariant = 'default' | 'elevated' | 'subtle';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: GlassCardVariant;
  interactive?: boolean;
}

const CARD_VARIANT_CLASSES: Record<GlassCardVariant, string> = {
  default: 'abyss-glass-card',
  elevated: 'abyss-glass-panel-elevated',
  subtle: 'abyss-glass-panel-subtle',
};

/**
 * Reusable glass card. Adds the shared hover / focus lift when interactive.
 */
export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'relative rounded-[var(--abyss-radius-2xl)]',
        CARD_VARIANT_CLASSES[variant],
        interactive && 'abyss-glass-card-interactive',
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = 'GlassCard';
