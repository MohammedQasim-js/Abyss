import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'primary' | 'technical' | 'amber' | 'success' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'text-[#C9CBE0] bg-[#17182B]/80 border-[#A5A7C4]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
  primary:
    'text-[#D3C6FF] bg-[#6D4AFF]/16 border-[#A78BFA]/35 shadow-[0_0_18px_-8px_rgba(109,74,255,0.8),inset_0_1px_0_rgba(255,255,255,0.07)]',
  technical:
    'text-[#7FD8F0] bg-[#50C6E8]/10 border-[#50C6E8]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
  amber:
    'text-[#F0C377] bg-[#E5A952]/10 border-[#E5A952]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
  success:
    'text-emerald-200 bg-emerald-400/10 border-emerald-300/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
  danger:
    'text-rose-200 bg-rose-500/12 border-rose-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
};

/**
 * Restrained scientific status / semantic label.
 * Reserve for explicit interactive/semantic state rather than static metadata lists.
 */
export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0',
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
