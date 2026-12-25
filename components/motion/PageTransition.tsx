'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
  /** Additional reduced-motion signal from the in-app settings. */
  disabled?: boolean;
}

/**
 * Shared route transition for both the observatory shell and public pages.
 *
 * Uses a keyed CSS entrance animation so content is rendered immediately by
 * the server and animates on first paint — no JavaScript hydration wait, no
 * history interception and no navigation delay. OS reduced-motion is handled
 * by the stylesheet; the in-app preference removes the class via `disabled`.
 */
export function PageTransition({ children, className, disabled = false }: PageTransitionProps) {
  const pathname = usePathname() || '/';

  return (
    <div
      key={pathname}
      data-page-transition=""
      className={cn(!disabled && 'abyss-page-enter', 'h-full', className)}
    >
      {children}
    </div>
  );
}
