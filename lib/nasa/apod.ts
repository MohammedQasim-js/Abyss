import {
  getFreshCacheEntry,
  getStaleCacheEntry,
  sanitizeSafeHttpUrl,
  sanitizeTextField,
  setCacheEntry,
  type NasaDataSourceMode,
} from '@/lib/nasa/cache';
import {
  APOD_IMAGE_HOST_SUFFIXES,
  APOD_VIDEO_HOST_SUFFIXES,
} from '@/lib/security/media-hosts';

export const NASA_APOD_ENDPOINT = 'https://api.nasa.gov/planetary/apod';
export const NASA_APOD_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
export const NASA_APOD_TIMEOUT_MS = 4500;

export interface NasaApodRawPayload {
  date?: unknown;
  title?: unknown;
  explanation?: unknown;
  media_type?: unknown;
  url?: unknown;
  hdurl?: unknown;
  copyright?: unknown;
  thumbnail_url?: unknown;
}

export interface NasaApodRecord {
  date: string;
  title: string;
  explanation: string;
  mediaType: 'image' | 'video';
  imageUrl: string | null;
  hdImageUrl: string | null;
  externalMediaUrl: string | null;
  localAssetKey?: string | null;
  copyright: string | null;
  isArtistConcept: boolean;
  visualClassification: string;
  archivePageUrl: string;
}

export interface NasaApodResponseEnvelope {
  sourceName: string;
  sourceUrl: string;
  sourceMode: NasaDataSourceMode;
  sourceLabel: string;
  dataKind: 'observed' | 'hybrid';
  retrievedAt: string;
  record: NasaApodRecord;
  notice: string;
}

export const CURATED_APOD_FALLBACK: NasaApodRecord = {
  date: '2022-09-12',
  title: 'Orion Nebula Ionization Front (M42 Reference Observation)',
  explanation:
    'Infrared and optical observations of Messier 42 expose proplyds, sculpted dense molecular ridges (the Orion Bar), and massive young Trapezium stars carving cavities across Earth’s closest massive star-forming nursery ~1,344 light-years away.',
  mediaType: 'image',
  imageUrl: null,
  hdImageUrl: null,
  externalMediaUrl: null,
  localAssetKey: 'orion-nebula',
  copyright: 'NASA, ESA, CSA, and PDRs4All ERS Team',
  isArtistConcept: false,
  visualClassification: 'Curated Observatory Reference (False-Color Mapped IR / Optical)',
  archivePageUrl: 'https://apod.nasa.gov/apod/astropix.html',
};

const ARTIST_CONCEPT_PATTERN =
  /\b(artist'?s?\s+(?:concept|illustration|impression|rendering)|illustration|simulated|simulation)\b/i;

export function buildApodArchivePageUrl(dateIso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!match) return 'https://apod.nasa.gov/apod/astropix.html';
  const yy = match[1].slice(2);
  return `https://apod.nasa.gov/apod/ap${yy}${match[2]}${match[3]}.html`;
}

export function validateApodPayload(raw: unknown): NasaApodRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as NasaApodRawPayload;

  const date = sanitizeTextField(item.date, '', 20);
  const title = sanitizeTextField(item.title, '', 200);
  const explanation = sanitizeTextField(item.explanation, '', 2200);
  const mediaTypeRaw = sanitizeTextField(item.media_type, 'image', 20).toLowerCase();
  const mediaType: 'image' | 'video' = mediaTypeRaw === 'video' ? 'video' : 'image';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !title || !explanation) {
    return null;
  }

  // Only allow external media from NASA and recognized video/thumbnail hosts.
  // Any other host is rejected so upstream APOD content cannot point the
  // browser at arbitrary origins outside the application's CSP.
  const safeImageUrl = sanitizeSafeHttpUrl(item.url, APOD_IMAGE_HOST_SUFFIXES);
  const safeHdUrl = sanitizeSafeHttpUrl(item.hdurl, APOD_IMAGE_HOST_SUFFIXES);
  const safeThumbUrl = sanitizeSafeHttpUrl(item.thumbnail_url, APOD_IMAGE_HOST_SUFFIXES);
  const safeVideoUrl = sanitizeSafeHttpUrl(item.url, APOD_VIDEO_HOST_SUFFIXES);

  const imageUrl = mediaType === 'image' ? safeImageUrl : safeThumbUrl;
  const externalMediaUrl = mediaType === 'video' ? safeVideoUrl : null;
  if (!imageUrl && !externalMediaUrl) {
    return null;
  }

  const copyright = sanitizeTextField(item.copyright, '', 160) || null;
  const isArtistConcept = ARTIST_CONCEPT_PATTERN.test(`${title} ${explanation}`);

  return {
    date,
    title,
    explanation,
    mediaType,
    imageUrl,
    hdImageUrl: mediaType === 'image' ? safeHdUrl : null,
    externalMediaUrl,
    copyright,
    isArtistConcept,
    visualClassification: isArtistConcept
      ? 'Artist Concept / Illustrated Feature (Verified APOD Archive)'
      : mediaType === 'video'
        ? 'Observatory Media / Video Feature (NASA APOD)'
        : 'Real Observatory / Astrophotography Capture (NASA APOD)',
    archivePageUrl: buildApodArchivePageUrl(date),
  };
}

