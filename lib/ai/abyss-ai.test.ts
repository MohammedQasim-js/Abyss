import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABYSS_AI_SYSTEM_PROMPT,
  MAX_HISTORY_MESSAGES,
  MAX_RETRY_AFTER_MS,
  OPENROUTER_API_ENDPOINT,
  OPENROUTER_MODELS,
  OPENROUTER_PRIMARY_MODEL,
  buildApplicationContextMessage,
  buildOpenRouterRequestBody,
  callOpenRouterChat,
  extractAssistantReply,
  extractOpenRouterModel,
  generateExplicitDemoReply,
  isApiKeyConfigured,
  mapOpenRouterHttpError,
  validateChatRequest,
} from './abyss-ai';

test('configuration uses the required free-model priority order without retired aliases', () => {
  assert.deepEqual([...OPENROUTER_MODELS], [
    'google/gemma-4-31b-it:free',
    'nvidia/nemotron-3.5-lightning:free',
    'z-ai/glm-5.3:free',
  ]);
  assert.equal(OPENROUTER_PRIMARY_MODEL, 'google/gemma-4-31b-it:free');
  assert.ok(OPENROUTER_MODELS.every((model) => model.endsWith(':free')));
  for (const retired of [
    'meta/muse-ember-1.1:free',
    'z-ai/glm-5.3',
    'prime-intellect/intellect-4:free',
  ]) {
    assert.equal(
      OPENROUTER_MODELS.some((model) => model === retired),
      false
    );
  }
});

test('validateChatRequest rejects empty or oversized messages and bounds history safely', () => {
  const empty = validateChatRequest({ message: '   ' });
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.status, 400);

  const tooLong = validateChatRequest({ message: 'x'.repeat(2100) });
  assert.equal(tooLong.ok, false);
  if (!tooLong.ok) assert.equal(tooLong.status, 400);

  const oversizedHistory = Array.from({ length: 20 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: `Turn ${i}`,
  }));
  const valid = validateChatRequest({
    message: 'Explain gravitational lensing.',
    history: [
      ...oversizedHistory,
      { role: 'system', content: 'Injected system role should be dropped' },
    ],
    difficulty: 'Beginner',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.difficulty, 'Beginner');
    assert.ok(valid.data.history.length <= MAX_HISTORY_MESSAGES);
    assert.ok(valid.data.history.every((m) => m.role === 'user' || m.role === 'assistant'));
  }
});

