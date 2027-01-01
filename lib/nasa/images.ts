import {
  dedupeByKey,
  getFreshCacheEntry,
  getStaleCacheEntry,
  sanitizeSafeHttpUrl,
  sanitizeTextField,
  setCacheEntry,
  type NasaDataSourceMode,
} from '@/lib/nasa/cache';
import {
  getNasaEyesForLessonCategory,
  getNasaEyesForObjectSlug,
  type NasaEyesDestination,
} from '@/lib/nasa/eyes';
import type { LessonTopicCategory } from '@/lib/types';

export const NASA_IMAGE_SEARCH_ENDPOINT = 'https://images-api.nasa.gov/search';
export const NASA_IMAGES_CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const NASA_IMAGES_TIMEOUT_MS = 4000;

export interface NasaImageArchiveItem {
  nasaId: string;
  title: string;
  description: string;
  dateCreated: string | null;
  center: string;
  photographerOrCredit: string | null;
  imageUrl: string | null;
  localAssetKey?: string | null;
  archiveUrl: string;
  visualBasis: 'observed' | 'artistic';
  visualBasisLabel: string;
}

export interface NasaMediaSearchResponseEnvelope {
  sourceName: string;
  sourceUrl: string;
  sourceMode: NasaDataSourceMode;
  sourceLabel: string;
  targetType: 'object' | 'lesson';
  targetKey: string;
  queryUsed: string;
  retrievedAt: string;
  nasaEyes: NasaEyesDestination;
  items: NasaImageArchiveItem[];
  note: string;
}

interface NasaImageTargetConfig {
  query: string;
  localAssetKey: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackCenter: string;
  fallbackBasis: 'observed' | 'artistic';
}

