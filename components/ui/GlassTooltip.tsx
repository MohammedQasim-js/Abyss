'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type GlassTooltipSide = 'top' | 'right' | 'bottom' | 'left';

export interface GlassTooltipProps {
  /** Text announced through aria-describedby and shown on hover / focus. */
  content: string;
  side?: GlassTooltipSide;
  disabled?: boolean;
  children: React.ReactNode;
}

const POSITION_CLASSES: Record<GlassTooltipSide, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2.5',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2.5',
};

/**
 * Lightweight glass tooltip shown on pointer hover and keyboard focus.
 * Hides on blur, pointer leave and Escape (WCAG 1.4.13 dismissible).
 */
export function GlassTooltip({
  content,
  side = 'right',
  disabled = false,
  children,
}: GlassTooltipProps) {
  const [open, setOpen] = React.useState(false);
  const tooltipId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (disabled) {
    return <>{children}</>;
  }

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? tooltipId : undefined} className="inline-flex">
        {children}
      </span>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'abyss-glass-tooltip pointer-events-none absolute z-50 animate-in rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-[#F5F4FF] fade-in-0 zoom-in-95 duration-150',
            POSITION_CLASSES[side]
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
