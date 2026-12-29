import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { GET, POST } from '../../app/api/ai/chat/route';
import {
  OPENROUTER_API_ENDPOINT,
  OPENROUTER_MODELS,
  OPENROUTER_PRIMARY_MODEL,
} from './abyss-ai';

interface EnvSnapshot {
  OPENROUTER_API_KEY: string | undefined;
  OPENROUTER_MODEL: string | undefined;
  fetch: typeof globalThis.fetch;
}

function snapshotEnv(): EnvSnapshot {
  return {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    OPENROUTER_MODEL: process.env.OPENROUTER_MODEL,
    fetch: globalThis.fetch,
  };
}

function restoreEnv(snapshot: EnvSnapshot): void {
  if (snapshot.OPENROUTER_API_KEY === undefined) delete process.env.OPENROUTER_API_KEY;
  else process.env.OPENROUTER_API_KEY = snapshot.OPENROUTER_API_KEY;
  if (snapshot.OPENROUTER_MODEL === undefined) delete process.env.OPENROUTER_MODEL;
  else process.env.OPENROUTER_MODEL = snapshot.OPENROUTER_MODEL;
  globalThis.fetch = snapshot.fetch;
}

function makeRequest(body: string, headers?: Record<string, string>) {
  return new NextRequest('http://localhost:3000/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(headers ?? {}) },
    body,
  });
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

test('GET /api/ai/chat reports configuration and primary model without exposing secrets', async () => {
  const snapshot = snapshotEnv();
  try {
    delete process.env.OPENROUTER_API_KEY;
    process.env.OPENROUTER_MODEL = 'custom/provider-model:free';
    const response = await GET();
    assert.equal(response.status, 200);
    assert.deepEqual(await readJson(response), {
      configured: false,
      provider: 'openrouter',
      model: OPENROUTER_PRIMARY_MODEL,
      demoAvailable: true,
    });

    process.env.OPENROUTER_API_KEY = 'server-secret-key';
    const configuredResponse = await GET();
    const configured = await readJson(configuredResponse);
    assert.equal(configured.configured, true);
    assert.equal(configured.model, 'google/gemma-4-31b-it:free');
    assert.equal(configured.demoAvailable, false);
    assert.equal(JSON.stringify(configured).includes('server-secret-key'), false);
  } finally {
    restoreEnv(snapshot);
  }
});

test('POST /api/ai/chat maps missing API key and explicit demo mode', async () => {
  const snapshot = snapshotEnv();
  try {
    delete process.env.OPENROUTER_API_KEY;
    let fetchCalls = 0;
    globalThis.fetch = (async () => {
      fetchCalls += 1;
      throw new Error('should not call upstream');
    }) as typeof fetch;

    const missingKey = await POST(
      makeRequest(JSON.stringify({ message: 'Explain Saturn.' }))
    );
    assert.equal(missingKey.status, 503);
    const missingBody = await readJson(missingKey);
    assert.equal(missingBody.code, 'MISSING_API_KEY');
    assert.equal(missingBody.retryable, false);
    assert.equal(missingBody.demoAvailable, true);
    assert.ok(String(missingBody.setupHint).includes(OPENROUTER_PRIMARY_MODEL));

    const demo = await POST(
      makeRequest(JSON.stringify({ message: 'Explain Saturn.', demoMode: true }))
    );
    assert.equal(demo.status, 200);
    const demoBody = await readJson(demo);
    assert.equal(demoBody.isDemo, true);
    assert.equal(demoBody.provider, 'local-demo');
    assert.equal(demoBody.model, 'local-demo');
    assert.equal(demoBody.mode, 'demo');
    assert.ok(typeof demoBody.reply === 'string' && demoBody.reply.length > 0);
    assert.equal(fetchCalls, 0);
  } finally {
    restoreEnv(snapshot);
  }
});

