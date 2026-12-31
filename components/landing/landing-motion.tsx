'use client';

import * as React from 'react';
import { useReducedMotion } from 'motion/react';
import { SETTINGS_STORAGE_KEY } from '@/lib/settings';

const noopSubscribe = () => () => {};

/** Hydration guard: false on the server and during hydration, true afterwards. */
function useHydrated(): boolean {
  return React.useSyncExternalStore(noopSubscribe, () => true, () => false);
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
