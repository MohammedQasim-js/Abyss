import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearNasaCacheForTests,
  dedupeByKey,
  sanitizeSafeHttpUrl,
} from '@/lib/nasa/cache';
import {
  CURATED_APOD_FALLBACK,
  fetchNasaApod,
  validateApodPayload,
} from '@/lib/nasa/apod';
import {
  fetchNasaExoplanets,
  normalizeExoplanetTapRows,
  resolveAllowedExoplanetHost,
} from '@/lib/nasa/exoplanets';
import {
  fetchNasaMediaForTarget,
  normalizeNasaImageSearchResponse,
} from '@/lib/nasa/images';

test('URL sanitizer enforces HTTPS cleanly and dedupeByKey avoids duplicates', () => {
  assert.equal(sanitizeSafeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeSafeHttpUrl('http://apod.nasa.gov/img.jpg'), 'https://apod.nasa.gov/img.jpg');
  assert.equal(sanitizeSafeHttpUrl('http://example.com/img.jpg'), null);
  assert.equal(
    sanitizeSafeHttpUrl('https://images-assets.nasa.gov/image/a.jpg', ['images-assets.nasa.gov']),
    'https://images-assets.nasa.gov/image/a.jpg'
  );
  assert.equal(
    sanitizeSafeHttpUrl('https://evil.com/image/a.jpg', ['images-assets.nasa.gov']),
    null
  );

  const unique = dedupeByKey(
    [{ id: 'PIA1' }, { id: 'pia1' }, { id: 'PIA2' }],
    (x) => x.id
  );
  assert.equal(unique.length, 2);
});

test('APOD validator detects missing fields, video thumbnails, and artist concepts', () => {
  assert.equal(validateApodPayload({ title: 'No Date' }), null);
  assert.equal(
    validateApodPayload({
      date: '2026-01-02',
      title: 'Invalid URL',
      explanation: 'Some text',
      media_type: 'image',
      url: 'javascript:alert(1)',
    }),
    null
  );

  const artistApod = validateApodPayload({
    date: '2026-01-03',
    title: 'Exoplanet Surface View',
    explanation: "This artist's concept illustrates an exoplanet near a red dwarf.",
    media_type: 'image',
    url: 'https://apod.nasa.gov/apod/image/concept.jpg',
    hdurl: 'https://apod.nasa.gov/apod/image/concept_hd.jpg',
  });
  assert.ok(artistApod);
  assert.equal(artistApod.isArtistConcept, true);
  assert.equal(artistApod.mediaType, 'image');

  const videoApod = validateApodPayload({
    date: '2026-01-04',
    title: 'Solar Flare Time Lapse',
    explanation: 'Observed coronal mass ejection measured by SDO spacecraft.',
    media_type: 'video',
    url: 'https://www.youtube.com/watch?v=12345',
    thumbnail_url: 'https://apod.nasa.gov/apod/image/thumb.jpg',
  });
  assert.ok(videoApod);
  assert.equal(videoApod.mediaType, 'video');
  assert.equal(videoApod.imageUrl, 'https://apod.nasa.gov/apod/image/thumb.jpg');
  assert.equal(videoApod.externalMediaUrl, 'https://www.youtube.com/watch?v=12345');
  assert.equal(videoApod.isArtistConcept, false);
});

