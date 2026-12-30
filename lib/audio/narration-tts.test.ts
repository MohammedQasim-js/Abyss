import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_NARRATION_TTS_MODELS,
  MAX_NARRATION_INPUT_CHARS,
  NARRATION_DELIVERY_INSTRUCTIONS,
  NARRATION_TTS_FALLBACK_MODEL,
  NARRATION_TTS_PRIMARY_MODEL,
  OPENROUTER_TTS_ENDPOINT,
  buildNarrationSpeechBody,
  resolveNarrationTtsModels,
  synthesizeNarration,
} from './narration-tts';

test('resolveNarrationTtsModels uses only allowlisted free Fish Audio IDs', () => {
  assert.deepEqual(resolveNarrationTtsModels({}), [
    NARRATION_TTS_PRIMARY_MODEL,
    NARRATION_TTS_FALLBACK_MODEL,
  ]);

  const paidEnv = resolveNarrationTtsModels({
    NARRATION_TTS_PRIMARY_MODEL: 'fish-audio/s3-pro',
    NARRATION_TTS_FALLBACK_MODEL: 'fish-audio/s2.1-pro',
  });
  assert.deepEqual(paidEnv, [
    NARRATION_TTS_PRIMARY_MODEL,
    NARRATION_TTS_FALLBACK_MODEL,
  ]);
  for (const model of paidEnv) {
    assert.ok(ALLOWED_NARRATION_TTS_MODELS.includes(model));
    assert.ok(model.endsWith(':free'));
  }

  const duplicated = resolveNarrationTtsModels({
    NARRATION_TTS_PRIMARY_MODEL: NARRATION_TTS_FALLBACK_MODEL,
    NARRATION_TTS_FALLBACK_MODEL: NARRATION_TTS_FALLBACK_MODEL,
  });
  assert.deepEqual(duplicated, [NARRATION_TTS_FALLBACK_MODEL]);
});

test('buildNarrationSpeechBody keeps canonical text exact, omits voice, and pins Fish Audio', () => {
  const canonical = '  Light bends — exactly, with punctuation & units (10 km)!  ';
  const body = buildNarrationSpeechBody(NARRATION_TTS_PRIMARY_MODEL, canonical);
  assert.equal(body.model, NARRATION_TTS_PRIMARY_MODEL);
  assert.equal(body.input, canonical);
  assert.equal(body.response_format, 'mp3');
  assert.equal(body.instructions, NARRATION_DELIVERY_INSTRUCTIONS);
  assert.deepEqual(body.provider, {
    only: ['fish-audio'],
    allow_fallbacks: false,
  });
  assert.equal('voice' in body, false);
});

test('synthesizeNarration rejects empty and oversized text without calling upstream', async () => {
  let fetchCalls = 0;
  const fetchImpl = (async () => {
    fetchCalls += 1;
    return new Response();
  }) as typeof fetch;

  const empty = await synthesizeNarration({
    text: '   ',
    apiKey: 'test-key',
    fetchImpl,
  });
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.code, 'NARRATION_EMPTY');

  const tooLong = await synthesizeNarration({
    text: 'a'.repeat(MAX_NARRATION_INPUT_CHARS + 1),
    apiKey: 'test-key',
    fetchImpl,
  });
  assert.equal(tooLong.ok, false);
  if (!tooLong.ok) assert.equal(tooLong.code, 'NARRATION_TOO_LONG');
  assert.equal(fetchCalls, 0);
});

