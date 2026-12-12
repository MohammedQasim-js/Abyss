import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABYSS_AI_SYSTEM_PROMPT,
  MAX_HISTORY_MESSAGES,
  OPENROUTER_API_ENDPOINT,
  OPENROUTER_MODEL,
  buildApplicationContextMessage,
  buildOpenRouterRequestBody,
  callOpenRouterChat,
  extractAssistantReply,
  generateExplicitDemoReply,
  isApiKeyConfigured,
  mapOpenRouterHttpError,
  validateChatRequest,
} from './abyss-ai';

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

test('OpenRouter request payload uses exact documented format and separates system, context, and history without PII', () => {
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
  assert.equal(body.model, OPENROUTER_MODEL);
  assert.equal(body.model, 'meta/muse-ember-1.1:free');
  assert.equal(body.stream, false);
  assert.deepEqual(Object.keys(body).sort(), ['messages', 'model', 'stream']);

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

test('mapOpenRouterHttpError handles 401, 402, 403, 404, 429, and 502 cleanly without leaking secrets', () => {
  assert.equal(mapOpenRouterHttpError(401).code, 'INVALID_API_KEY');
  assert.equal(mapOpenRouterHttpError(402).code, 'ACCESS_BLOCKED');
  assert.equal(mapOpenRouterHttpError(403).code, 'ACCESS_BLOCKED');
  assert.equal(mapOpenRouterHttpError(404).code, 'MODEL_UNAVAILABLE');
  assert.equal(mapOpenRouterHttpError(429).code, 'RATE_LIMITED');
  assert.equal(mapOpenRouterHttpError(429).retryable, true);
  assert.equal(mapOpenRouterHttpError(502).code, 'UPSTREAM_FAILURE');
  assert.equal(mapOpenRouterHttpError(502).retryable, true);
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
    assert.equal(result.model, OPENROUTER_MODEL);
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
