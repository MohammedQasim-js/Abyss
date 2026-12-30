import type {
  GeneratedNarrationSource,
  NarrationGenerationRequest,
} from '@/lib/audio/narration-source';
import {
  ALLOWED_NARRATION_TTS_MODELS,
  NARRATION_AUDIO_FORMAT,
  NARRATION_DELIVERY_INSTRUCTIONS,
  NARRATION_SYNTHESIS_SPEED,
  NARRATION_VOICE_CONFIG,
  isAllowedNarrationTtsModel,
  type AllowedNarrationTtsModel,
} from '@/lib/audio/narration-config';
import {
  readNarrationCache,
  writeNarrationCache,
  type NarrationCacheIdentity,
} from '@/lib/audio/narration-cache';

export const NARRATION_SPEECH_ENDPOINT = '/api/journeys/narration';

const inFlightRequests = new Map<string, Promise<Blob>>();

function buildCacheIdentity(
  request: NarrationGenerationRequest,
  model: AllowedNarrationTtsModel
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

function buildInFlightKey(request: NarrationGenerationRequest): string {
  return [
    request.journeyId,
    request.stageId,
    request.narrationHash,
    NARRATION_VOICE_CONFIG,
    NARRATION_SYNTHESIS_SPEED,
    NARRATION_AUDIO_FORMAT,
    NARRATION_DELIVERY_INSTRUCTIONS,
  ]
    .map((part) => encodeURIComponent(String(part)))
    .join('|');
}

async function readCachedNarration(
  request: NarrationGenerationRequest
): Promise<Blob | null> {
  for (const model of ALLOWED_NARRATION_TTS_MODELS) {
    const cached = await readNarrationCache(buildCacheIdentity(request, model));
    if (cached && cached.size > 0) return cached;
  }
  return null;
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

interface FetchedNarrationAudio {
  blob: Blob;
  model: AllowedNarrationTtsModel;
  contentType: string;
}

async function fetchNarrationAudio(
  request: NarrationGenerationRequest,
  fetchImpl: typeof fetch
): Promise<FetchedNarrationAudio> {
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

  const responseModel =
    response.headers.get('x-narration-model')?.trim() ?? '';
  if (!isAllowedNarrationTtsModel(responseModel)) {
    try {
      await response.body?.cancel();
    } catch {
      // Ignore cancellation errors.
    }
    throw new Error('Narration audio response did not identify an allowed speech model.');
  }

  const rawBlob = await response.blob();
  if (!rawBlob || rawBlob.size === 0) {
    throw new Error('Narration audio returned no data.');
  }
  const blob = rawBlob.type
    ? rawBlob
    : new Blob([rawBlob], { type: contentType });
  return { blob, model: responseModel, contentType };
}

export async function requestNarrationAudio(
  request: NarrationGenerationRequest,
  fetchImpl: typeof fetch = fetch
): Promise<Blob> {
  if (request.signal.aborted) {
    throw new DOMException('Narration request aborted.', 'AbortError');
  }

  const cached = await readCachedNarration(request);
  if (cached) return cached;
  if (request.signal.aborted) {
    throw new DOMException('Narration request aborted.', 'AbortError');
  }

  const inFlightKey = buildInFlightKey(request);
  const pending = inFlightRequests.get(inFlightKey);
  if (pending) return pending;

  const requestPromise = (async () => {
    const generated = await fetchNarrationAudio(request, fetchImpl);
    await writeNarrationCache(
      buildCacheIdentity(request, generated.model),
      generated.blob,
      generated.contentType
    );
    return generated.blob;
  })();
  inFlightRequests.set(inFlightKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    if (inFlightRequests.get(inFlightKey) === requestPromise) {
      inFlightRequests.delete(inFlightKey);
    }
  }
}

export function createGeneratedNarrationSource(): GeneratedNarrationSource {
  return {
    type: 'generated',
    generate: (request) => requestNarrationAudio(request),
  };
}