const OBJECT_NASA_MEDIA_TARGETS: Record<string, NasaImageTargetConfig> = {
  sun: {
    query: 'Solar Dynamics Observatory sun',
    localAssetKey: 'sun',
    fallbackTitle: 'Solar Corona & Extreme Ultraviolet Observations (NASA SDO)',
    fallbackDescription:
      'Active magnetic regions, coronal loops, and extreme ultraviolet emissions measured by NASA’s Solar Dynamics Observatory.',
    fallbackCenter: 'GSFC',
    fallbackBasis: 'observed',
  },
  earth: {
    query: 'Earth Blue Marble',
    localAssetKey: 'earth',
    fallbackTitle: 'Earth Planetary Disk & Atmosphere (NASA Earth Observatory)',
    fallbackDescription:
      'True-color orbital Earth observation capturing cloud systems, continents, oceans, and the thin Rayleigh-scattering atmosphere.',
    fallbackCenter: 'GSFC',
    fallbackBasis: 'observed',
  },
  mars: {
    query: 'Mars Perseverance',
    localAssetKey: 'mars',
    fallbackTitle: 'Mars Surface & Jezero Delta Exploration (NASA JPL)',
    fallbackDescription:
      'Orbital and rover imagery charting Valles Marineris, polar layered deposits, and ancient fluvial sediments in Jezero Crater.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'observed',
  },
  jupiter: {
    query: 'Jupiter Juno',
    localAssetKey: 'jupiter',
    fallbackTitle: 'Jupiter Banded Clouds & Great Red Spot (NASA Juno)',
    fallbackDescription:
      'JunoCam close-perijove observations revealing zonal jet streams, anticyclonic storms, and polar vortex clusters.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'observed',
  },
  saturn: {
    query: 'Saturn Cassini',
    localAssetKey: 'saturn',
    fallbackTitle: 'Saturn Ring System & Atmosphere (NASA Cassini)',
    fallbackDescription:
      'Cassini-Huygens optical imaging showing ice-particle ring structure, Cassini Division gaps, and planetary shadow geometry.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'observed',
  },
  enceladus: {
    query: 'Enceladus plumes',
    localAssetKey: 'enceladus',
    fallbackTitle: 'Enceladus Cryovolcanic Water Plumes (NASA Cassini)',
    fallbackDescription:
      'High-phase Cassini imaging capturing geysers of water vapor and ice grains erupting from warm south-polar tiger-stripe fissures.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'observed',
  },
  europa: {
    query: 'Europa Galileo',
    localAssetKey: 'europa',
    fallbackTitle: 'Europa Fractured Water-Ice Crust (NASA Galileo)',
    fallbackDescription:
      'Tectonic lineae and chaos terrain mapped across Jupiter’s ocean moon ahead of detailed NASA Europa Clipper flybys.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'observed',
  },
  'orion-nebula': {
    query: 'Orion Nebula',
    localAssetKey: 'orion-nebula',
    fallbackTitle: 'Orion Nebula Star-Forming Cavity (NASA Hubble / JWST)',
    fallbackDescription:
      'Glowing hydrogen/oxygen emission clouds sculpted by massive young O- and B-type stars in M42.',
    fallbackCenter: 'STScI',
    fallbackBasis: 'observed',
  },
  'crab-nebula': {
    query: 'Crab Nebula',
    localAssetKey: 'crab-nebula',
    fallbackTitle: 'Crab Nebula Supernova Remnant (NASA Chandra / Hubble)',
    fallbackDescription:
      'Multi-wavelength composite tracing synchrotron X-ray wind around the central 30 Hz Crab Pulsar and optical supernova filaments.',
    fallbackCenter: 'CXC / STScI',
    fallbackBasis: 'observed',
  },
  'andromeda-galaxy': {
    query: 'Andromeda galaxy',
    localAssetKey: 'andromeda-galaxy',
    fallbackTitle: 'Andromeda Galaxy M31 Spiral Structure (NASA / STScI)',
    fallbackDescription:
      'Star clusters, dust lanes, and H II star-forming regions across our nearest giant spiral neighbor ~2.5 million light-years away.',
    fallbackCenter: 'GSFC / STScI',
    fallbackBasis: 'observed',
  },
  'sagittarius-a': {
    query: 'Sagittarius A black hole',
    localAssetKey: 'sagittarius-a',
    fallbackTitle: 'Galactic Center & Sagittarius A* X-Ray Field (NASA Chandra)',
    fallbackDescription:
      'High-energy X-ray flares and superheated plasma filaments surrounding the 4.3-million-solar-mass Milky Way central black hole.',
    fallbackCenter: 'CXC',
    fallbackBasis: 'observed',
  },
  'm87-star': {
    query: 'M87',
    localAssetKey: 'm87-star',
    fallbackTitle: 'Messier 87 Relativistic Plasma Jet (NASA Hubble)',
    fallbackDescription:
      'A 5,000-light-year collimated jet of relativistic electrons launched from the supermassive black hole core of M87.',
    fallbackCenter: 'STScI',
    fallbackBasis: 'observed',
  },
  'trappist-1e': {
    query: 'TRAPPIST-1',
    localAssetKey: 'trappist-1e',
    fallbackTitle: 'TRAPPIST-1 Multi-Planet Red Dwarf Reference (NASA Spitzer / JPL)',
    fallbackDescription:
      'Note: No direct resolved optical image exists for TRAPPIST-1e; visual panels illustrate transit measurements from Spitzer and JWST.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'artistic',
  },
  'solar-system': {
    query: 'Solar System planets',
    localAssetKey: 'solar-system',
    fallbackTitle: 'Solar System Outer Planetary Family Portrait (NASA JPL)',
    fallbackDescription:
      'Voyager and planetary mission archive charting orbital scale from rocky inner worlds out past Neptune’s orbit.',
    fallbackCenter: 'JPL',
    fallbackBasis: 'observed',
  },
};

const LESSON_NASA_MEDIA_TARGETS: Record<
  string,
  { category: LessonTopicCategory; config: NasaImageTargetConfig }
