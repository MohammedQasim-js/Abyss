import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { NARRATION_SPEECH_ENDPOINT, requestNarrationAudio } from './narration-client';
import type { NarrationGenerationRequest } from './narration-source';
import {
  NARRATION_AUDIO_FORMAT,
  NARRATION_DELIVERY_INSTRUCTIONS,
  NARRATION_SYNTHESIS_SPEED,
  NARRATION_TTS_FALLBACK_MODEL,
  NARRATION_TTS_PRIMARY_MODEL,
  NARRATION_VOICE_CONFIG,
} from './narration-config';
import {
  buildNarrationCacheKey,
  readNarrationCache,
  type NarrationCacheIdentity,
} from './narration-cache';
import {
  installFakeIndexedDB,
  type FakeIndexedDBController,
} from './test-indexeddb';

let idb: FakeIndexedDBController;

beforeEach(() => {
  idb = installFakeIndexedDB();
});

afterEach(() => {
  idb.restore();
});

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

function makeCacheIdentity(
  request: NarrationGenerationRequest,
  model: string
): NarrationCacheIdentity {
  return {
    journeyId: request.journeyId,
    stageId: request.stageId,
    narrationHash: request.narrationHash,
    model,
    voiceConfig: NARRATION_VOICE_CONFIG,
    synthesisSpeed: NARRATION_SYNTHESIS_SPEED,
    format: NARRATION_AUDIO_FORMAT,
    deliveryInstructions: NARRATION_DELIVERY_INSTRUCTIONS,
  };
}

function audioResponse(
  hash: string,
  model: string = NARRATION_TTS_PRIMARY_MODEL,
  bytes: Uint8Array<ArrayBuffer> = new Uint8Array([0x49, 0x44, 0x33, 0x04])
): Response {
  return new Response(bytes, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'X-Narration-Text-SHA256': hash,
      'X-Narration-Model': model,
    },
  });
}

test('requestNarrationAudio posts stage ids only, validates hash, and caches the blob in IndexedDB', async () => {
  const hash = 'b'.repeat(64);
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return new Response(new Uint8Array([0x49, 0x44, 0x33]), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-Narration-Text-SHA256': hash,
        'X-Narration-Model': NARRATION_TTS_PRIMARY_MODEL,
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

  const cachedRecord = await readNarrationCache(
    makeCacheIdentity(request, NARRATION_TTS_PRIMARY_MODEL)
  );
  assert.ok(cachedRecord, 'live audio should be stored in IndexedDB');

  const cached = await requestNarrationAudio(request, fetchImpl);
  assert.equal(cached.size, blob.size);
  assert.equal(calls.length, 1);
});

test('requestNarrationAudio caches fallback-model audio under the reported model key', async () => {
  const hash = '5'.repeat(64);
  let calls = 0;
  const fetchImpl = (async () => {
    calls += 1;
    return audioResponse(hash, NARRATION_TTS_FALLBACK_MODEL);
  }) as typeof fetch;

  const request = makeRequest({ stageId: 'abyss-5', narrationHash: hash });
  await requestNarrationAudio(request, fetchImpl);
  const fallbackKey = buildNarrationCacheKey(
    makeCacheIdentity(request, NARRATION_TTS_FALLBACK_MODEL)
  );
  assert.ok(idb.read('narration', fallbackKey));
  assert.equal(
    await readNarrationCache(
      makeCacheIdentity(request, NARRATION_TTS_PRIMARY_MODEL)
    ),
    null
  );

  await requestNarrationAudio(request, fetchImpl);
  assert.equal(calls, 1);
});

test('requestNarrationAudio deduplicates concurrent requests for the same stage and hash', async () => {
  const hash = '6'.repeat(64);
  let calls = 0;
  const fetchImpl = (async () => {
    calls += 1;
    await new Promise((resolve) => setTimeout(resolve, 10));
    return audioResponse(hash);
  }) as typeof fetch;

  const request = makeRequest({ stageId: 'abyss-5', narrationHash: hash });
  const [first, second] = await Promise.all([
    requestNarrationAudio(request, fetchImpl),
    requestNarrationAudio(request, fetchImpl),
  ]);
  assert.equal(calls, 1);
  assert.equal(first.size, second.size);
});

test('requestNarrationAudio rejects stale hashes and regenerates corrupted cache entries', async () => {
  const hash = '7'.repeat(64);
  let calls = 0;
  const fetchImpl = (async () => {
    calls += 1;
    return audioResponse(hash, NARRATION_TTS_PRIMARY_MODEL, new Uint8Array([0x49, 0x44, 0x33, calls]));
  }) as typeof fetch;

  const request = makeRequest({ stageId: 'abyss-4', narrationHash: hash });
  await requestNarrationAudio(request, fetchImpl);
  assert.equal(calls, 1);

  const key = buildNarrationCacheKey(
    makeCacheIdentity(request, NARRATION_TTS_PRIMARY_MODEL)
  );
  const stored = idb.read('narration', key) as Record<string, unknown>;
  assert.ok(stored);
  const original = new Uint8Array(await (stored.audio as Blob).arrayBuffer());
  const corruptedBytes = new Uint8Array(original);
  corruptedBytes[0] ^= 0xff;
  idb.seed('narration', {
    ...stored,
    audio: new Blob([corruptedBytes], { type: 'audio/mpeg' }),
  });

  const regenerated = await requestNarrationAudio(request, fetchImpl);
  assert.equal(calls, 2);
  assert.deepEqual(
    Array.from(new Uint8Array(await regenerated.arrayBuffer())),
    [0x49, 0x44, 0x33, 2]
  );

  // The regenerated valid entry is reused without another API call.
  await requestNarrationAudio(request, fetchImpl);
  assert.equal(calls, 2);

  // A stale hash must not reuse the cached audio for the old text.
  const staleRequest = makeRequest({
    stageId: 'abyss-4',
    narrationHash: '8'.repeat(64),
  });
  const staleFetch = (async () => {
    calls += 1;
    return audioResponse('8'.repeat(64));
  }) as typeof fetch;
  await requestNarrationAudio(staleRequest, staleFetch);
  assert.equal(calls, 3);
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

test('requestNarrationAudio rejects wrong MIME, wrong hash, wrong model, empty audio, and pre-aborted requests', async () => {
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
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-Narration-Text-SHA256': '0'.repeat(64),
        'X-Narration-Model': NARRATION_TTS_PRIMARY_MODEL,
      },
    })) as typeof fetch;
  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: hash }), wrongHashFetch),
    /did not match/
  );

  const wrongModelFetch = (async () =>
    new Response(new Uint8Array([1]), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-Narration-Text-SHA256': hash,
        'X-Narration-Model': 'fish-audio/paid-model',
      },
    })) as typeof fetch;
  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: hash }), wrongModelFetch),
    /allowed speech model/
  );

  const emptyFetch = (async () =>
    new Response(new Uint8Array(0), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-Narration-Text-SHA256': hash,
        'X-Narration-Model': NARRATION_TTS_PRIMARY_MODEL,
      },
    })) as typeof fetch;
  await assert.rejects(
    () => requestNarrationAudio(makeRequest({ narrationHash: hash }), emptyFetch),
    /returned no data/
  );

  // No rejected response may be written to the cache.
  let goodCalls = 0;
  const goodFetch = (async () => {
    goodCalls += 1;
    return audioResponse(hash);
  }) as typeof fetch;
  const goodRequest = makeRequest({ narrationHash: hash });
  await requestNarrationAudio(goodRequest, goodFetch);
  assert.equal(goodCalls, 1);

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
