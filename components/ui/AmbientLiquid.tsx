import * as React from 'react';
import { cn } from '@/lib/utils';

export type AmbientTone = 'violet' | 'tech' | 'amber' | 'default';

export interface AmbientLiquidProps {
  /** Decorative only; kept out of the accessibility tree. */
  className?: string;
  /** `page` is fixed to the viewport; `panel`/`section` fills the parent. */
  variant?: 'page' | 'panel' | 'section';
  intensity?: 'subtle' | 'medium';
}

/**
 * Slow-moving liquid ambient backdrop: a soft aurora wash plus two morphing
 * blobs. Pure CSS, pointer-events none, and frozen under reduced motion.
 * Place inside a `relative` container with `-z-10` or low z-index.
 */
export function AmbientLiquid({
  className,
  variant = 'section',
  intensity = 'subtle',
}: AmbientLiquidProps) {
  const positioning =
    variant === 'page'
      ? 'fixed inset-0'
      : 'absolute inset-0';

  return (
    <div
      aria-hidden="true"
      data-ambient-liquid={variant}
      className={cn(
        'pointer-events-none overflow-hidden',
        positioning,
        intensity === 'subtle' ? 'opacity-70' : 'opacity-100',
        className
      )}
    >
      <div className="abyss-liquid-aurora absolute inset-0" />
      <span
        className="abyss-liquid-blob -top-[18%] -left-[10%] h-[46vmin] w-[46vmin]"
        data-tone="violet"
      />
      <span
        className="abyss-liquid-blob right-[-12%] bottom-[-22%] h-[52vmin] w-[52vmin]"
        data-tone="tech"
      />
      {intensity === 'medium' && (
        <span
          className="abyss-liquid-blob top-[38%] left-[52%] h-[28vmin] w-[28vmin]"
          data-tone="amber"
        />
      )}
    </div>
  );
}

/**
 * Liquid hairline separator for section transitions on public pages.
 */
export function LiquidDivider({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('abyss-liquid-divider', className)} />;
}