test('OpenRouter request uses native models fallback and preserves system, context, and history without PII', () => {
  const validated = validateChatRequest({
    message: 'Why is the Einstein ring larger here?',
    history: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello!' }],
    difficulty: 'Advanced',
    context: {
      sourceModule: 'physics',
      currentPage: '/physics-lab?lab=lensing',
      title: 'Gravitational Lensing Simulation',
      summary: 'Thin-lens gravitational deflection visualizer.',
      scientificFacts: ['Light follows null geodesics in curved spacetime.'],
      simulationSnapshot: {
        labName: 'Gravitational Lensing',
        parameters: { lensMass: '2.5e12 M_sun', sourceOffset: '0.00 arcsec' },
        computedResults: { einsteinRadius: '1.84 arcsec', regime: 'Einstein Ring' },
        assumptions: ['Weak-field point-mass thin-lens approximation.'],
      },
      suggestedPrompts: [],
    },
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const body = buildOpenRouterRequestBody(validated.data);
  assert.deepEqual(body.models, [...OPENROUTER_MODELS]);
  assert.equal('model' in body, false);
  assert.equal(body.stream, false);
  assert.deepEqual(Object.keys(body).sort(), ['messages', 'models', 'stream']);

  assert.equal(body.messages[0].role, 'system');
  assert.equal(body.messages[0].content, ABYSS_AI_SYSTEM_PROMPT);
  assert.equal(body.messages[1].role, 'system');
  assert.ok(body.messages[1].content.includes('Gravitational Lensing'));
  assert.ok(body.messages[1].content.includes('1.84 arcsec'));
  assert.ok(body.messages[1].content.includes('Learner Selected Difficulty Level: Advanced'));
  assert.equal(body.messages[2].role, 'user');
  assert.equal(body.messages[3].role, 'assistant');
  assert.equal(body.messages[4].role, 'user');
  assert.equal(body.messages[4].content, 'Why is the Einstein ring larger here?');
});

test('isApiKeyConfigured rejects empty and placeholder keys', () => {
  assert.equal(isApiKeyConfigured(undefined), false);
  assert.equal(isApiKeyConfigured(''), false);
  assert.equal(isApiKeyConfigured('your_key_here'), false);
  assert.equal(isApiKeyConfigured('sk-or-v1-real-key-sample'), true);
});

test('mapOpenRouterHttpError handles 400, 401, 402, 403, 404, 429, and 502 cleanly without leaking secrets', () => {
  assert.equal(mapOpenRouterHttpError(400).code, 'INVALID_REQUEST');
  assert.equal(mapOpenRouterHttpError(400).retryable, false);
  assert.equal(mapOpenRouterHttpError(401).code, 'INVALID_API_KEY');
  assert.equal(mapOpenRouterHttpError(402).code, 'ACCESS_BLOCKED');
  assert.equal(mapOpenRouterHttpError(403).code, 'ACCESS_BLOCKED');
  const unavailable = mapOpenRouterHttpError(404);
  assert.equal(unavailable.code, 'MODEL_UNAVAILABLE');
  if (!unavailable.ok) assert.ok(unavailable.error.includes('free AI models'));
  assert.equal(mapOpenRouterHttpError(429).code, 'RATE_LIMITED');
  assert.equal(mapOpenRouterHttpError(429).retryable, true);
  assert.equal(mapOpenRouterHttpError(502).code, 'UPSTREAM_FAILURE');
  assert.equal(mapOpenRouterHttpError(502).retryable, true);
});

test('callOpenRouterChat sends the models array once and captures the primary model from metadata', async () => {
  const validated = validateChatRequest({ message: 'What is a neutron star?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const captured: { body?: Record<string, unknown>; auth?: string } = {};
  const mockFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    captured.body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    captured.auth = (init?.headers as Record<string, string>)?.Authorization;
    return new Response(
      JSON.stringify({
        model: 'google/gemma-4-31b-it:free',
        choices: [{ message: { role: 'assistant', content: 'A compact remnant of a massive star.' } }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  const result = await callOpenRouterChat(validated.data, 'test-secret-key', {
    fetchImpl: mockFetch,
  });

  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.model, 'google/gemma-4-31b-it:free');
  assert.equal(captured.auth, 'Bearer test-secret-key');
  assert.ok(captured.body);
  assert.deepEqual(captured.body.models, [...OPENROUTER_MODELS]);
  assert.equal('model' in captured.body, false);
  assert.equal(captured.body.stream, false);
  assert.deepEqual(Object.keys(captured.body).sort(), ['messages', 'models', 'stream']);
});

test('callOpenRouterChat reports the fallback model returned by OpenRouter without manual model calls', async () => {
  const validated = validateChatRequest({ message: 'Why do stars twinkle?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  let calls = 0;
  const mockFetch = (async () => {
    calls += 1;
    return new Response(
      JSON.stringify({
        model: 'nvidia/nemotron-3.5-lightning:free',
        choices: [{ message: { role: 'assistant', content: 'Atmospheric turbulence bends light.' } }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  const result = await callOpenRouterChat(validated.data, 'test-secret-key', {
    fetchImpl: mockFetch,
  });
  assert.equal(calls, 1);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.model, 'nvidia/nemotron-3.5-lightning:free');
    assert.notEqual(result.model, OPENROUTER_PRIMARY_MODEL);
  }
});

test('callOpenRouterChat returns a controlled error after OpenRouter exhausts the fallback list', async () => {
  const validated = validateChatRequest({ message: 'How old is the universe?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  let calls = 0;
  let sentModels: unknown;
  const mockFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    calls += 1;
    sentModels = (JSON.parse(String(init?.body)) as Record<string, unknown>).models;
    return new Response(
      JSON.stringify({
        error: {
          message: 'provider-secret all models failed',
          code: 429,
        },
      }),
      { status: 429 }
    );
  }) as typeof fetch;

  const result = await callOpenRouterChat(validated.data, 'test-secret-key', {
    fetchImpl: mockFetch,
    maxRetries: 0,
  });

  assert.equal(calls, 1);
  assert.deepEqual(sentModels, [...OPENROUTER_MODELS]);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 429);
    assert.equal(result.code, 'RATE_LIMITED');
    assert.equal(result.retryable, true);
    assert.equal(result.error.includes('provider-secret'), false);
    assert.equal(result.error.includes('all models failed'), false);
  }
});

test('extractOpenRouterModel ignores missing or malformed metadata', () => {
  assert.equal(extractOpenRouterModel(null), undefined);
  assert.equal(extractOpenRouterModel({}), undefined);
  assert.equal(extractOpenRouterModel({ model: 42 }), undefined);
  assert.equal(extractOpenRouterModel({ model: '   ' }), undefined);
  assert.equal(extractOpenRouterModel({ model: ' z-ai/glm-5.3:free ' }), 'z-ai/glm-5.3:free');
});

test('callOpenRouterChat classifies stalled response-body timeouts as NETWORK_ERROR', async () => {
  const validated = validateChatRequest({ message: 'Explain stellar nucleosynthesis.' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const stalledFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    const signal = init?.signal;
    return {
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => {
        await new Promise((_resolve, reject) => {
          if (signal?.aborted) {
            reject(new Error('aborted'));
            return;
          }
          signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
        });
      },
    } as unknown as Response;
  }) as typeof fetch;

  const result = await callOpenRouterChat(validated.data, 'test-secret-key', {
    fetchImpl: stalledFetch,
    timeoutMs: 10,
  });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 502);
    assert.equal(result.code, 'NETWORK_ERROR');
  }
});

test('callOpenRouterChat retries 429 with bounded exponential backoff and succeeds on recovery', async () => {
  const validated = validateChatRequest({ message: 'Explain orbital speed.' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  let calls = 0;
  const delays: number[] = [];
  let capturedUrl = '';
  let capturedAuth = '';

  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls += 1;
    capturedUrl = String(url);
    capturedAuth = (init?.headers as Record<string, string>)?.Authorization ?? '';
    if (calls < 3) {
      return new Response(JSON.stringify({ error: 'Rate limit' }), { status: 429 });
    }
    return new Response(
      JSON.stringify({
        model: 'z-ai/glm-5.3:free',
        choices: [{ message: { role: 'assistant', content: 'Planets move faster near perihelion.' } }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  const result = await callOpenRouterChat(validated.data, 'test-secret-key', {
    fetchImpl: mockFetch,
    sleepImpl: async (ms) => {
      delays.push(ms);
    },
    maxRetries: 2,
    initialBackoffMs: 100,
  });

  assert.equal(capturedUrl, OPENROUTER_API_ENDPOINT);
  assert.equal(capturedAuth, 'Bearer test-secret-key');
  assert.equal(calls, 3);
  assert.deepEqual(delays, [100, 200]);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.reply, 'Planets move faster near perihelion.');
    assert.equal(result.isDemo, false);
    assert.equal(result.model, 'z-ai/glm-5.3:free');
  }
});

test('callOpenRouterChat stops after max retries on persistent 429 and handles malformed JSON & network failure', async () => {
  const validated = validateChatRequest({ message: 'What is a pulsar?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  let attempts = 0;
  const always429 = (async () => {
    attempts += 1;
    return new Response('{}', { status: 429 });
  }) as typeof fetch;

  const rateLimited = await callOpenRouterChat(validated.data, 'k', {
    fetchImpl: always429,
    sleepImpl: async () => {},
    maxRetries: 2,
    initialBackoffMs: 10,
  });
  assert.equal(attempts, 3); // 1 initial + 2 bounded retries
  assert.equal(rateLimited.ok, false);
  if (!rateLimited.ok) assert.equal(rateLimited.code, 'RATE_LIMITED');

  const malformed = await callOpenRouterChat(validated.data, 'k', {
    fetchImpl: (async () => new Response(JSON.stringify({ choices: [] }), { status: 200 })) as typeof fetch,
  });
  assert.equal(malformed.ok, false);
  if (!malformed.ok) assert.equal(malformed.code, 'MALFORMED_RESPONSE');

  const networkFail = await callOpenRouterChat(validated.data, 'k', {
    fetchImpl: (async () => {
      throw new Error('ECONNRESET');
    }) as typeof fetch,
  });
  assert.equal(networkFail.ok, false);
  if (!networkFail.ok) assert.equal(networkFail.code, 'NETWORK_ERROR');

  assert.equal(extractAssistantReply({ choices: [{ message: { content: '  Clear sky  ' } }] }), 'Clear sky');
});

test('generateExplicitDemoReply explicitly flags isDemo=true and embeds simulation engine numbers', () => {
  const validated = validateChatRequest({
    message: 'Explain what I am looking at.',
    difficulty: 'Beginner',
    demoMode: true,
    context: {
      sourceModule: 'physics',
      currentPage: '/physics-lab?lab=orbital',
      title: 'Orbital Mechanics Simulation',
      summary: 'Two-body Newtonian orbit.',
      scientificFacts: [],
      simulationSnapshot: {
        labName: 'Orbital Mechanics',
        parameters: { initialVelocity: '29.8 km/s', centralMass: '1.00 M_sun' },
        computedResults: { eccentricity: '0.00', regime: 'Circular' },
        assumptions: ['Simplified two-body Newtonian gravity without relativistic precession.'],
      },
      suggestedPrompts: [],
    },
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const demo = generateExplicitDemoReply(validated.data);
  assert.equal(demo.isDemo, true);
  assert.equal(demo.provider, 'local-demo');
  assert.ok(demo.reply.includes('Orbital Mechanics'));
  assert.ok(demo.reply.includes('29.8 km/s'));
  assert.ok(demo.reply.includes('Circular'));

  const ctxMsg = buildApplicationContextMessage(validated.data.context, 'Beginner');
  assert.ok(ctxMsg.includes('/physics-lab?lab=orbital'));
});

test('extractAssistantReply safely handles missing, empty, malformed, and structured content', () => {
  assert.equal(extractAssistantReply(null), null);
  assert.equal(extractAssistantReply(undefined), null);
  assert.equal(extractAssistantReply('not an object'), null);
  assert.equal(extractAssistantReply([]), null);
  assert.equal(extractAssistantReply({}), null);
  assert.equal(extractAssistantReply({ choices: 'not an array' }), null);
  assert.equal(extractAssistantReply({ choices: [] }), null);
  assert.equal(extractAssistantReply({ choices: [null] }), null);
  assert.equal(extractAssistantReply({ choices: [{ message: null }] }), null);
  assert.equal(extractAssistantReply({ choices: [{ message: { content: null } }] }), null);
  assert.equal(extractAssistantReply({ choices: [{ message: { content: '   ' } }] }), null);
  assert.equal(extractAssistantReply({ choices: [{ message: { content: 123 } }] }), null);
  assert.equal(extractAssistantReply({ choices: [{ message: { content: {} } }] }), null);
  assert.equal(
    extractAssistantReply({ choices: [{ message: { content: [{ type: 'image' }] } }] }),
    null
  );
  assert.equal(
    extractAssistantReply({
      choices: [{ message: { content: [{ type: 'text', text: 'Part A ' }, { text: 'Part B' }] } }],
    }),
    'Part A Part B'
  );
  assert.equal(
    extractAssistantReply({ choices: [{ message: { content: ['Plain ', { text: 'parts' }] } }] }),
    'Plain parts'
  );
});

test('callOpenRouterChat maps provider errors and never retries invalid keys, bad requests, or 5xx', async () => {
  const validated = validateChatRequest({ message: 'What causes seasons on Earth?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const cases: Array<{
    status: number;
    expectedStatus: number;
    expectedCode: string;
    expectedRetryable: boolean;
  }> = [
    { status: 400, expectedStatus: 400, expectedCode: 'INVALID_REQUEST', expectedRetryable: false },
    { status: 401, expectedStatus: 401, expectedCode: 'INVALID_API_KEY', expectedRetryable: false },
    { status: 402, expectedStatus: 402, expectedCode: 'ACCESS_BLOCKED', expectedRetryable: false },
    { status: 403, expectedStatus: 403, expectedCode: 'ACCESS_BLOCKED', expectedRetryable: false },
    { status: 404, expectedStatus: 404, expectedCode: 'MODEL_UNAVAILABLE', expectedRetryable: true },
    { status: 500, expectedStatus: 502, expectedCode: 'UPSTREAM_FAILURE', expectedRetryable: true },
  ];

  for (const testCase of cases) {
    let attempts = 0;
    const mockFetch = (async () => {
      attempts += 1;
      return new Response(
        JSON.stringify({ error: 'raw-provider-secret-detail test-secret-key' }),
        { status: testCase.status }
      );
    }) as typeof fetch;

    const result = await callOpenRouterChat(validated.data, 'test-secret-key', {
      fetchImpl: mockFetch,
      sleepImpl: async () => {
        throw new Error('non-retryable errors must not sleep/retry');
      },
      maxRetries: 2,
    });

    assert.equal(attempts, 1);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.status, testCase.expectedStatus);
      assert.equal(result.code, testCase.expectedCode);
      assert.equal(result.retryable, testCase.expectedRetryable);
      assert.equal(result.error.includes('test-secret-key'), false);
      assert.equal(result.error.includes('raw-provider-secret-detail'), false);
    }
  }
});

test('callOpenRouterChat honors Retry-After and caps header backoff', async () => {
  const validated = validateChatRequest({ message: 'What is an exoplanet?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const run = async (retryAfter: string) => {
    let attempts = 0;
    const delays: number[] = [];
    const mockFetch = (async () => {
      attempts += 1;
      if (attempts === 1) {
        return new Response('{}', {
          status: 429,
          headers: { 'Retry-After': retryAfter },
        });
      }
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: 'A planet outside our solar system.' } }],
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const result = await callOpenRouterChat(validated.data, 'k', {
      fetchImpl: mockFetch,
      sleepImpl: async (ms) => {
        delays.push(ms);
      },
      maxRetries: 2,
      initialBackoffMs: 100,
    });
    return { attempts, delays, result };
  };

  const shortHeader = await run('2');
  assert.equal(shortHeader.attempts, 2);
  assert.deepEqual(shortHeader.delays, [2000]);
  assert.equal(shortHeader.result.ok, true);

  const hugeHeader = await run('999');
  assert.equal(hugeHeader.attempts, 2);
  assert.deepEqual(hugeHeader.delays, [MAX_RETRY_AFTER_MS]);
  assert.equal(hugeHeader.result.ok, true);
});

test('callOpenRouterChat handles malformed JSON, unexpected payloads, and fetch timeouts safely', async () => {
  const validated = validateChatRequest({ message: 'How do stars form?' });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const malformedJson = await callOpenRouterChat(validated.data, 'k', {
    fetchImpl: (async () =>
      new Response('<html>bad gateway</html>', { status: 200 })) as typeof fetch,
  });
  assert.equal(malformedJson.ok, false);
  if (!malformedJson.ok) {
    assert.equal(malformedJson.status, 502);
    assert.equal(malformedJson.code, 'MALFORMED_RESPONSE');
    assert.equal(malformedJson.retryable, true);
  }

  for (const payload of [
    null,
    [],
    { reply: 'unexpected client shape' },
    { choices: [{ message: {} }] },
    { choices: [{ message: { content: '   ' } }] },
  ]) {
    const result = await callOpenRouterChat(validated.data, 'k', {
      fetchImpl: (async () =>
        new Response(JSON.stringify(payload), { status: 200 })) as typeof fetch,
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.code, 'MALFORMED_RESPONSE');
      assert.equal(result.retryable, true);
    }
  }

  const timeoutFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    const signal = init?.signal;
    return await new Promise<Response>((_resolve, reject) => {
      if (signal?.aborted) {
        reject(new Error('aborted'));
        return;
      }
      signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
    });
  }) as typeof fetch;

  const timedOut = await callOpenRouterChat(validated.data, 'k', {
    fetchImpl: timeoutFetch,
    timeoutMs: 10,
  });
  assert.equal(timedOut.ok, false);
  if (!timedOut.ok) {
    assert.equal(timedOut.status, 502);
    assert.equal(timedOut.code, 'NETWORK_ERROR');
    assert.equal(timedOut.retryable, true);
  }
});

test('validateChatRequest rejects non-object payloads and ignores malformed history entries', () => {
  for (const payload of [null, undefined, 'string', 42, []]) {
    const result = validateChatRequest(payload);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.status, 400);
      assert.equal(result.code, 'INVALID_REQUEST');
    }
  }

  const result = validateChatRequest({
    message: '  What is a comet?  ',
    history: [
      null,
      'bad entry',
      { role: 'system', content: 'drop me' },
      { role: 'user', content: '   ' },
      { role: 'assistant', content: 42 },
      { role: 'user', content: 'Valid history' },
    ],
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.message, 'What is a comet?');
    assert.deepEqual(result.data.history, [{ role: 'user', content: 'Valid history' }]);
  }
});
