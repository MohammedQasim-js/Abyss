import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import type { JourneyChapter } from '@/lib/types';
import { hashNarrationText } from './narration-hash';
import {
  JOURNEY_NARRATION_ASSETS,
  getJourneyNarrationAsset,
} from './journey-narration-manifest';
import {
  findNextUsableNarrationSource,
  getJourneyNarrationSources,
  type NarrationSource,
} from './narration-source';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const blackHoleJourney = COSMIC_JOURNEYS.find(
  (journey) => journey.id === 'into-the-abyss'
);

function isMp3File(filePath: string): boolean {
  const bytes = fs.readFileSync(filePath);
  if (bytes.length < 3) return false;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    return true;
  }
  return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

test('hashNarrationText returns the SHA-256 hex digest of the exact text', async () => {
  assert.equal(
    await hashNarrationText('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  assert.notEqual(
    await hashNarrationText('The Approach'),
    await hashNarrationText('The Approach ')
  );
});

test('narration manifest maps configured black-hole stages to verified local MP3s and current text hashes', async () => {
  assert.ok(blackHoleJourney, 'into-the-abyss journey must exist');
  assert.ok(JOURNEY_NARRATION_ASSETS.length >= 3);

  const expected = [
    ['abyss-1', '/audio/journeys/into-the-abyss/abyss-1.mp3'],
    ['abyss-2', '/audio/journeys/into-the-abyss/abyss-2.mp3'],
    ['abyss-3', '/audio/journeys/into-the-abyss/abyss-3.mp3'],
  ] as const;

  for (const [stageId, src] of expected) {
    const chapter: JourneyChapter | undefined = blackHoleJourney.chapters.find(
      (item) => item.id === stageId
    );
    assert.ok(chapter, `Missing canonical stage ${stageId}`);

    const asset = getJourneyNarrationAsset('into-the-abyss', stageId);
    assert.ok(asset, `Missing manifest entry for ${stageId}`);
    assert.equal(asset.src, src);
    assert.equal(asset.narrationHash, await hashNarrationText(chapter.narrative));
  }

  for (const asset of JOURNEY_NARRATION_ASSETS) {
    const journey = COSMIC_JOURNEYS.find((item) => item.id === asset.journeyId);
    const chapter = journey?.chapters.find((item) => item.id === asset.stageId);
    assert.ok(chapter, `Unknown journey stage ${asset.journeyId}/${asset.stageId}`);
    assert.equal(
      asset.narrationHash,
      await hashNarrationText(chapter.narrative),
      `Stale narration hash for ${asset.journeyId}/${asset.stageId}`
    );
    assert.equal(asset.src, `/audio/journeys/${asset.journeyId}/${asset.stageId}.mp3`);
    assert.equal(asset.format, 'mp3');
    assert.equal(asset.source, 'local');
    assert.ok(asset.ttsModel.trim().length > 0);
    assert.ok(asset.voiceConfig.trim().length > 0);
    assert.ok(asset.deliveryInstructions.trim().length > 0);
    if (asset.durationSeconds !== null) {
      assert.ok(asset.durationSeconds > 0);
    }

    const filePath = path.join(ROOT, 'public', asset.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `Missing local MP3 for ${asset.src}`);
    assert.ok(fs.statSync(filePath).size > 0, `Empty local MP3 for ${asset.src}`);
    assert.ok(isMp3File(filePath), `Not an MP3 file for ${asset.src}`);
  }

  assert.equal(getJourneyNarrationAsset('outer-giants', 'abyss-1'), undefined);
});

test('narration source resolution prefers local, rejects stale local hashes, and falls back to generated', async () => {
  const chapter = blackHoleJourney?.chapters.find((item) => item.id === 'abyss-1');
  assert.ok(chapter);
  const currentHash = await hashNarrationText(chapter.narrative);

  const sources = getJourneyNarrationSources('into-the-abyss', 'abyss-1');
  assert.equal(sources.length, 2);
  assert.equal(sources[0].type, 'local');
  assert.equal(sources[1].type, 'generated');
  assert.deepEqual(
    findNextUsableNarrationSource(sources, 0, currentHash),
    { index: 0, source: sources[0] }
  );

  // A stale manifest hash or changed canonical text must never play local audio.
  const fallback = findNextUsableNarrationSource(
    sources,
    0,
    'stale-narration-hash'
  );
  assert.equal(fallback?.index, 1);
  assert.equal(fallback?.source.type, 'generated');

  const unmappedStage = blackHoleJourney?.chapters.find(
    (item) => !getJourneyNarrationAsset('into-the-abyss', item.id)
  );
  assert.ok(unmappedStage, 'Expected at least one live-only stage');
  const generatedOnly = getJourneyNarrationSources(
    'into-the-abyss',
    unmappedStage.id
  );
  assert.equal(generatedOnly.length, 1);
  assert.equal(generatedOnly[0].type, 'generated');
  assert.equal(
    findNextUsableNarrationSource(
      generatedOnly,
      0,
      await hashNarrationText(unmappedStage.narrative)
    )?.index,
    0
  );

  const unmappedJourneyStage = getJourneyNarrationSources(
    'outer-giants',
    'abyss-1'
  );
  assert.equal(unmappedJourneyStage.length, 1);
  assert.equal(unmappedJourneyStage[0].type, 'generated');

  const forcedFallback: NarrationSource[] = [
    ...sources,
    { type: 'generated', generate: async () => new Blob(['audio']) },
  ];
  assert.equal(
    findNextUsableNarrationSource(forcedFallback, 1, currentHash)?.index,
    1
  );
});
