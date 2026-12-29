import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_PROGRESS, STORAGE_KEY } from '@/lib/storage';
import type { LearningProgress } from '@/lib/types';
import {
  createProgressRepository,
  LocalStorageProgressRepository,
  SupabaseProgressRepository,
} from './progress-repository';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const sampleProgress: LearningProgress = {
  ...DEFAULT_PROGRESS,
  completedLessonIds: ['gravity-spacetime'],
  exploredObjectIds: ['saturn'],
  simulationsRunCount: 2,
};

test('SupabaseProgressRepository loads normalized progress and maps request shape', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const repo = new SupabaseProgressRepository((async (input, init) => {
    calls.push({ url: String(input), init });
    return jsonResponse({ progress: sampleProgress });
  }) as typeof fetch);

  const result = await repo.load();
  assert.equal(result.ok, true);
  assert.deepEqual(result.progress.completedLessonIds, ['gravity-spacetime']);
  assert.deepEqual(result.progress.exploredObjectIds, ['saturn']);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/api/account/progress');
  assert.equal(calls[0].init?.method, 'GET');
  assert.equal(calls[0].init?.credentials, 'same-origin');
});

test('SupabaseProgressRepository returns safe failures for non-OK, malformed, or throwing load responses', async () => {
  const nonOk = new SupabaseProgressRepository((async () =>
    jsonResponse({ error: 'nope' }, 500)) as typeof fetch);
  const nonOkResult = await nonOk.load();
  assert.equal(nonOkResult.ok, false);
  assert.deepEqual(nonOkResult.progress.completedLessonIds, []);

  const invalidJson = new SupabaseProgressRepository((async () =>
    new Response('{bad', { status: 200 })) as typeof fetch);
  assert.equal((await invalidJson.load()).ok, false);

  const invalidShape = new SupabaseProgressRepository((async () =>
    jsonResponse({ progress: [] })) as typeof fetch);
  assert.equal((await invalidShape.load()).ok, false);

  const networkError = new SupabaseProgressRepository((async () => {
    throw new Error('offline');
  }) as typeof fetch);
  assert.equal((await networkError.load()).ok, false);
});

test('SupabaseProgressRepository saves progress with PUT and resets with DELETE', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const repo = createProgressRepository('supabase', {
    fetchImpl: (async (input, init) => {
      calls.push({ url: String(input), init });
      return jsonResponse({ ok: true });
    }) as typeof fetch,
  });

  assert.equal(await repo.save(sampleProgress), true);
  assert.equal(calls[0].url, '/api/account/progress');
  assert.equal(calls[0].init?.method, 'PUT');
  assert.equal(calls[0].init?.credentials, 'same-origin');
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)), {
    progress: sampleProgress,
  });

  assert.equal(await repo.reset(), true);
  assert.equal(calls[1].url, '/api/account/progress');
  assert.equal(calls[1].init?.method, 'DELETE');

  const failing = createProgressRepository('supabase', {
    fetchImpl: (async () => jsonResponse({ error: 'failed' }, 500)) as typeof fetch,
  });
  assert.equal(await failing.save(sampleProgress), false);
  assert.equal(await failing.reset(), false);
});

test('LocalStorageProgressRepository persists guest progress and handles corrupt storage safely', async () => {
  const memory = new Map<string, string>();
  const originalWindowDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    'window'
  );
  const fakeWindow = {
    localStorage: {
      getItem(key: string) {
        return memory.has(key) ? memory.get(key)! : null;
      },
      setItem(key: string, value: string) {
        memory.set(key, value);
      },
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: fakeWindow,
    configurable: true,
    writable: true,
  });

  try {
    const repo = new LocalStorageProgressRepository(STORAGE_KEY);
    const empty = await repo.load();
    assert.equal(empty.ok, true);
    assert.deepEqual(empty.progress, DEFAULT_PROGRESS);

    assert.equal(await repo.save(sampleProgress), true);
    const loaded = await repo.load();
    assert.equal(loaded.ok, true);
    assert.deepEqual(loaded.progress.completedLessonIds, ['gravity-spacetime']);

    memory.set(STORAGE_KEY, '{not-json');
    const corrupt = await repo.load();
    assert.equal(corrupt.ok, false);
    assert.deepEqual(corrupt.progress, DEFAULT_PROGRESS);

    assert.equal(await repo.reset(), true);
    const reset = await repo.load();
    assert.equal(reset.ok, true);
    assert.deepEqual(reset.progress, DEFAULT_PROGRESS);
  } finally {
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      delete (globalThis as { window?: unknown }).window;
    }
  }
});
