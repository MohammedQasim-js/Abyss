import {
  NARRATION_AUDIO_CONTENT_TYPE,
  NARRATION_AUDIO_FORMAT,
  NARRATION_DELIVERY_INSTRUCTIONS,
  NARRATION_SYNTHESIS_SPEED,
  NARRATION_VOICE_CONFIG,
} from '@/lib/audio/narration-config';

export interface NarrationCacheIdentity {
  journeyId: string;
  stageId: string;
  narrationHash: string;
  model: string;
  voiceConfig?: string;
  synthesisSpeed?: string | number;
  format?: string;
  deliveryInstructions?: string;
}

export interface CachedNarrationRecord {
  key: string;
  journeyId: string;
  stageId: string;
  narrationHash: string;
  model: string;
  voiceConfig: string;
  synthesisSpeed: string;
  format: string;
  deliveryInstructions: string;
  contentType: string;
  byteLength: number;
  audioHash: string;
  audio: Blob;
  createdAt: number;
}

interface NormalizedNarrationCacheIdentity {
  journeyId: string;
  stageId: string;
  narrationHash: string;
  model: string;
  voiceConfig: string;
  synthesisSpeed: string;
  format: string;
  deliveryInstructions: string;
}

export const NARRATION_CACHE_DB_NAME = 'abyss-journey-narration';
const NARRATION_CACHE_DB_VERSION = 1;
const NARRATION_CACHE_STORE = 'narration';

function normalizeIdentity(
  identity: NarrationCacheIdentity
): NormalizedNarrationCacheIdentity {
  return {
    journeyId: identity.journeyId,
    stageId: identity.stageId,
    narrationHash: identity.narrationHash,
    model: identity.model,
    voiceConfig: identity.voiceConfig ?? NARRATION_VOICE_CONFIG,
    synthesisSpeed: String(
      identity.synthesisSpeed ?? NARRATION_SYNTHESIS_SPEED
    ),
    format: identity.format ?? NARRATION_AUDIO_FORMAT,
    deliveryInstructions:
      identity.deliveryInstructions ?? NARRATION_DELIVERY_INSTRUCTIONS,
  };
}

export function buildNarrationCacheKey(
  identity: NarrationCacheIdentity
): string {
  const normalized = normalizeIdentity(identity);
  return [
    'abyss-narration-v1',
    normalized.journeyId,
    normalized.stageId,
    normalized.narrationHash,
    normalized.model,
    normalized.voiceConfig,
    normalized.synthesisSpeed,
    normalized.format,
    normalized.deliveryInstructions,
  ]
    .map((part) => encodeURIComponent(part))
    .join('|');
}

function getIndexedDbFactory(): IDBFactory | null {
  try {
    return typeof indexedDB === 'undefined' ? null : indexedDB;
  } catch {
    return null;
  }
}

function openNarrationDatabase(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = factory.open(
        NARRATION_CACHE_DB_NAME,
        NARRATION_CACHE_DB_VERSION
      );
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(NARRATION_CACHE_STORE)) {
        database.createObjectStore(NARRATION_CACHE_STORE, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB open failed.'));
    request.onblocked = () =>
      reject(new Error('IndexedDB open was blocked.'));
  });
}

async function openNarrationDatabaseSafely(): Promise<IDBDatabase | null> {
  const factory = getIndexedDbFactory();
  if (!factory) return null;
  try {
    return await openNarrationDatabase(factory);
  } catch {
    return null;
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

function transactionCompletion(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted.'));
  });
}

async function hashAudioBlob(audio: Blob): Promise<string | null> {
  try {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) return null;
    const digest = await subtle.digest('SHA-256', await audio.arrayBuffer());
    return Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, '0')
    ).join('');
  } catch {
    return null;
  }
}

