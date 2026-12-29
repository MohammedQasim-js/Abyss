import assert from 'node:assert/strict';
import test from 'node:test';
import { getPublicJourneys } from './public-catalog.ts';

test('public catalog skips remote Supabase requests during production build', async () => {
  const previous = {
    phase: process.env.NEXT_PHASE,
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    fetch: globalThis.fetch,
  };
  let fetchCalls = 0;

  process.env.NEXT_PHASE = 'phase-production-build';
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://abyss-prod.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'valid-anon-key-123456';
  globalThis.fetch = (async () => {
    fetchCalls += 1;
    throw new Error('unexpected network request during build');
  }) as typeof fetch;

  try {
    const journeys = await getPublicJourneys();
    assert.ok(journeys.length > 0);
    assert.equal(fetchCalls, 0);
  } finally {
    globalThis.fetch = previous.fetch;
    const restore = (name: string, value: string | undefined) => {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    };
    restore('NEXT_PHASE', previous.phase);
    restore('NEXT_PUBLIC_SUPABASE_URL', previous.url);
    restore('NEXT_PUBLIC_SUPABASE_ANON_KEY', previous.key);
  }
});
