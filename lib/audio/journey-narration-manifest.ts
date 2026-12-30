export interface JourneyNarrationAsset {
  journeyId: string;
  stageId: string;
  src: string;
  /** SHA-256 of the exact narrative string this MP3 was generated from. */
  narrationHash: string;
}

/**
 * Static Journey Mode narration assets. Hashes must be recomputed whenever
 * the canonical stage narrative changes. Files live under public/audio/.
 */
export const JOURNEY_NARRATION_ASSETS: readonly JourneyNarrationAsset[] = [
  {
    journeyId: 'into-the-abyss',
    stageId: 'abyss-1',
    src: '/audio/journeys/into-the-abyss/abyss-1.mp3',
    narrationHash:
      'd47711f186f957460943c8436e9f52b8095a465790e985b8ac6ab419f753a90a',
  },
  {
    journeyId: 'into-the-abyss',
    stageId: 'abyss-2',
    src: '/audio/journeys/into-the-abyss/abyss-2.mp3',
    narrationHash:
      'b2ddbbb4a92492c0540413c209b2f4c4c24751f39e16b7a09cb8637b4fa6d437',
  },
  {
    journeyId: 'into-the-abyss',
    stageId: 'abyss-3',
    src: '/audio/journeys/into-the-abyss/abyss-3.mp3',
    narrationHash:
      '7313a92e7ab6add0cd67b15daa8f23dd483155c0a895058ba76fa1aecf93c7e5',
  },
];

const assetsByStageKey = new Map(
  JOURNEY_NARRATION_ASSETS.map((asset) => [
    `${asset.journeyId}:${asset.stageId}`,
    asset,
  ])
);

export function getJourneyNarrationAsset(
  journeyId: string,
  stageId: string
): JourneyNarrationAsset | undefined {
  return assetsByStageKey.get(`${journeyId}:${stageId}`);
}
