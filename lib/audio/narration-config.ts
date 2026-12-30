export const NARRATION_TTS_PRIMARY_MODEL = 'fish-audio/s3-pro:free';
export const NARRATION_TTS_FALLBACK_MODEL = 'fish-audio/s2.1-pro-free:free';
export const ALLOWED_NARRATION_TTS_MODELS = [
  NARRATION_TTS_PRIMARY_MODEL,
  NARRATION_TTS_FALLBACK_MODEL,
] as const;
export type AllowedNarrationTtsModel =
  (typeof ALLOWED_NARRATION_TTS_MODELS)[number];

export const NARRATION_PROVIDER_SLUG = 'fish-audio';
export const NARRATION_AUDIO_FORMAT = 'mp3';
export const NARRATION_AUDIO_CONTENT_TYPE = 'audio/mpeg';
export const NARRATION_VOICE_CONFIG = 'provider-default';
// Playback speed is applied by the audio element and does not affect synthesis.
export const NARRATION_SYNTHESIS_SPEED = 1;
export const NARRATION_DELIVERY_INSTRUCTIONS =
  'Read the supplied text exactly as written. Use a calm, clear, engaging documentary-style astronomy narrator. Maintain measured pacing, natural pauses and clear pronunciation of scientific terms. Do not add, omit, paraphrase or alter any words.';

export function isAllowedNarrationTtsModel(
  value: string
): value is AllowedNarrationTtsModel {
  return (ALLOWED_NARRATION_TTS_MODELS as readonly string[]).includes(value);
}
