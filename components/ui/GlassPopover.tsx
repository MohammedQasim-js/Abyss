'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type GlassPopoverSide = 'top' | 'right' | 'bottom' | 'left';
export type GlassPopoverAlign = 'start' | 'center' | 'end';

const POSITION_CLASSES: Record<GlassPopoverSide, Record<GlassPopoverAlign, string>> = {
  top: {
    start: 'bottom-full left-0 mb-2',
    center: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
    end: 'bottom-full right-0 mb-2',
  },
  bottom: {
    start: 'top-full left-0 mt-2',
    center: 'top-full left-1/2 mt-2 -translate-x-1/2',
    end: 'top-full right-0 mt-2',
  },
  left: {
    start: 'right-full top-0 mr-2',
    center: 'right-full top-1/2 mr-2 -translate-y-1/2',
    end: 'right-full bottom-0 mr-2',
  },
  right: {
    start: 'left-full top-0 ml-2',
    center: 'left-full top-1/2 ml-2 -translate-y-1/2',
    end: 'left-full bottom-0 ml-2',
  },
};

interface TriggerElementProps {
  onClick?: React.MouseEventHandler<HTMLElement>;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: 'dialog' | 'menu' | 'listbox' | 'true';
  'aria-controls'?: string;
}

export interface GlassPopoverProps {
  /** Element that opens the popover. Its click handler and ARIA state are preserved. */
  trigger: React.ReactElement;
  children: React.ReactNode;
  /** Accessible name for the popover panel. */
  label: string;
  side?: GlassPopoverSide;
  align?: GlassPopoverAlign;
  /** Controlled open state. Omit to let the popover manage itself. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Extra classes for the floating glass panel. */
  className?: string;
}

/**
 * Anchored glass popover. Closes on outside pointer-down and Escape, and keeps
 * the trigger's own click handler intact so it composes with real controls.
 */
export function GlassPopover({
  trigger,
  children,
  label,
  side = 'bottom',
  align = 'center',
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
}: GlassPopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : uncontrolledOpen;
  const panelId = React.useId();
  const rootRef = React.useRef<HTMLSpanElement>(null);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (disabled) return;
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [disabled, isControlled, onOpenChange]
  );

  React.useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, setOpen]);

  const triggerNode = React.isValidElement<TriggerElementProps>(trigger)
    ? React.cloneElement(trigger, {
        'aria-expanded': isOpen,
        'aria-haspopup': 'dialog',
        'aria-controls': isOpen ? panelId : undefined,
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          trigger.props.onClick?.(event);
          if (!event.defaultPrevented) setOpen(!isOpen);
        },
      })
    : trigger;

  return (
    <span ref={rootRef} className="relative inline-flex">
      {triggerNode}
      {isOpen && (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          className={cn(
            'abyss-glass-popover absolute z-50 min-w-[12rem] p-3 text-sm text-[#f1e9d8]',
            'animate-in fade-in-0 zoom-in-95 duration-150',
            POSITION_CLASSES[side][align],
            className
          )}
        >
          {children}
        </div>
      )}
    </span>
  );
}