export async function fetchNasaApod(
  options: {
    apiKey?: string;
    cacheKeySuffix?: string;
    fetcher?: typeof fetch;
    nowMs?: number;
  } = {}
): Promise<NasaApodResponseEnvelope> {
  const nowMs = options.nowMs ?? Date.now();
  const cacheKey = `nasa-apod:${options.cacheKeySuffix ?? 'today'}`;
  const fresh = getFreshCacheEntry<NasaApodRecord>(cacheKey, nowMs);
  if (fresh) {
    return {
      sourceName: 'NASA Astronomy Picture of the Day (APOD)',
      sourceUrl: 'https://apod.nasa.gov/apod/astropix.html',
      sourceMode: 'cached',
      sourceLabel: 'NASA APOD (Server-Cached Live Record)',
      dataKind: fresh.value.isArtistConcept ? 'hybrid' : 'observed',
      retrievedAt: fresh.retrievedAt,
      record: fresh.value,
      notice:
        'Served from ABYSS server cache to respect NASA API rate limits while preserving live APOD attribution.',
    };
  }

  const apiKey = (options.apiKey ?? process.env.NASA_API_KEY ?? 'DEMO_KEY').trim() || 'DEMO_KEY';
  const fetcher = options.fetcher ?? fetch;
  const endpoint = `${NASA_APOD_ENDPOINT}?api_key=${encodeURIComponent(apiKey)}&thumbs=true`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), NASA_APOD_TIMEOUT_MS);
    const res = await fetcher(endpoint, {
      signal: controller.signal,
      next: { revalidate: 21600 },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`NASA APOD HTTP ${res.status}`);
    }

    const raw = (await res.json()) as unknown;
    const validated = validateApodPayload(raw);
    if (!validated) {
      throw new Error('NASA APOD response missing required verified fields');
    }

    const retrievedAt = new Date(nowMs).toISOString();
    setCacheEntry(cacheKey, validated, NASA_APOD_CACHE_TTL_MS, retrievedAt, nowMs);

    return {
      sourceName: 'NASA Astronomy Picture of the Day (APOD)',
      sourceUrl: validated.archivePageUrl,
      sourceMode: 'live',
      sourceLabel: 'NASA APOD (Live Official Feed)',
      dataKind: validated.isArtistConcept ? 'hybrid' : 'observed',
      retrievedAt,
      record: validated,
      notice: validated.isArtistConcept
        ? 'NASA APOD daily feature; this entry depicts an artist concept or model rendering rather than a direct telescope photograph.'
        : 'Real astronomical photography / observatory release indexed from NASA APOD.',
    };
  } catch {
    const stale = getStaleCacheEntry<NasaApodRecord>(cacheKey);
    if (stale) {
      return {
        sourceName: 'NASA Astronomy Picture of the Day (APOD)',
        sourceUrl: stale.value.archivePageUrl,
        sourceMode: 'cached',
        sourceLabel: 'NASA APOD (Cached Previous Live Snapshot)',
        dataKind: stale.value.isArtistConcept ? 'hybrid' : 'observed',
        retrievedAt: stale.retrievedAt,
        record: stale.value,
        notice:
          'Live NASA APOD is currently slow or rate-limited; showing the last validated live record cached on the server.',
      };
    }

    return {
      sourceName: 'NASA APOD / NASA, ESA, CSA, STScI Archive',
      sourceUrl: 'https://apod.nasa.gov/apod/astropix.html',
      sourceMode: 'curated-fallback',
      sourceLabel: 'NASA Reference Snapshot (Curated Fallback — Live APOD Unavailable)',
      dataKind: 'observed',
      retrievedAt: new Date(nowMs).toISOString(),
      record: CURATED_APOD_FALLBACK,
      notice:
        'Live NASA APOD service is temporarily unavailable or rate-limited on DEMO_KEY; displaying a verified curated JWST NASA reference record.',
    };
  }
}
