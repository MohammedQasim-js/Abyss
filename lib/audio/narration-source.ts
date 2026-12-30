import { getJourneyNarrationAsset } from '@/lib/audio/journey-narration-manifest';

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

/** Configured sources for a stage, in playback priority order. */
export function getJourneyNarrationSources(
  journeyId: string,
  stageId: string
): NarrationSource[] {
  const asset = getJourneyNarrationAsset(journeyId, stageId);
  if (!asset) return [];
  return [
    {
      type: 'local',
      src: asset.src,
      narrationHash: asset.narrationHash,
    },
  ];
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