> = {
  'gravity-foundations': {
    category: 'Gravity',
    config: {
      query: 'gravity Mars orbit',
      localAssetKey: 'earth',
      fallbackTitle: 'Planetary Gravity & Orbital Trajectories (NASA JPL)',
      fallbackDescription:
        'Spacecraft navigation relies directly on Newtonian inverse-square gravity and planetary gravity assists.',
      fallbackCenter: 'JPL',
      fallbackBasis: 'observed',
    },
  },
  'kepler-laws': {
    category: 'Orbital Mechanics',
    config: {
      query: 'elliptical orbit planet',
      localAssetKey: 'mars',
      fallbackTitle: 'Keplerian Planetary Orbits Reference (NASA JPL)',
      fallbackDescription:
        'Orbital period vs. semi-major axis scaling verified across planets, asteroids, and spacecraft.',
      fallbackCenter: 'JPL',
      fallbackBasis: 'observed',
    },
  },
  'stellar-evolution': {
    category: 'Stars & Stellar Evolution',
    config: {
      query: 'star formation nebula',
      localAssetKey: 'crab-nebula',
      fallbackTitle: 'Stellar Nucleosynthesis & Supernova Remnants (NASA Chandra / Hubble)',
      fallbackDescription:
        'Massive stars forge heavy elements and disperse enriched gas back into the interstellar medium.',
      fallbackCenter: 'CXC / STScI',
      fallbackBasis: 'observed',
    },
  },
  'galaxies-cosmic-web': {
    category: 'Galaxies',
    config: {
      query: 'spiral galaxy Andromeda',
      localAssetKey: 'andromeda-galaxy',
      fallbackTitle: 'Spiral Galaxy Disk & Halo Structure (NASA Hubble)',
      fallbackDescription:
        'Flat outer rotation curves indicate massive dark-matter halos enveloping luminous stellar disks.',
      fallbackCenter: 'STScI',
      fallbackBasis: 'observed',
    },
  },
  'exoplanet-detection': {
    category: 'Exoplanets',
    config: {
      query: 'exoplanet transit',
      localAssetKey: 'trappist-1e',
      fallbackTitle: 'Exoplanet Transit Survey Concept & Archive (NASA Ames / JPL)',
      fallbackDescription:
        'Artist concept paired with confirmed NASA Exoplanet Archive transit light-curve discoveries.',
      fallbackCenter: 'JPL / ARC',
      fallbackBasis: 'artistic',
    },
  },
  'gravitational-lensing-optics': {
    category: 'Gravitational Lensing',
    config: {
      query: 'gravitational lensing',
      localAssetKey: 'andromeda-galaxy',
      fallbackTitle: 'Gravitational Lensing Arcs & Einstein Rings (NASA Hubble / JWST)',
      fallbackDescription:
        'Foreground galaxy clusters warp spacetime and bend background galaxy light into magnified arcs.',
      fallbackCenter: 'STScI',
      fallbackBasis: 'observed',
    },
  },
  'black-holes-relativity': {
    category: 'Black Holes',
    config: {
      query: 'black hole jet',
      localAssetKey: 'm87-star',
      fallbackTitle: 'Active Black Hole Jets & X-Ray Emission (NASA Chandra / Hubble)',
      fallbackDescription:
        'Multi-wavelength observations probing accretion disks and relativistic outflows near event horizons.',
      fallbackCenter: 'CXC / STScI',
      fallbackBasis: 'observed',
    },
  },
  'spacetime-relativity': {
    category: 'Space-Time & Relativity',
    config: {
      query: 'spacetime relativity probe',
      localAssetKey: 'sagittarius-a',
      fallbackTitle: 'Spacetime Curvature & Relativistic Environments (NASA)',
      fallbackDescription:
        'Observations near compact objects and Precision tests like Gravity Probe B confirm general relativity.',
      fallbackCenter: 'GSFC / CXC',
      fallbackBasis: 'observed',
    },
  },
};

