'use client';

import * as React from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SETTINGS_STORAGE_KEY } from '@/lib/settings';

export const LANDING_EASE_OUT = [0.16, 1, 0.3, 1] as const;

const noopSubscribe = () => () => {};

/** Hydration guard: false on the server and during hydration, true afterwards. */
function useHydrated(): boolean {
  return React.useSyncExternalStore(noopSubscribe, () => true, () => false);
}

function useMediaQuery(query: string): boolean {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    [query]
  );
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

function readStoredReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { reducedMotion?: unknown };
    return parsed.reducedMotion === true;
  } catch {
    return false;
  }
}

function useStoredReducedMotion(): boolean {
  const subscribe = React.useCallback((onStoreChange: () => void) => {
    window.addEventListener('storage', onStoreChange);
    return () => window.removeEventListener('storage', onStoreChange);
  }, []);
  return React.useSyncExternalStore(subscribe, readStoredReducedMotion, () => false);
}

/**
 * Landing pages render outside the app providers, so they combine the OS-level
 * `prefers-reduced-motion` media query with the in-app reduced-motion setting
 * persisted in localStorage. The hydration guard keeps SSR markup and the
 * first client render identical.
 */
export function useLandingReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const storedReduced = useStoredReducedMotion();
  const hydrated = useHydrated();
  return hydrated && (Boolean(prefersReduced) || storedReduced);
}

/** True only for hover-capable, fine-pointer devices (enables pointer parallax). */
export function useFinePointer(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}

/** True on small viewports; used to simplify parallax layers on mobile. */
export function useSmallViewport(): boolean {
  return useMediaQuery('(max-width: 767px)');
}

export interface LandingRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
}

/** Scroll-triggered entrance for the public landing page. */
export function LandingReveal({
  children,
  className,
  delay = 0,
  y = 26,
  once = true,
}: LandingRevealProps) {
  const reduced = useLandingReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.2, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay, ease: LANDING_EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

export interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle magnetic hover response for primary CTAs. Disabled on touch devices
 * and whenever reduced motion is requested.
 */
export function Magnetic({ children, className, strength = 8 }: MagneticProps) {
  const reduced = useLandingReducedMotion();
  const finePointer = useFinePointer();
  const small = useSmallViewport();
  const enabled = !reduced && finePointer && !small;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 240, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 240, damping: 22, mass: 0.4 });

  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      rawX.set(((event.clientX - rect.left) / rect.width - 0.5) * strength * 2);
      rawY.set(((event.clientY - rect.top) / rect.height - 0.5) * strength);
    },
    [enabled, rawX, rawY, strength]
  );

  const handlePointerLeave = React.useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <motion.div
      className={className}
      style={enabled ? { x, y } : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked vertical parallax for a section. Returns a ref to attach to the
 * section and a MotionValue for its inner visual layer. Movement scales down on
 * small viewports and stops entirely under reduced motion.
 */
export function useSectionParallax<T extends HTMLElement = HTMLDivElement>(distance: number) {
  const reduced = useLandingReducedMotion();
  const small = useSmallViewport();
  const ref = React.useRef<T>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const factor = reduced ? 0 : small ? 0.35 : 1;
  const y = useTransform(scrollYProgress, [0, 1], [distance * factor, -distance * factor]);
  return { ref, y, progress: scrollYProgress, reduced, small };
}