test('POST /api/ai/chat rejects malformed, empty, and oversized request bodies', async () => {
  const snapshot = snapshotEnv();
  try {
    process.env.OPENROUTER_API_KEY = 'server-secret-key';
    let fetchCalls = 0;
    globalThis.fetch = (async () => {
      fetchCalls += 1;
      throw new Error('should not call upstream');
    }) as typeof fetch;

    const invalidJson = await POST(makeRequest('{not json'));
    assert.equal(invalidJson.status, 400);
    const invalidJsonBody = await readJson(invalidJson);
    assert.equal(invalidJsonBody.code, 'INVALID_REQUEST');
    assert.equal(invalidJsonBody.retryable, false);

    const emptyMessage = await POST(makeRequest(JSON.stringify({ message: '   ' })));
    assert.equal(emptyMessage.status, 400);
    const emptyBody = await readJson(emptyMessage);
    assert.equal(emptyBody.code, 'INVALID_REQUEST');

    const oversized = await POST(
      makeRequest(JSON.stringify({ message: 'x'.repeat(150 * 1024) }))
    );
    assert.equal(oversized.status, 413);
    const oversizedBody = await readJson(oversized);
    assert.equal(oversizedBody.code, 'INVALID_REQUEST');
    assert.equal(oversizedBody.error, 'Request payload is too large.');
    assert.equal(fetchCalls, 0);
  } finally {
    restoreEnv(snapshot);
  }
});

