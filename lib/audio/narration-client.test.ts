import test from 'node:test';
import assert from 'node:assert/strict';
import { NARRATION_SPEECH_ENDPOINT, requestNarrationAudio } from './narration-client';
import type { NarrationGenerationRequest } from './narration-source';

function makeRequest(overrides?: Partial<NarrationGenerationRequest>): NarrationGenerationRequest {
  return {
    journeyId: 'into-the-abyss',
    stageId: 'abyss-4',
    narration: 'Unused client copy.',
    narrationHash: 'a'.repeat(64),
    signal: new AbortController().signal,
    ...overrides,
  };
}

test('requestNarrationAudio posts stage ids only, validates hash, and caches the blob', async () => {
  const hash = 'b'.repeat(64);
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return new Response(new Uint8Array([0x49, 0x44, 0x33]), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-Narration-Text-SHA256': hash,
      },
    });
  }) as typeof fetch;

  const request = makeRequest({ narrationHash: hash });
  const blob = await requestNarrationAudio(request, fetchImpl);
  assert.equal(blob.type, 'audio/mpeg');
  assert.deepEqual(Array.from(new Uint8Array(await blob.arrayBuffer())), [0x49, 0x44, 0x33]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, NARRATION_SPEECH_ENDPOINT);
  assert.equal(calls[0].init?.method, 'POST');
  const body = JSON.parse(String(calls[0].init?.body)) as Record<string, unknown>;
  assert.deepEqual(body, {
    journeyId: 'into-the-abyss',
    stageId: 'abyss-4',
    narrationHash: hash,
  });
  assert.equal('narration' in body, false);

  const cached = await requestNarrationAudio(request, fetchImpl);
  assert.equal(cached.size, blob.size);
  assert.equal(calls.length, 1);
});

test('requestNarrationAudio surfaces controlled JSON errors from non-OK responses', async () => {
  const fetchImpl = (async () =>
    new Response(JSON.stringify({ code: 'RATE_LIMITED', error: 'Wait a moment.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: 'c'.repeat(64) }), fetchImpl),
    /Wait a moment\./
  );
});

test('requestNarrationAudio handles a 200 JSON payload as an error, not audio', async () => {
  const fetchImpl = (async () =>
    new Response(JSON.stringify({ error: 'Unexpected JSON error.' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: 'd'.repeat(64) }), fetchImpl),
    /Unexpected JSON error\./
  );
});

test('requestNarrationAudio rejects wrong MIME, wrong hash, empty audio, and pre-aborted requests', async () => {
  const hash = 'e'.repeat(64);
  const htmlFetch = (async () =>
    new Response('<html/>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    })) as typeof fetch;
  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: hash }), htmlFetch),
    /unexpected content type/
  );

  const wrongHashFetch = (async () =>
    new Response(new Uint8Array([1]), {
      status: 200,
      headers: { 'Content-Type': 'audio/mpeg', 'X-Narration-Text-SHA256': '0'.repeat(64) },
    })) as typeof fetch;
  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: hash }), wrongHashFetch),
    /did not match/
  );

  const emptyFetch = (async () =>
    new Response(new Uint8Array(0), {
      status: 200,
      headers: { 'Content-Type': 'audio/mpeg', 'X-Narration-Text-SHA256': hash },
    })) as typeof fetch;
  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: hash }), emptyFetch),
    /returned no data/
  );

  const networkFetch = (async () => {
    throw new TypeError('Failed to fetch');
  }) as typeof fetch;
  await assert.rejects(
    () =>
      requestNarrationAudio(
        makeRequest({ narrationHash: 'f'.repeat(64) }),
        networkFetch
      ),
    /Unable to reach the narration service/
  );

  const controller = new AbortController();
  controller.abort();
  let fetchCalls = 0;
  const neverCalled = (async () => {
    fetchCalls += 1;
    return new Response();
  }) as typeof fetch;
  await assert.rejects(
    () =>
      requestNarrationAudio(
        makeRequest({ narrationHash: hash, signal: controller.signal }),
        neverCalled
      ),
    /aborted/i
  );
  assert.equal(fetchCalls, 0);
});
