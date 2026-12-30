import type {
  GeneratedNarrationSource,
  NarrationGenerationRequest,
} from '@/lib/audio/narration-source';

export const NARRATION_SPEECH_ENDPOINT = '/api/journeys/narration';
const NARRATION_CACHE_NAME = 'abyss-journey-narration-v1';
const memoryCache = new Map<string, Blob>();

function getCacheKey(request: NarrationGenerationRequest): string {
  const origin =
    typeof location !== 'undefined' && location.origin
      ? location.origin
      : 'http://localhost';
  const path = [
    '/__abyss_narration_cache__',
    encodeURIComponent(request.journeyId),
    encodeURIComponent(request.stageId),
    encodeURIComponent(request.narrationHash),
  ].join('/');
  return `${origin}${path}`;
}

function canUseCacheStorage(): boolean {
  return typeof caches !== 'undefined' && typeof caches.open === 'function';
}

async function readCachedNarration(key: string): Promise<Blob | null> {
  const inMemory = memoryCache.get(key);
  if (inMemory) return inMemory;
  if (!canUseCacheStorage()) return null;
  try {
    const cache = await caches.open(NARRATION_CACHE_NAME);
    const response = await cache.match(key);
    if (!response) return null;
    const blob = await response.blob();
    if (!blob || blob.size === 0) return null;
    memoryCache.set(key, blob);
    return blob;
  } catch {
    return null;
  }
}

async function writeCachedNarration(key: string, blob: Blob): Promise<void> {
  memoryCache.set(key, blob);
  if (!canUseCacheStorage()) return;
  try {
    const cache = await caches.open(NARRATION_CACHE_NAME);
    await cache.put(
      key,
      new Response(blob, {
        status: 200,
        headers: { 'Content-Type': blob.type || 'audio/mpeg' },
      })
    );
  } catch {
    // Cache Storage may be disabled/full (private mode); playback still works.
  }
}

async function readErrorMessage(response: Response): Promise<string | null> {
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('json')) {
    try {
      await response.body?.cancel();
    } catch {
      // Ignore cancellation errors.
    }
    return null;
  }
  try {
    const payload = (await response.json()) as { error?: unknown } | null;
    return typeof payload?.error === 'string' && payload.error.trim()
      ? payload.error
      : null;
  } catch {
    return null;
  }
}

async function fetchNarrationAudio(
  request: NarrationGenerationRequest,
  fetchImpl: typeof fetch
): Promise<Blob> {
  let response: Response;
  try {
    response = await fetchImpl(NARRATION_SPEECH_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        journeyId: request.journeyId,
        stageId: request.stageId,
        narrationHash: request.narrationHash,
      }),
      signal: request.signal,
    });
  } catch (error) {
    if (
      request.signal.aborted ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      throw error;
    }
    throw new Error(
      'Unable to reach the narration service. Check your connection and try again.'
    );
  }

  if (!response.ok) {
    const message = await readErrorMessage(response);
    throw new Error(message ?? 'Narration audio could not be generated.');
  }

  const contentType =
    (response.headers.get('content-type') ?? '').split(';')[0]?.trim().toLowerCase() ??
    '';
  if (contentType === 'application/json' || contentType.endsWith('+json')) {
    const message = await readErrorMessage(response);
    throw new Error(message ?? 'Narration audio could not be generated.');
  }
  if (!contentType.startsWith('audio/')) {
    try {
      await response.body?.cancel();
    } catch {
      // Ignore cancellation errors.
    }
    throw new Error('Narration audio returned an unexpected content type.');
  }

  const responseHash = response.headers.get('x-narration-text-sha256');
  if (!responseHash || responseHash.toLowerCase() !== request.narrationHash) {
    try {
      await response.body?.cancel();
    } catch {
      // Ignore cancellation errors.
    }
    throw new Error('Narration audio did not match the current scene text.');
  }

  const rawBlob = await response.blob();
  if (!rawBlob || rawBlob.size === 0) {
    throw new Error('Narration audio returned no data.');
  }
  return rawBlob.type ? rawBlob : new Blob([rawBlob], { type: contentType });
}

export async function requestNarrationAudio(
  request: NarrationGenerationRequest,
  fetchImpl: typeof fetch = fetch
): Promise<Blob> {
  if (request.signal.aborted) {
    throw new DOMException('Narration request aborted.', 'AbortError');
  }
  const cacheKey = getCacheKey(request);
  const cached = await readCachedNarration(cacheKey);
  if (cached) return cached;

  const blob = await fetchNarrationAudio(request, fetchImpl);
  await writeCachedNarration(cacheKey, blob);
  return blob;
}

export function createGeneratedNarrationSource(): GeneratedNarrationSource {
  return {
    type: 'generated',
    generate: (request) => requestNarrationAudio(request),
  };
}