test('synthesizeNarration falls back once on provider 503 and passes exact text', async () => {
  const bodies: Record<string, unknown>[] = [];
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(input), OPENROUTER_TTS_ENDPOINT);
    assert.equal(init?.method, 'POST');
    const headers = new Headers(init?.headers);
    assert.equal(headers.get('authorization'), 'Bearer test-key');
    assert.equal(headers.get('content-type'), 'application/json');
    bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    if (bodies.length === 1) {
      return new Response(JSON.stringify({ error: { message: 'unavailable' } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(new Uint8Array([0x49, 0x44, 0x33]), {
      status: 200,
      headers: { 'Content-Type': 'audio/mpeg' },
    });
  }) as typeof fetch;

  const text = 'Exact canonical narration — unchanged.';
  const result = await synthesizeNarration({
    text,
    apiKey: 'test-key',
    fetchImpl,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.model, NARRATION_TTS_FALLBACK_MODEL);
    assert.equal(result.fallbackUsed, true);
    assert.equal(result.contentType, 'audio/mpeg');
    assert.deepEqual(Array.from(result.audio), [0x49, 0x44, 0x33]);
  }
  assert.equal(bodies.length, 2);
  assert.equal(bodies[0].model, NARRATION_TTS_PRIMARY_MODEL);
  assert.equal(bodies[1].model, NARRATION_TTS_FALLBACK_MODEL);
  assert.equal(bodies[0].input, text);
  assert.equal(bodies[1].input, text);
});

test('synthesizeNarration does not fall back on invalid credentials or malformed requests', async () => {
  for (const status of [400, 401, 402, 403, 422]) {
    let fetchCalls = 0;
    const fetchImpl = (async () => {
      fetchCalls += 1;
      return new Response('{}', {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    const result = await synthesizeNarration({
      text: 'Canonical text.',
      apiKey: 'test-key',
      fetchImpl,
    });
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.retryable, false);
    assert.equal(fetchCalls, 1, `expected no fallback for HTTP ${status}`);
  }
});

test('synthesizeNarration handles JSON and non-audio responses without treating them as audio', async () => {
  const jsonFetch = (async () =>
    new Response(JSON.stringify({ error: { message: 'provider error' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;
  const jsonResult = await synthesizeNarration({
    text: 'Canonical text.',
    apiKey: 'test-key',
    models: [NARRATION_TTS_PRIMARY_MODEL],
    fetchImpl: jsonFetch,
  });
  assert.equal(jsonResult.ok, false);
  if (!jsonResult.ok) assert.equal(jsonResult.code, 'MALFORMED_RESPONSE');

  const htmlFetch = (async () =>
    new Response('<html>oops</html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    })) as typeof fetch;
  const htmlResult = await synthesizeNarration({
    text: 'Canonical text.',
    apiKey: 'test-key',
    models: [NARRATION_TTS_PRIMARY_MODEL],
    fetchImpl: htmlFetch,
  });
  assert.equal(htmlResult.ok, false);
  if (!htmlResult.ok) assert.equal(htmlResult.code, 'MALFORMED_RESPONSE');
});

test('synthesizeNarration times out a hung model and falls back once', async () => {
  const models: string[] = [];
  const fetchImpl = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { model: string };
    models.push(body.model);
    if (models.length === 1) {
      return await new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new Error('aborted'));
        });
      });
    }
    return new Response(new Uint8Array([1, 2, 3]), {
      status: 200,
      headers: { 'Content-Type': 'audio/mpeg' },
    });
  }) as typeof fetch;

  const result = await synthesizeNarration({
    text: 'Canonical text.',
    apiKey: 'test-key',
    fetchImpl,
    timeoutMs: 20,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.fallbackUsed, true);
    assert.equal(result.model, NARRATION_TTS_FALLBACK_MODEL);
  }
  assert.deepEqual(models, [
    NARRATION_TTS_PRIMARY_MODEL,
    NARRATION_TTS_FALLBACK_MODEL,
  ]);
});

test('synthesizeNarration never exposes the API key in errors', async () => {
  const secret = 'sk-or-secret-should-not-leak';
  const fetchImpl = (async () => {
    throw new Error(`network failed with ${secret}`);
  }) as typeof fetch;
  const result = await synthesizeNarration({
    text: 'Canonical text.',
    apiKey: secret,
    fetchImpl,
  });
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(result).includes(secret), false);
});
