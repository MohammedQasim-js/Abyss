/**
 * Shared external-media host allowlists used by both server-side NASA payload
 * validation and the Content-Security-Policy so the two can never drift apart.
 */

export const NASA_MEDIA_HOST_SUFFIXES = ['nasa.gov'] as const;

/** Hosts permitted for external <img> sources (APOD images, NASA archive, video posters). */
export const APOD_IMAGE_HOST_SUFFIXES = [
  'nasa.gov',
  'youtube.com',
  'ytimg.com',
  'vimeo.com',
  'vimeocdn.com',
] as const;

/** Hosts permitted for outbound APOD video links (rendered as anchors, never embedded). */
export const APOD_VIDEO_HOST_SUFFIXES = [
  'nasa.gov',
  'youtube.com',
  'youtu.be',
  'vimeo.com',
] as const;

export function isHostnameAllowed(
  hostname: string,
  suffixes: readonly string[]
): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!host) return false;
  return suffixes.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}

/**
 * Defense-in-depth client-side check so dynamic <img> rendering can never
 * request a host that is outside the CSP image allowlist.
 */
export function sanitizeAllowedHttpsMediaUrl(
  raw: string | null | undefined,
  suffixes: readonly string[]
): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.port) return null;
    if (!isHostnameAllowed(parsed.hostname, suffixes)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeNasaDisplayImageUrl(raw: string | null | undefined): string | null {
  return sanitizeAllowedHttpsMediaUrl(raw, APOD_IMAGE_HOST_SUFFIXES);
}

export function buildCspHostSources(suffixes: readonly string[]): string[] {
  const sources: string[] = [];
  for (const suffix of suffixes) {
    sources.push(`https://${suffix}`, `https://*.${suffix}`);
  }
  return sources;
}