test('POST /api/ai/chat proxies a live model reply and preserves history/context', async () => {
  const snapshot = snapshotEnv();
  try {
    process.env.OPENROUTER_API_KEY = 'server-secret-key';
    process.env.OPENROUTER_MODEL = 'obsolete/single-model:free';

    const captured: Array<{ url: string; auth: string; body: Record<string, unknown> }> = [];
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      captured.push({
        url: String(url),
        auth: headers.Authorization,
        body: JSON.parse(String(init?.body)) as Record<string, unknown>,
      });
      return new Response(
        JSON.stringify({
          model: 'nvidia/nemotron-3.5-lightning:free',
          choices: [
            {
              message: {
                role: 'assistant',
                content: 'Saturn is a gas giant with prominent rings.',
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    const response = await POST(
      makeRequest(
        JSON.stringify({
          message: 'What is Saturn?',
          history: [
            { role: 'user', content: 'Hello' },
            { role: 'assistant', content: 'Hi!' },
          ],
          context: {
            sourceModule: 'explorer',
            title: 'Saturn',
            summary: 'Inspecting Saturn.',
            scientificFacts: ['Saturn has rings.'],
            suggestedPrompts: [],
          },
          difficulty: 'Beginner',
        })
      )
    );

    assert.equal(response.status, 200);
    const body = await readJson(response);
    assert.equal(body.reply, 'Saturn is a gas giant with prominent rings.');
    assert.equal(body.model, 'nvidia/nemotron-3.5-lightning:free');
    assert.equal(body.provider, 'openrouter');
    assert.equal(body.isDemo, false);
    assert.equal(body.mode, 'live');
    assert.equal(JSON.stringify(body).includes('server-secret-key'), false);

    assert.equal(captured.length, 1);
    assert.equal(captured[0].url, OPENROUTER_API_ENDPOINT);
    assert.equal(captured[0].auth, 'Bearer server-secret-key');
    assert.deepEqual(captured[0].body.models, [...OPENROUTER_MODELS]);
    assert.equal('model' in captured[0].body, false);
    assert.equal(captured[0].body.stream, false);
    const messages = captured[0].body.messages as Array<{ role: string; content: string }>;
    assert.equal(messages[0].role, 'system');
    assert.equal(messages[1].role, 'system');
    assert.ok(messages[1].content.includes('Saturn'));
    assert.equal(messages[2].content, 'Hello');
    assert.equal(messages[3].content, 'Hi!');
    assert.equal(messages[4].content, 'What is Saturn?');
  } finally {
    restoreEnv(snapshot);
  }
});

test('POST /api/ai/chat maps provider 400, 401, 402, 403, 404, 429, 5xx, and malformed responses without leaking details', async () => {
  const snapshot = snapshotEnv();
  try {
    process.env.OPENROUTER_API_KEY = 'server-secret-key';

    const cases: Array<{
      name: string;
      response: () => Response;
      expectedStatus: number;
      expectedCode: string;
      expectedRetryable: boolean;
      expectedCalls: number;
    }> = [
      {
        name: '400 malformed request',
        response: () =>
          new Response(JSON.stringify({ error: 'upstream-secret-detail' }), {
            status: 400,
          }),
        expectedStatus: 400,
        expectedCode: 'INVALID_REQUEST',
        expectedRetryable: false,
        expectedCalls: 1,
      },
      {
        name: '401 invalid key',
        response: () =>
          new Response(JSON.stringify({ error: 'upstream-secret-detail' }), {
            status: 401,
          }),
        expectedStatus: 401,
        expectedCode: 'INVALID_API_KEY',
        expectedRetryable: false,
        expectedCalls: 1,
      },
      {
        name: '402 insufficient credits',
        response: () =>
          new Response(JSON.stringify({ error: 'upstream-secret-detail' }), {
            status: 402,
          }),
        expectedStatus: 402,
        expectedCode: 'ACCESS_BLOCKED',
        expectedRetryable: false,
        expectedCalls: 1,
      },
      {
        name: '403 access restriction',
        response: () =>
          new Response(JSON.stringify({ error: 'upstream-secret-detail' }), {
            status: 403,
          }),
        expectedStatus: 403,
        expectedCode: 'ACCESS_BLOCKED',
        expectedRetryable: false,
        expectedCalls: 1,
      },
      {
        name: '404 model unavailable',
        response: () =>
          new Response(JSON.stringify({ error: 'model missing' }), { status: 404 }),
        expectedStatus: 404,
        expectedCode: 'MODEL_UNAVAILABLE',
        expectedRetryable: true,
        expectedCalls: 1,
      },
      {
        name: '429 rate limited after bounded retries',
        response: () =>
          new Response(JSON.stringify({ error: 'provider returned error' }), {
            status: 429,
            headers: { 'Retry-After': '0.001' },
          }),
        expectedStatus: 429,
        expectedCode: 'RATE_LIMITED',
        expectedRetryable: true,
        expectedCalls: 3,
      },
      {
        name: '500 upstream failure',
        response: () =>
          new Response(JSON.stringify({ error: 'raw provider stack' }), { status: 500 }),
        expectedStatus: 502,
        expectedCode: 'UPSTREAM_FAILURE',
        expectedRetryable: true,
        expectedCalls: 1,
      },
      {
        name: '502 bad gateway failure',
        response: () =>
          new Response(JSON.stringify({ error: 'raw provider stack' }), { status: 502 }),
        expectedStatus: 502,
        expectedCode: 'UPSTREAM_FAILURE',
        expectedRetryable: true,
        expectedCalls: 1,
      },
      {
        name: 'malformed JSON body',
        response: () => new Response('<html>not json</html>', { status: 200 }),
        expectedStatus: 502,
        expectedCode: 'MALFORMED_RESPONSE',
        expectedRetryable: true,
        expectedCalls: 1,
      },
      {
        name: 'empty choices',
        response: () =>
          new Response(JSON.stringify({ choices: [] }), { status: 200 }),
        expectedStatus: 502,
        expectedCode: 'MALFORMED_RESPONSE',
        expectedRetryable: true,
        expectedCalls: 1,
      },
      {
        name: 'missing message content',
        response: () =>
          new Response(JSON.stringify({ choices: [{ message: { content: '   ' } }] }), {
            status: 200,
          }),
        expectedStatus: 502,
        expectedCode: 'MALFORMED_RESPONSE',
        expectedRetryable: true,
        expectedCalls: 1,
      },
    ];

    for (const testCase of cases) {
      let calls = 0;
      globalThis.fetch = (async () => {
        calls += 1;
        return testCase.response();
      }) as typeof fetch;

      const response = await POST(
        makeRequest(JSON.stringify({ message: 'Tell me about Mars.' }))
      );
      const body = await readJson(response);
      assert.equal(response.status, testCase.expectedStatus, testCase.name);
      assert.equal(body.code, testCase.expectedCode, testCase.name);
      assert.equal(body.retryable, testCase.expectedRetryable, testCase.name);
      assert.equal(calls, testCase.expectedCalls, testCase.name);
      const serialized = JSON.stringify(body);
      assert.equal(serialized.includes('server-secret-key'), false, testCase.name);
      assert.equal(serialized.includes('upstream-secret-detail'), false, testCase.name);
      assert.equal(serialized.includes('raw provider stack'), false, testCase.name);
      assert.equal(serialized.includes('not json'), false, testCase.name);
    }
  } finally {
    restoreEnv(snapshot);
  }
});
