import test from 'node:test';
import assert from 'node:assert/strict';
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
  writeNarrationCache,
  type NarrationCacheIdentity,
} from './narration-cache';
import {
  installFakeIndexedDB,
  type FakeIndexedDBController,
} from './test-indexeddb';

function makeIdentity(
  overrides?: Partial<NarrationCacheIdentity>
): NarrationCacheIdentity {
  return {
    journeyId: 'into-the-abyss',
    stageId: 'abyss-4',
    narrationHash: 'a'.repeat(64),
    model: NARRATION_TTS_PRIMARY_MODEL,
    voiceConfig: NARRATION_VOICE_CONFIG,
    synthesisSpeed: NARRATION_SYNTHESIS_SPEED,
    format: NARRATION_AUDIO_FORMAT,
    deliveryInstructions: NARRATION_DELIVERY_INSTRUCTIONS,
    ...overrides,
  };
}

test('narration cache key is deterministic and includes every synthesis dimension', () => {
  const identity = makeIdentity();
  const key = buildNarrationCacheKey(identity);
  assert.equal(key, buildNarrationCacheKey({ ...identity }));
  assert.match(key, /^abyss-narration-v1\|/);

  const variants: Partial<NarrationCacheIdentity>[] = [
    { journeyId: 'outer-giants' },
    { stageId: 'abyss-5' },
    { narrationHash: 'b'.repeat(64) },
    { model: NARRATION_TTS_FALLBACK_MODEL },
    { voiceConfig: 'custom-voice' },
    { synthesisSpeed: 1.25 },
    { format: 'wav' },
    { deliveryInstructions: 'Different delivery.' },
  ];
  const seen = new Set([key]);
  for (const variant of variants) {
    const variantKey = buildNarrationCacheKey(makeIdentity(variant));
    assert.notEqual(variantKey, key);
    assert.equal(seen.has(variantKey), false, `Duplicate key for ${JSON.stringify(variant)}`);
    seen.add(variantKey);
  }
});

test('IndexedDB cache round-trips valid audio and removes stale or corrupted records', async () => {
  const idb: FakeIndexedDBController = installFakeIndexedDB();
  try {
    const identity = makeIdentity();
    const audio = new Blob([new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00])], {
      type: 'audio/mpeg',
    });
    await writeNarrationCache(identity, audio, 'audio/mpeg');

    const cached = await readNarrationCache(identity);
    assert.ok(cached);
    assert.deepEqual(
      Array.from(new Uint8Array(await cached.arrayBuffer())),
      [0x49, 0x44, 0x33, 0x04, 0x00]
    );
    assert.equal(cached.type, 'audio/mpeg');

    // Stale text hashes, models, settings and formats are different keys.
    assert.equal(
      await readNarrationCache(makeIdentity({ narrationHash: 'f'.repeat(64) })),
      null
    );
    assert.equal(
      await readNarrationCache(
        makeIdentity({ model: NARRATION_TTS_FALLBACK_MODEL })
      ),
      null
    );
    assert.equal(
      await readNarrationCache(makeIdentity({ format: 'wav' })),
      null
    );

    // Tampered audio bytes invalidate the record and remove it.
    const key = buildNarrationCacheKey(identity);
    const stored = idb.read('narration', key) as Record<string, unknown>;
    assert.ok(stored, 'cached record should exist');
    idb.seed('narration', {
      ...stored,
      audioHash: '0'.repeat(64),
    });
    assert.equal(await readNarrationCache(identity), null);
    assert.equal(idb.read('narration', key), undefined);

    // Corrupted non-audio content is rejected too.
    idb.seed('narration', {
      ...stored,
      contentType: 'text/html',
      audio: new Blob(['<html/>'], { type: 'audio/mpeg' }),
    });
    assert.equal(await readNarrationCache(identity), null);

    await writeNarrationCache(identity, audio, 'audio/mpeg');
    assert.ok(await readNarrationCache(identity));
  } finally {
    idb.restore();
  }
});

test('narration cache degrades safely when IndexedDB is unavailable', async () => {
  const idb = installFakeIndexedDB();
  idb.restore();
  const identity = makeIdentity();
  const audio = new Blob([new Uint8Array([0x49, 0x44, 0x33])], {
    type: 'audio/mpeg',
  });
  await writeNarrationCache(identity, audio, 'audio/mpeg');
  assert.equal(await readNarrationCache(identity), null);
});
