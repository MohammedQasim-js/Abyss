import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearNasaClientCacheForTests,
  fetchNasaJson,
} from '@/lib/nasa/client-cache';

test('fetchNasaJson deduplicates concurrent and repeated requests', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  let resolveFetch: (value: unknown) => void = () => {};
  const bodyPromise = new Promise((resolve) => {
    resolveFetch = resolve;
  });
  globalThis.fetch = (async () => {
    calls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => bodyPromise,
    } as Response;
  }) as typeof fetch;
  clearNasaClientCacheForTests();

  try {
    const first = fetchNasaJson<{ value: number }>('/api/nasa/test');
    const second = fetchNasaJson<{ value: number }>('/api/nasa/test');
    assert.equal(calls, 1);
    resolveFetch({ value: 7 });
    const [a, b] = await Promise.all([first, second]);
    assert.deepEqual(a, { value: 7 });
    assert.deepEqual(b, { value: 7 });

    const third = await fetchNasaJson<{ value: number }>('/api/nasa/test');
    assert.deepEqual(third, { value: 7 });
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = originalFetch;
    clearNasaClientCacheForTests();
  }
});

test('fetchNasaJson supports forced refresh and clears failures for retry', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    if (calls === 1) {
      return {
        ok: false,
        status: 503,
        json: async () => ({}),
      } as Response;
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ calls }),
    } as Response;
  }) as typeof fetch;
  clearNasaClientCacheForTests();

  try {
    await assert.rejects(
      fetchNasaJson<{ calls: number }>('/api/nasa/retry'),
      /NASA request failed/
    );
    assert.equal(calls, 1);

    const retried = await fetchNasaJson<{ calls: number }>('/api/nasa/retry');
    assert.deepEqual(retried, { calls: 2 });

    const forced = await fetchNasaJson<{ calls: number }>('/api/nasa/retry', {
      forceRefresh: true,
    });
    assert.equal(calls, 3);
    assert.deepEqual(forced, { calls: 3 });
  } finally {
    globalThis.fetch = originalFetch;
    clearNasaClientCacheForTests();
  }
});