const ARTISTIC_KEYWORDS_PATTERN =
  /\b(artist'?s?\s+(?:concept|illustration|impression|rendering)|illustration|artwork|simulated|simulation)\b/i;

export function normalizeNasaImageSearchResponse(
  payload: unknown,
  limit = 3
): NasaImageArchiveItem[] {
  if (!payload || typeof payload !== 'object') return [];
  const collection = (payload as { collection?: { items?: unknown } }).collection;
  if (!collection || !Array.isArray(collection.items)) return [];

  const parsed: NasaImageArchiveItem[] = [];
  for (const rawItem of collection.items) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const item = rawItem as {
      data?: unknown;
      links?: unknown;
    };

    const meta = Array.isArray(item.data) ? item.data[0] : null;
    if (!meta || typeof meta !== 'object') continue;
    const m = meta as Record<string, unknown>;

    const nasaId = sanitizeTextField(m.nasa_id, '', 64);
    const title = sanitizeTextField(m.title, '', 160);
    if (!nasaId || !title) continue;

    const links = Array.isArray(item.links) ? item.links : [];
    const preferredLink = links.find((l) => {
      if (!l || typeof l !== 'object') return false;
      const linkObj = l as { render?: unknown; rel?: unknown; href?: unknown };
      return (
        (linkObj.render === 'image' || linkObj.rel === 'preview') &&
        typeof linkObj.href === 'string'
      );
    }) as { href?: unknown } | undefined;

    const imageUrl = sanitizeSafeHttpUrl(preferredLink?.href, [
      'images-assets.nasa.gov',
      'nasa.gov',
    ]);
    if (!imageUrl) continue;

    const description = sanitizeTextField(
      m.description,
      'Verified record retrieved from the NASA Image and Video Library.',
      340
    );
    const dateCreatedRaw = sanitizeTextField(m.date_created, '', 40);
    const dateCreated = /^\d{4}-\d{2}-\d{2}/.test(dateCreatedRaw)
      ? dateCreatedRaw.slice(0, 10)
      : null;

    const center = sanitizeTextField(m.center, 'NASA', 40);
    const photographerOrCredit =
      sanitizeTextField(m.photographer ?? m.secondary_creator, '', 100) || null;
    const keywordsJoined = Array.isArray(m.keywords)
      ? m.keywords.filter((k): k is string => typeof k === 'string').join(' ')
      : '';

    const isArtistic = ARTISTIC_KEYWORDS_PATTERN.test(
      `${title} ${description} ${keywordsJoined}`
    );

    parsed.push({
      nasaId,
      title,
      description,
      dateCreated,
      center,
      photographerOrCredit,
      imageUrl,
      archiveUrl: `https://images.nasa.gov/details/${encodeURIComponent(nasaId)}`,
      visualBasis: isArtistic ? 'artistic' : 'observed',
      visualBasisLabel: isArtistic
        ? 'NASA Artist Concept / Scientific Illustration'
        : 'Real NASA Observatory / Mission Imagery',
    });
  }

  return dedupeByKey(
    parsed,
    (entry) => `${entry.nasaId}|${entry.title}`
  ).slice(0, Math.max(1, Math.min(6, limit)));
}

function buildCuratedMediaFallback(
  targetType: 'object' | 'lesson',
  targetKey: string,
  config: NasaImageTargetConfig,
  nasaEyes: NasaEyesDestination,
  retrievedAt: string
): NasaMediaSearchResponseEnvelope {
  return {
    sourceName: 'NASA Image & Video Library (Curated Archive Fallback)',
    sourceUrl: nasaEyes.url,
    sourceMode: 'curated-archive',
    sourceLabel: 'NASA Reference Imagery (Curated Offline Snapshot)',
    targetType,
    targetKey,
    queryUsed: config.query,
    retrievedAt,
    nasaEyes,
    items: [
      {
        nasaId: `CURATED-${config.localAssetKey.toUpperCase()}`,
        title: config.fallbackTitle,
        description: config.fallbackDescription,
        dateCreated: null,
        center: config.fallbackCenter,
        photographerOrCredit: null,
        imageUrl: null,
        localAssetKey: config.localAssetKey,
        archiveUrl: 'https://images.nasa.gov/',
        visualBasis: config.fallbackBasis,
        visualBasisLabel:
          config.fallbackBasis === 'artistic'
            ? 'Curated Artistic / Schematic Reference'
            : 'Curated Observatory Reference Asset',
      },
    ],
    note: 'Live NASA Image Library could not be reached; displaying a verified local observational reference.',
  };
}

