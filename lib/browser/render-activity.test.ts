import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isElementInViewport,
  observeRenderActivity,
} from '@/lib/browser/render-activity';

interface MockEnvironment {
  cleanup: () => void;
}

function installBrowserEnvironment(options: {
  rect: { top: number; bottom: number; left: number; right: number };
  hidden?: boolean;
  withIntersectionObserver?: boolean;
}): MockEnvironment & {
  setHidden: (hidden: boolean) => void;
  triggerIntersection: (isIntersecting: boolean) => void;
  listeners: Map<string, Set<() => void>>;
  observerDisconnected: () => boolean;
} {
  const originalWindow = (globalThis as Record<string, unknown>).window;
  const originalDocument = (globalThis as Record<string, unknown>).document;
  const originalIO = (globalThis as Record<string, unknown>).IntersectionObserver;
  const listeners = new Map<string, Set<() => void>>();
  let ioCallback: ((entries: Array<{ isIntersecting: boolean }>) => void) | null =
    null;
  let disconnected = false;

  const documentMock = {
    documentElement: { clientWidth: 1000, clientHeight: 800 },
    visibilityState: options.hidden ? 'hidden' : 'visible',
    addEventListener: (type: string, fn: () => void) => {
      const set = listeners.get(type) ?? new Set();
      set.add(fn);
      listeners.set(type, set);
    },
    removeEventListener: (type: string, fn: () => void) => {
      listeners.get(type)?.delete(fn);
    },
  };

  (globalThis as Record<string, unknown>).window = {
    innerWidth: 1000,
    innerHeight: 800,
  };
  (globalThis as Record<string, unknown>).document = documentMock;

  if (options.withIntersectionObserver !== false) {
    (globalThis as Record<string, unknown>).IntersectionObserver = class {
      constructor(callback: (entries: Array<{ isIntersecting: boolean }>) => void) {
        ioCallback = callback;
      }
      observe() {}
      disconnect() {
        disconnected = true;
      }
    };
  } else {
    delete (globalThis as Record<string, unknown>).IntersectionObserver;
  }

  return {
    cleanup: () => {
      if (originalWindow === undefined) {
        delete (globalThis as Record<string, unknown>).window;
      } else {
        (globalThis as Record<string, unknown>).window = originalWindow;
      }
      if (originalDocument === undefined) {
        delete (globalThis as Record<string, unknown>).document;
      } else {
        (globalThis as Record<string, unknown>).document = originalDocument;
      }
      if (originalIO === undefined) {
        delete (globalThis as Record<string, unknown>).IntersectionObserver;
      } else {
        (globalThis as Record<string, unknown>).IntersectionObserver = originalIO;
      }
    },
    setHidden: (hidden: boolean) => {
      documentMock.visibilityState = hidden ? 'hidden' : 'visible';
    },
    triggerIntersection: (isIntersecting: boolean) => {
      ioCallback?.([{ isIntersecting }]);
      for (const fn of listeners.get('visibilitychange') ?? []) fn();
    },
    listeners,
    observerDisconnected: () => disconnected,
  };
}

const element = {
  getBoundingClientRect: () => ({ top: 100, bottom: 300, left: 100, right: 300 }),
} as unknown as Element;

test('viewport check uses a small vertical/horizontal pre-render margin', () => {
  assert.equal(isElementInViewport(element), false);
  const env = installBrowserEnvironment({
    rect: { top: 100, bottom: 300, left: 100, right: 300 },
  });
  try {
    assert.equal(isElementInViewport(element), true);
  } finally {
    env.cleanup();
  }
});

test('observeRenderActivity combines IntersectionObserver and page visibility', () => {
  const env = installBrowserEnvironment({
    rect: { top: 100, bottom: 300, left: 100, right: 300 },
  });
  try {
    const events: boolean[] = [];
    const stop = observeRenderActivity(element, (active) => events.push(active));
    assert.deepEqual(events, [true]);

    env.triggerIntersection(false);
    assert.deepEqual(events, [true, false]);

    env.setHidden(true);
    for (const fn of env.listeners.get('visibilitychange') ?? []) fn();
    assert.deepEqual(events, [true, false]);

    env.triggerIntersection(true);
    assert.deepEqual(events, [true, false]);

    env.setHidden(false);
    for (const fn of env.listeners.get('visibilitychange') ?? []) fn();
    assert.deepEqual(events, [true, false, true]);

    stop();
    assert.equal(env.observerDisconnected(), true);
    assert.equal(env.listeners.get('visibilitychange')?.size ?? 0, 0);
  } finally {
    env.cleanup();
  }
});

test('observeRenderActivity stays inactive when starting hidden or off-screen', () => {
  const env = installBrowserEnvironment({
    rect: { top: -200, bottom: -100, left: 100, right: 300 },
    hidden: true,
  });
  try {
    const offScreenElement = {
      getBoundingClientRect: () => ({ top: -200, bottom: -100, left: 100, right: 300 }),
    } as unknown as Element;
    const events: boolean[] = [];
    const stop = observeRenderActivity(offScreenElement, (active) => events.push(active));
    assert.deepEqual(events, []);

    env.setHidden(false);
    for (const fn of env.listeners.get('visibilitychange') ?? []) fn();
    assert.deepEqual(events, []);

    env.triggerIntersection(true);
    assert.deepEqual(events, [true]);
    stop();
  } finally {
    env.cleanup();
  }
});

test('observeRenderActivity can force an initial inactive emission for state adapters', () => {
  const env = installBrowserEnvironment({
    rect: { top: 100, bottom: 300, left: 100, right: 300 },
    hidden: true,
  });
  try {
    const events: boolean[] = [];
    const stop = observeRenderActivity(element, (active) => events.push(active), {
      emitInitial: true,
    });
    assert.deepEqual(events, [false]);
    stop();
  } finally {
    env.cleanup();
  }
});

test('observeRenderActivity falls back to initial rect and visibility events', () => {
  const env = installBrowserEnvironment({
    rect: { top: 100, bottom: 300, left: 100, right: 300 },
    withIntersectionObserver: false,
  });
  try {
    const events: boolean[] = [];
    const stop = observeRenderActivity(element, (active) => events.push(active));
    assert.deepEqual(events, [true]);

    env.setHidden(true);
    for (const fn of env.listeners.get('visibilitychange') ?? []) fn();
    env.setHidden(false);
    for (const fn of env.listeners.get('visibilitychange') ?? []) fn();
    assert.deepEqual(events, [true, false, true]);
    stop();
  } finally {
    env.cleanup();
  }
});