test('fetchNasaApod caches live responses and falls back gracefully on upstream errors', async () => {
  clearNasaCacheForTests();
  let calls = 0;

  const mockLiveFetch: typeof fetch = async () => {
    calls += 1;
    return new Response(
      JSON.stringify({
        date: '2026-05-10',
        title: 'Lagoon Nebula Core',
        explanation: 'Telescope image capturing ionized hydrogen in M8.',
        media_type: 'image',
        url: 'https://apod.nasa.gov/apod/image/lagoon.jpg',
        copyright: 'NASA / ESA',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const first = await fetchNasaApod({
    apiKey: 'TEST_ONLY',
    fetcher: mockLiveFetch,
    nowMs: 1_000_000,
  });
  assert.equal(first.sourceMode, 'live');
  assert.equal(first.record.title, 'Lagoon Nebula Core');
  assert.equal(calls, 1);

  const second = await fetchNasaApod({
    apiKey: 'TEST_ONLY',
    fetcher: mockLiveFetch,
    nowMs: 1_000_000 + 60_000,
  });
  assert.equal(second.sourceMode, 'cached');
  assert.equal(calls, 1);

  // When TTL expires and upstream returns 429, stale live record is served cleanly
  const third = await fetchNasaApod({
    apiKey: 'TEST_ONLY',
    fetcher: async () => new Response('Rate limited', { status: 429 }),
    nowMs: 1_000_000 + 8 * 60 * 60 * 1000,
  });
  assert.equal(third.sourceMode, 'cached');
  assert.equal(third.record.title, 'Lagoon Nebula Core');

  // When cold cache and upstream fails, curated fallback is served explicitly
  clearNasaCacheForTests();
  const coldFallback = await fetchNasaApod({
    apiKey: 'TEST_ONLY',
    fetcher: async () => {
      throw new Error('Network down');
    },
    nowMs: 2_000_000,
  });
  assert.equal(coldFallback.sourceMode, 'curated-fallback');
  assert.equal(coldFallback.record.title, CURATED_APOD_FALLBACK.title);
});

test('Exoplanet normalization validates numbers, deduplicates, and restricts hosts safely', async () => {
  assert.equal(resolveAllowedExoplanetHost('trappist-1'), 'TRAPPIST-1');
  assert.equal(resolveAllowedExoplanetHost("TRAPPIST-1'; DROP TABLE"), null);

  const rows = normalizeExoplanetTapRows([
    {
      pl_name: 'TRAPPIST-1 e',
      hostname: 'TRAPPIST-1',
      pl_orbper: 6.101013,
      pl_orbsmax: null,
      pl_rade: 0.92,
      pl_bmasse: 0.692,
      pl_eqt: 249.8,
      sy_dist: 12.43,
      discoverymethod: 'Transit',
      disc_year: 2017,
      disc_facility: 'La Silla Observatory',
      st_spectype: 'M8.0 V',
      st_teff: 2566,
    },
    {
      // Duplicate record should be deduped
      pl_name: 'trappist-1 e',
      hostname: 'TRAPPIST-1',
      pl_orbper: 6.1,
    },
    {
      // Invalid non-positive orbital period should be skipped
      pl_name: 'Broken Row',
      hostname: 'TRAPPIST-1',
      pl_orbper: 0,
    },
  ]);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, 'TRAPPIST-1 e');
  assert.equal(rows[0].semiMajorAxisAu, null);
  assert.equal(rows[0].equilibriumTempK, 250);
  assert.equal(rows[0].stellarType, 'M8.0 V');

  clearNasaCacheForTests();
  const fallbackEnvelope = await fetchNasaExoplanets({
    host: 'TRAPPIST-1',
    fetcher: async () => new Response('Unavailable', { status: 503 }),
  });
  assert.equal(fallbackEnvelope.sourceMode, 'curated-archive');
  assert.ok(fallbackEnvelope.records.every((r) => r.hostStar === 'TRAPPIST-1'));
});

test('NASA Image Library parser distinguishes observed photography from artist concepts and dedupes', async () => {
  const items = normalizeNasaImageSearchResponse({
    collection: {
      items: [
        {
          data: [
            {
              nasa_id: 'PIA21424',
              title: "TRAPPIST-1 Seven Planets (Artist's Concept)",
              description: "An artist's illustration depicting the seven temperate worlds.",
              date_created: '2017-02-22T00:00:00Z',
              center: 'JPL',
            },
          ],
          links: [
            {
              href: 'https://images-assets.nasa.gov/image/PIA21424/PIA21424~medium.jpg',
              rel: 'preview',
              render: 'image',
            },
          ],
        },
        {
          // Duplicate ID filtered out
          data: [{ nasa_id: 'PIA21424', title: "TRAPPIST-1 Seven Planets (Artist's Concept)" }],
          links: [
            {
              href: 'https://images-assets.nasa.gov/image/PIA21424/PIA21424~medium.jpg',
              rel: 'preview',
              render: 'image',
            },
          ],
        },
        {
          data: [
            {
              nasa_id: 'PIA21974',
              title: 'Saturn Ring Hexagon by Cassini',
              description: 'Real spacecraft image captured by Cassini imaging science subsystem.',
              date_created: '2017-04-12T00:00:00Z',
              center: 'JPL',
            },
          ],
          links: [
            {
              href: 'https://images-assets.nasa.gov/image/PIA21974/PIA21974~medium.jpg',
              rel: 'preview',
              render: 'image',
            },
          ],
        },
      ],
    },
  });

  assert.equal(items.length, 2);
  assert.equal(items[0].visualBasis, 'artistic');
  assert.equal(items[1].visualBasis, 'observed');
  assert.equal(items[1].dateCreated, '2017-04-12');

  clearNasaCacheForTests();
  const res = await fetchNasaMediaForTarget({
    slug: 'saturn',
    fetcher: async () => new Response('Timeout', { status: 504 }),
  });
  assert.ok(res);
  assert.equal(res.sourceMode, 'curated-archive');
  assert.equal(res.nasaEyes.url, 'https://eyes.nasa.gov/apps/solar-system/');

  // Prototype-chain keys must not be treated as valid target identifiers.
  assert.equal(await fetchNasaMediaForTarget({ slug: '__proto__' }), null);
  assert.equal(await fetchNasaMediaForTarget({ slug: 'constructor' }), null);
  assert.equal(await fetchNasaMediaForTarget({ lessonId: '__proto__' }), null);
  assert.equal(await fetchNasaMediaForTarget({ lessonId: 'toString' }), null);
});
