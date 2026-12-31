import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'primary' | 'technical' | 'amber' | 'success' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'text-[#c9c6b8] bg-[#1b242e] border-[#f1e9d8]/16',
  primary: 'text-[#f0d2a0] bg-[#e3a64b]/12 border-[#e3a64b]/40',
  technical: 'text-[#8ad6e2] bg-[#62c7d6]/10 border-[#62c7d6]/35',
  amber: 'text-[#e9c48c] bg-[#e3a64b]/10 border-[#e3a64b]/35',
  success: 'text-[#a9dcc2] bg-[#7fc8a4]/10 border-[#7fc8a4]/35',
  danger: 'text-[#f2b7b6] bg-[#e0797b]/12 border-[#e0797b]/40',
};

/**
 * Restrained scientific status label in the Atlas instrumentation voice.
 * Reserve for explicit interactive/semantic state rather than static metadata lists.
 */
export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-normal tracking-[0.1em] whitespace-nowrap uppercase',
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
