'use client';

import * as React from 'react';

const VIEWPORT_MARGIN_PX = 64;

export function isElementInViewport(element: Element): boolean {
  if (typeof window === 'undefined') return false;
  const rect = element.getBoundingClientRect();
  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth || 0;
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight || 0;
  return (
    rect.bottom >= -VIEWPORT_MARGIN_PX &&
    rect.top <= viewportHeight + VIEWPORT_MARGIN_PX &&
    rect.right >= -VIEWPORT_MARGIN_PX &&
    rect.left <= viewportWidth + VIEWPORT_MARGIN_PX
  );
}

/**
 * Calls `onChange` only while the element is on screen and the document tab is
 * visible. Returns a cleanup function that removes every observer/listener.
 */
export function observeRenderActivity(
  element: Element,
  onChange: (active: boolean) => void,
  options: { emitInitial?: boolean } = {}
): () => void {
  let inView = isElementInViewport(element);
  let last = false;
  let stopped = false;

  const isActive = () =>
    !stopped &&
    typeof document !== 'undefined' &&
    document.visibilityState !== 'hidden' &&
    inView;

  const emit = (force = false) => {
    const next = isActive();
    if (!force && next === last) return;
    last = next;
    onChange(next);
  };

  const observer =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            const entry = entries[entries.length - 1];
            if (!entry) return;
            inView = entry.isIntersecting;
            emit();
          },
          { rootMargin: `${VIEWPORT_MARGIN_PX}px 0px` }
        )
      : null;
  observer?.observe(element);

  const onVisibilityChange = () => emit();
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  // Emit the synchronously known state so callers do not start work for an
  // off-screen/hidden element before the first IntersectionObserver callback.
  emit(options.emitInitial === true);

  return () => {
    stopped = true;
    observer?.disconnect();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
}

/** React state adapter for render-on-demand loops and tickers. */
export function useRenderActivity(
  ref: React.RefObject<Element | null>,
  enabled = true
): boolean {
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;
    const element = ref.current;
    if (!element) return;
    return observeRenderActivity(element, setActive, { emitInitial: true });
  }, [ref, enabled]);

  return enabled && active;
}
