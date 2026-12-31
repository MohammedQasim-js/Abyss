'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type GlassTooltipSide = 'top' | 'right' | 'bottom' | 'left';

export interface GlassTooltipProps {
  /** Text announced through aria-describedby and shown on hover / focus. */
  content: string;
  side?: GlassTooltipSide;
  disabled?: boolean;
  /** Optional extra classes for the tooltip bubble (e.g. multiline width). */
  className?: string;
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
  className,
  children,
}: GlassTooltipProps) {
  const [open, setOpen] = React.useState(false);
  const tooltipId = React.useId();
  const containerRef = React.useRef<HTMLSpanElement>(null);
  const touchStartRef = React.useRef<{ x: number; y: number; at: number } | null>(null);
  const lastTouchToggleAtRef = React.useRef(0);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  if (disabled) {
    return <>{children}</>;
  }

  const existingDescribedBy = React.isValidElement<{ 'aria-describedby'?: string }>(children)
    ? children.props['aria-describedby']
    : undefined;
  const describedBy =
    [existingDescribedBy, open ? tooltipId : undefined].filter(Boolean).join(' ') || undefined;
  const trigger = React.isValidElement<{ 'aria-describedby'?: string }>(children)
    ? React.cloneElement(children, { 'aria-describedby': describedBy })
    : children;

  return (
    <span
      ref={containerRef}
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch' || event.pointerType === 'pen') {
          touchStartRef.current = {
            x: event.clientX,
            y: event.clientY,
            at: Date.now(),
          };
        } else {
          touchStartRef.current = null;
        }
      }}
      onPointerUp={(event) => {
        const start = touchStartRef.current;
        if (!start) return;
        touchStartRef.current = null;
        if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
        // Touch/pen do not hover: a clean tap toggles the tooltip.
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 12) {
          lastTouchToggleAtRef.current = Date.now();
          setOpen((prev) => !prev);
        }
      }}
      onPointerCancel={() => {
        touchStartRef.current = null;
      }}
      onFocus={() => {
        // Taps are handled on pointerup; keyboard focus still opens it.
        const recentTouchToggle = Date.now() - lastTouchToggleAtRef.current < 600;
        const activeTouchStart =
          !!touchStartRef.current && Date.now() - touchStartRef.current.at < 600;
        if (!recentTouchToggle && !activeTouchStart) {
          setOpen(true);
        }
      }}
      onBlur={() => setOpen(false)}
    >
      <span className="inline-flex">{trigger}</span>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'abyss-glass-tooltip pointer-events-none absolute z-50 animate-in rounded-[3px] px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-[#f1e9d8] fade-in-0 zoom-in-95 duration-150',
            POSITION_CLASSES[side],
            className
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
