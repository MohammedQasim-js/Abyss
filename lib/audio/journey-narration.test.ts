import test from 'node:test';
import assert from 'node:assert/strict';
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

const blackHoleJourney = COSMIC_JOURNEYS.find(
  (journey) => journey.id === 'into-the-abyss'
);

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

test('narration manifest maps the first three black-hole stages to local MP3 paths and current text hashes', async () => {
  assert.ok(blackHoleJourney, 'into-the-abyss journey must exist');
  assert.equal(JOURNEY_NARRATION_ASSETS.length, 3);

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

  assert.equal(getJourneyNarrationAsset('into-the-abyss', 'abyss-4'), undefined);
  assert.equal(getJourneyNarrationAsset('outer-giants', 'abyss-1'), undefined);
});

test('narration source resolution skips missing mappings and stale local audio hashes', async () => {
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
  assert.equal(
    findNextUsableNarrationSource(sources, 0, 'stale-narration-hash')?.index,
    1
  );

  const generatedOnly = getJourneyNarrationSources(
    'into-the-abyss',
    'abyss-4'
  );
  assert.equal(generatedOnly.length, 1);
  assert.equal(generatedOnly[0].type, 'generated');
  assert.equal(
    findNextUsableNarrationSource(generatedOnly, 0, currentHash)?.index,
    0
  );

  const unmappedStage = getJourneyNarrationSources('outer-giants', 'abyss-1');
  assert.equal(unmappedStage.length, 1);
  assert.equal(unmappedStage[0].type, 'generated');

  const forcedFallback: NarrationSource[] = [
    ...sources,
    { type: 'generated', generate: async () => new Blob(['audio']) },
  ];
  assert.equal(
    findNextUsableNarrationSource(forcedFallback, 1, currentHash)?.index,
    1
  );
});
