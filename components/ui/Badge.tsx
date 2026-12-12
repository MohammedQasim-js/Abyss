import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'primary' | 'technical' | 'amber' | 'success' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'text-[#A5A7C4] bg-[#17182B] border-[#A5A7C4]/20',
  primary: 'text-[#C4B5FD] bg-[#6D4AFF]/15 border-[#6D4AFF]/35',
  technical: 'text-[#50C6E8] bg-[#50C6E8]/10 border-[#50C6E8]/30',
  amber: 'text-[#E5A952] bg-[#E5A952]/10 border-[#E5A952]/30',
  success: 'text-emerald-300 bg-emerald-500/12 border-emerald-400/30',
  danger: 'text-rose-200 bg-rose-500/12 border-rose-400/35',
};

/**
 * Restrained scientific status / semantic label.
 * Reserve for explicit interactive/semantic state rather than static metadata lists.
 */
export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
