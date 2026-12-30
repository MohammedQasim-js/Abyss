import { JOURNEY_NARRATION_ASSETS as GENERATED_NARRATION_ASSETS } from '@/lib/audio/journey-narration-assets.generated';

export interface JourneyNarrationAsset {
  journeyId: string;
  stageId: string;
  /** SHA-256 of the exact canonical narrative string this MP3 was generated from. */
  narrationHash: string;
  src: string;
  format: 'mp3';
  source: 'local';
  /** Duration in seconds when known; null when not yet measured. */
  durationSeconds: number | null;
  ttsModel: string;
  voiceConfig: string;
  deliveryInstructions: string;
}

/**
 * Local Journey Mode narration manifest. Entries are generated and updated by
 * scripts/generate-journey-narration.mjs; hashes must match the current
 * canonical stage narrative or the asset will not be played.
 */
export const JOURNEY_NARRATION_ASSETS: readonly JourneyNarrationAsset[] =
  GENERATED_NARRATION_ASSETS;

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
