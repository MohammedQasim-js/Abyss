import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { GET as getApod } from '../../app/api/nasa/apod/route';
import { GET as getExoplanets } from '../../app/api/nasa/exoplanets/route';
import { GET as getMedia } from '../../app/api/nasa/media/route';
import { clearNasaCacheForTests } from '@/lib/nasa/cache';

function restoreFetch(previous: typeof globalThis.fetch) {
  globalThis.fetch = previous;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

test('APOD proxy rejects unexpected query parameters without calling upstream', async () => {
  const previousFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    throw new Error('upstream should not be called');
  }) as typeof fetch;

  try {
    for (const url of [
      'http://localhost:3000/api/nasa/apod?date=2026-01-01',
      'http://localhost:3000/api/nasa/apod?api_key=secret',
      'http://localhost:3000/api/nasa/apod?date=2026-01-01&date=2026-01-02',
      'http://localhost:3000/api/nasa/apod?extra=1',
    ]) {
      const response = await getApod(new NextRequest(url));
      assert.equal(response.status, 400, url);
      const body = await readJson(response);
      assert.equal(typeof body.error, 'string');
      assert.equal(JSON.stringify(body).includes('secret'), false);
    }
    assert.equal(calls, 0);
  } finally {
    restoreFetch(previousFetch);
  }
});

test('APOD proxy returns validated upstream data with cache headers', async () => {
  const previousFetch = globalThis.fetch;
  clearNasaCacheForTests();
  let requestedUrl = '';
  globalThis.fetch = (async (input: string | URL | Request) => {
    requestedUrl = String(input);
    return new Response(
      JSON.stringify({
        date: '2026-05-10',
        title: 'Lagoon Nebula Core',
        explanation: 'Telescope image capturing ionized hydrogen in M8.',
        media_type: 'image',
        url: 'https://apod.nasa.gov/apod/image/lagoon.jpg',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const noQuery = await getApod(new NextRequest('http://localhost:3000/api/nasa/apod'));
    assert.equal(noQuery.status, 200);
    assert.equal(noQuery.headers.get('cache-control'), 'public, s-maxage=21600, stale-while-revalidate=43200');
    const body = await readJson(noQuery);
    const record = body.record as Record<string, unknown>;
    assert.equal(body.sourceMode, 'live');
    assert.equal(record.title, 'Lagoon Nebula Core');
    assert.equal(record.imageUrl, 'https://apod.nasa.gov/apod/image/lagoon.jpg');
    assert.equal(requestedUrl.includes('api_key='), true);
  } finally {
    clearNasaCacheForTests();
    restoreFetch(previousFetch);
  }
});

test('exoplanet proxy rejects invalid parameters and unsupported hosts before upstream fetch', async () => {
  const previousFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    throw new Error('upstream should not be called');
  }) as typeof fetch;

  try {
    for (const url of [
      'http://localhost:3000/api/nasa/exoplanets?limit=999',
      'http://localhost:3000/api/nasa/exoplanets?limit=abc',
      'http://localhost:3000/api/nasa/exoplanets?host=Unknown%20Star',
      "http://localhost:3000/api/nasa/exoplanets?host=TRAPPIST-1'%20OR%201%3D1",
      'http://localhost:3000/api/nasa/exoplanets?unexpected=1',
      'http://localhost:3000/api/nasa/exoplanets?limit=3&limit=4',
    ]) {
      const response = await getExoplanets(new NextRequest(url));
      assert.equal(response.status, 400, url);
      const body = await readJson(response);
      assert.equal(typeof body.error, 'string');
      assert.equal(JSON.stringify(body).includes('DROP'), false);
    }
    assert.equal(calls, 0);
  } finally {
    restoreFetch(previousFetch);
  }
});

test('exoplanet proxy serves validated live data and honors bounded host and limit filters', async () => {
  const previousFetch = globalThis.fetch;
  clearNasaCacheForTests();
  let requestedUrl = '';
  globalThis.fetch = (async (input: string | URL | Request) => {
    requestedUrl = String(input);
    return new Response(
      JSON.stringify([
        {
          pl_name: 'TRAPPIST-1 e',
          hostname: 'TRAPPIST-1',
          pl_orbper: 6.101013,
          pl_rade: 0.92,
          pl_bmasse: 0.692,
          pl_eqt: 249.8,
          sy_dist: 12.43,
          discoverymethod: 'Transit',
          disc_year: 2017,
          st_spectype: 'M8.0 V',
        },
      ]),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const response = await getExoplanets(
      new NextRequest('http://localhost:3000/api/nasa/exoplanets?host=trappist-1&limit=4')
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'public, s-maxage=3600, stale-while-revalidate=7200');
    const body = await readJson(response);
    assert.equal(body.sourceMode, 'live');
    assert.equal(body.hostFilter, 'TRAPPIST-1');
    assert.equal(body.recordCount, 1);
    assert.equal(
      decodeURIComponent(requestedUrl).includes("hostname = 'TRAPPIST-1'"),
      true
    );
    assert.equal(decodeURIComponent(requestedUrl).includes('top 4'), true);
  } finally {
    clearNasaCacheForTests();
    restoreFetch(previousFetch);
  }
});

test('NASA media proxy rejects bad queries and unknown targets without upstream fetch', async () => {
  const previousFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    throw new Error('upstream should not be called');
  }) as typeof fetch;

  try {
    for (const url of [
      'http://localhost:3000/api/nasa/media?slug=saturn&lesson=kepler-laws',
      'http://localhost:3000/api/nasa/media?slug=',
      'http://localhost:3000/api/nasa/media?limit=7',
      'http://localhost:3000/api/nasa/media?limit=2&limit=3',
      'http://localhost:3000/api/nasa/media?unknown=1',
      'http://localhost:3000/api/nasa/media?slug=__proto__',
      'http://localhost:3000/api/nasa/media?slug=not-a-target',
      'http://localhost:3000/api/nasa/media?lesson=constructor',
    ]) {
      const response = await getMedia(new NextRequest(url));
      assert.equal(response.status, 400, url);
      const body = await readJson(response);
      assert.equal(typeof body.error, 'string');
    }
    assert.equal(calls, 0);
  } finally {
    restoreFetch(previousFetch);
  }
});

test('NASA media proxy serves normalized archive items for a valid bounded query', async () => {
  const previousFetch = globalThis.fetch;
  clearNasaCacheForTests();
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        collection: {
          items: [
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
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    const response = await getMedia(
      new NextRequest('http://localhost:3000/api/nasa/media?slug=saturn&limit=2')
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'public, s-maxage=43200, stale-while-revalidate=86400');
    const body = await readJson(response);
    assert.equal(body.sourceMode, 'live');
    assert.equal(body.targetKey, 'saturn');
    const items = body.items as Array<Record<string, unknown>>;
    assert.equal(items.length, 1);
    assert.equal(
      items[0].imageUrl,
      'https://images-assets.nasa.gov/image/PIA21974/PIA21974~medium.jpg'
    );
  } finally {
    clearNasaCacheForTests();
    restoreFetch(previousFetch);
  }
});