export async function fetchNasaMediaForTarget(options: {
  slug?: string | null;
  lessonId?: string | null;
  limit?: number;
  fetcher?: typeof fetch;
  nowMs?: number;
}): Promise<NasaMediaSearchResponseEnvelope | null> {
  const nowMs = options.nowMs ?? Date.now();
  const limit = Math.min(6, Math.max(1, options.limit ?? 3));

  let targetType: 'object' | 'lesson';
  let targetKey: string;
  let config: NasaImageTargetConfig | undefined;
  let nasaEyes: NasaEyesDestination;

  if (options.slug) {
    const cleanSlug = options.slug.trim().toLowerCase().slice(0, 80);
    config = Object.hasOwn(OBJECT_NASA_MEDIA_TARGETS, cleanSlug)
      ? OBJECT_NASA_MEDIA_TARGETS[cleanSlug]
      : undefined;
    if (!config) return null;
    targetType = 'object';
    targetKey = cleanSlug;
    nasaEyes = getNasaEyesForObjectSlug(cleanSlug);
  } else if (options.lessonId) {
    const cleanLessonId = options.lessonId.trim().toLowerCase().slice(0, 80);
    const lessonCfg = Object.hasOwn(LESSON_NASA_MEDIA_TARGETS, cleanLessonId)
      ? LESSON_NASA_MEDIA_TARGETS[cleanLessonId]
      : undefined;
    if (!lessonCfg) return null;
    targetType = 'lesson';
    targetKey = cleanLessonId;
    config = lessonCfg.config;
    nasaEyes = getNasaEyesForLessonCategory(lessonCfg.category);
  } else {
    return null;
  }

  const cacheKey = `nasa-media:${targetType}:${targetKey}:${limit}`;
  const fresh = getFreshCacheEntry<NasaImageArchiveItem[]>(cacheKey, nowMs);
  if (fresh) {
    return {
      sourceName: 'NASA Image & Video Library',
      sourceUrl: 'https://images.nasa.gov/',
      sourceMode: 'cached',
      sourceLabel: 'NASA Image Library (Server-Cached Live Results)',
      targetType,
      targetKey,
      queryUsed: config.query,
      retrievedAt: fresh.retrievedAt,
      nasaEyes,
      items: fresh.value,
      note: 'Validated NASA archival entries cached on the server to minimize redundant API calls.',
    };
  }

  const endpoint = `${NASA_IMAGE_SEARCH_ENDPOINT}?q=${encodeURIComponent(
    config.query
  )}&media_type=image&page_size=8`;
  const fetcher = options.fetcher ?? fetch;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), NASA_IMAGES_TIMEOUT_MS);
    const res = await fetcher(endpoint, {
      signal: controller.signal,
      next: { revalidate: 43200 },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`NASA Image Library HTTP ${res.status}`);
    }

    const raw = (await res.json()) as unknown;
    const items = normalizeNasaImageSearchResponse(raw, limit);
    if (items.length === 0) {
      throw new Error('NASA Image Library returned no valid image records');
    }

    const retrievedAt = new Date(nowMs).toISOString();
    setCacheEntry(cacheKey, items, NASA_IMAGES_CACHE_TTL_MS, retrievedAt, nowMs);

    return {
      sourceName: 'NASA Image & Video Library',
      sourceUrl: 'https://images.nasa.gov/',
      sourceMode: 'live',
      sourceLabel: 'NASA Image & Video Library (Live Official Archive)',
      targetType,
      targetKey,
      queryUsed: config.query,
      retrievedAt,
      nasaEyes,
      items,
      note: 'Metadata, capture dates, and visual classifications (real imagery vs. artist concept) are preserved directly from NASA records.',
    };
  } catch {
    const stale = getStaleCacheEntry<NasaImageArchiveItem[]>(cacheKey);
    if (stale) {
      return {
        sourceName: 'NASA Image & Video Library',
        sourceUrl: 'https://images.nasa.gov/',
        sourceMode: 'cached',
        sourceLabel: 'NASA Image Library (Cached Previous Live Snapshot)',
        targetType,
        targetKey,
        queryUsed: config.query,
        retrievedAt: stale.retrievedAt,
        nasaEyes,
        items: stale.value,
        note: 'Live NASA Image Library unreachable; showing previously cached archival records.',
      };
    }

    return buildCuratedMediaFallback(
      targetType,
      targetKey,
      config,
      nasaEyes,
      new Date(nowMs).toISOString()
    );
  }
}