async function validateCachedRecord(
  record: unknown,
  key: string,
  expected: NormalizedNarrationCacheIdentity
): Promise<Blob | null> {
  if (!record || typeof record !== 'object') return null;
  const value = record as Partial<CachedNarrationRecord>;
  if (
    value.key !== key ||
    value.journeyId !== expected.journeyId ||
    value.stageId !== expected.stageId ||
    value.narrationHash !== expected.narrationHash ||
    value.model !== expected.model ||
    value.voiceConfig !== expected.voiceConfig ||
    value.synthesisSpeed !== expected.synthesisSpeed ||
    value.format !== expected.format ||
    value.deliveryInstructions !== expected.deliveryInstructions
  ) {
    return null;
  }
  if (
    typeof value.contentType !== 'string' ||
    !value.contentType.trim().toLowerCase().startsWith('audio/')
  ) {
    return null;
  }
  const audio = value.audio;
  if (
    !audio ||
    typeof audio !== 'object' ||
    typeof audio.arrayBuffer !== 'function' ||
    typeof audio.size !== 'number'
  ) {
    return null;
  }
  if (audio.size <= 0) return null;
  if (typeof value.byteLength !== 'number' || value.byteLength !== audio.size) {
    return null;
  }
  if (
    typeof audio.type === 'string' &&
    audio.type &&
    !audio.type.toLowerCase().startsWith('audio/')
  ) {
    return null;
  }
  if (typeof value.audioHash !== 'string' || !/^[a-f0-9]{64}$/.test(value.audioHash)) {
    return null;
  }
  const actualHash = await hashAudioBlob(audio);
  if (!actualHash || actualHash !== value.audioHash) return null;

  return audio.type
    ? audio
    : new Blob([audio], { type: value.contentType.trim().toLowerCase() });
}

async function deleteCachedRecord(key: string): Promise<void> {
  const database = await openNarrationDatabaseSafely();
  if (!database) return;
  try {
    const transaction = database.transaction(
      NARRATION_CACHE_STORE,
      'readwrite'
    );
    const completed = transactionCompletion(transaction);
    transaction.objectStore(NARRATION_CACHE_STORE).delete(key);
    await completed;
  } catch {
    // Corrupted cache entries can be left behind; they are never played.
  } finally {
    database.close();
  }
}

export async function readNarrationCache(
  identity: NarrationCacheIdentity
): Promise<Blob | null> {
  const expected = normalizeIdentity(identity);
  const key = buildNarrationCacheKey(identity);
  const database = await openNarrationDatabaseSafely();
  if (!database) return null;

  let record: unknown;
  try {
    const transaction = database.transaction(
      NARRATION_CACHE_STORE,
      'readonly'
    );
    record = await requestResult(
      transaction.objectStore(NARRATION_CACHE_STORE).get(key)
    );
  } catch {
    return null;
  } finally {
    database.close();
  }

  if (record === undefined) return null;
  const audio = await validateCachedRecord(record, key, expected);
  if (audio) return audio;

  // Never play stale/corrupted cache data; remove it and let live TTS replace it.
  await deleteCachedRecord(key);
  return null;
}

export async function writeNarrationCache(
  identity: NarrationCacheIdentity,
  audio: Blob,
  contentType: string
): Promise<void> {
  if (!audio || audio.size <= 0) return;
  const expected = normalizeIdentity(identity);
  const key = buildNarrationCacheKey(identity);
  const normalizedContentType = contentType.trim().toLowerCase();
  const safeContentType = normalizedContentType.startsWith('audio/')
    ? normalizedContentType
    : audio.type.toLowerCase().startsWith('audio/')
      ? audio.type.toLowerCase()
      : NARRATION_AUDIO_CONTENT_TYPE;
  const storedAudio = audio.type
    ? audio
    : new Blob([audio], { type: safeContentType });
  const audioHash = await hashAudioBlob(storedAudio);
  // Without digest verification a cached blob could silently play corrupted audio.
  if (!audioHash) return;

  const database = await openNarrationDatabaseSafely();
  if (!database) return;
  try {
    const record: CachedNarrationRecord = {
      key,
      ...expected,
      contentType: safeContentType,
      byteLength: storedAudio.size,
      audioHash,
      audio: storedAudio,
      createdAt: Date.now(),
    };
    const transaction = database.transaction(
      NARRATION_CACHE_STORE,
      'readwrite'
    );
    const completed = transactionCompletion(transaction);
    transaction.objectStore(NARRATION_CACHE_STORE).put(record);
    await completed;
  } catch {
    // Cache quota/availability failures must not block playback.
  } finally {
    database.close();
  }
}
