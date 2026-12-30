import { getJourneyNarrationAsset } from '@/lib/audio/journey-narration-manifest';
import { createGeneratedNarrationSource } from '@/lib/audio/narration-client';

export interface NarrationGenerationRequest {
  journeyId: string;
  stageId: string;
  narration: string;
  narrationHash: string;
  signal: AbortSignal;
}

export interface LocalNarrationSource {
  type: 'local';
  src: string;
  narrationHash: string;
}

export interface GeneratedNarrationSource {
  type: 'generated';
  generate: (request: NarrationGenerationRequest) => Promise<Blob>;
}

export type NarrationSource = LocalNarrationSource | GeneratedNarrationSource;

/**
 * Configured sources for a stage, in playback priority order: hash-verified
 * static audio first, then cached/live TTS generated on explicit Play.
 */
export function getJourneyNarrationSources(
  journeyId: string,
  stageId: string
): NarrationSource[] {
  const asset = getJourneyNarrationAsset(journeyId, stageId);
  const sources: NarrationSource[] = [];
  if (asset) {
    sources.push({
      type: 'local',
      src: asset.src,
      narrationHash: asset.narrationHash,
    });
  }
  sources.push(createGeneratedNarrationSource());
  return sources;
}

/**
 * Finds the next source that is either generated on demand or a local asset
 * whose hash still matches the scene text currently on screen.
 */
export function findNextUsableNarrationSource(
  sources: readonly NarrationSource[],
  startIndex: number,
  narrationHash: string
): { index: number; source: NarrationSource } | null {
  for (let index = Math.max(0, startIndex); index < sources.length; index += 1) {
    const source = sources[index];
    if (source.type === 'generated' || source.narrationHash === narrationHash) {
      return { index, source };
    }
  }
  return null;
}
