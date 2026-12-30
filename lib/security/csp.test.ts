import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { isNoStoreApiPath, middleware } from '../../middleware';
import {
  CSP_HEADER,
  CSP_NONCE_HEADER,
  buildContentSecurityPolicy,
  createCspNonce,
} from './csp';
import {
  APOD_IMAGE_HOST_SUFFIXES,
  APOD_VIDEO_HOST_SUFFIXES,
  buildCspHostSources,
  isHostnameAllowed,
  sanitizeAllowedHttpsMediaUrl,
  sanitizeNasaDisplayImageUrl,
} from './media-hosts';

function directives(policy: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of policy.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...values] = trimmed.split(/\s+/);
    map.set(name, values.join(' '));
  }
  return map;
}

function withClearedSupabaseEnv<T>(fn: () => Promise<T>): Promise<T> {
  const previousUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const previousAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return fn().finally(() => {
    if (previousUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previousUrl;
    if (previousAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = previousAnon;
  });
}

test('createCspNonce generates unique high-entropy URL-safe nonces', () => {
  const first = createCspNonce();
  const second = createCspNonce();
  assert.match(first, /^[0-9a-f]{32}$/);
  assert.match(second, /^[0-9a-f]{32}$/);
  assert.notEqual(first, second);
});

test('buildContentSecurityPolicy enforces nonce scripts and least-privilege production directives', () => {
  const nonce = 'abc123XYZ_-';
  const policy = buildContentSecurityPolicy({ nonce, isDev: false });
  const map = directives(policy);

  assert.equal(map.get('default-src'), "'self'");
  assert.equal(
    map.get('script-src'),
    `'self' 'nonce-${nonce}' 'strict-dynamic'`
  );
  assert.equal(map.get('script-src-attr'), "'none'");
  assert.equal(map.get('object-src'), "'none'");
  assert.equal(map.get('frame-src'), "'none'");
  assert.equal(map.get('base-uri'), "'self'");
  assert.equal(map.get('form-action'), "'self'");
  assert.equal(map.get('frame-ancestors'), "'none'");
  assert.equal(map.get('media-src'), "'self' blob:");
  assert.equal(map.get('script-src')?.includes('unsafe-eval'), false);
  assert.equal(map.get('connect-src')?.includes('ws:'), false);
  assert.equal(map.get('connect-src')?.includes('http://localhost'), false);
  assert.ok(map.get('style-src')?.includes("'unsafe-inline'"));
  assert.ok(map.get('font-src')?.includes('https://fonts.gstatic.com'));

  const imgSrc = map.get('img-src') ?? '';
  assert.ok(imgSrc.includes("'self'"));
  assert.ok(imgSrc.includes('data:'));
  assert.ok(imgSrc.includes('https://*.supabase.co'));
  for (const source of buildCspHostSources(APOD_IMAGE_HOST_SUFFIXES)) {
    assert.ok(imgSrc.includes(source), `img-src should include ${source}`);
  }

  const connectSrc = map.get('connect-src') ?? '';
  assert.ok(connectSrc.includes("'self'"));
  assert.ok(connectSrc.includes('https://*.supabase.co'));
  assert.ok(connectSrc.includes('wss://*.supabase.co'));
});

test('buildContentSecurityPolicy enables eval and local sockets only in development', () => {
  const dev = directives(
    buildContentSecurityPolicy({ nonce: 'devnonce', isDev: true })
  );
  assert.ok(dev.get('script-src')?.includes("'unsafe-eval'"));
  assert.ok(dev.get('connect-src')?.includes('ws:'));
  assert.ok(dev.get('connect-src')?.includes('http://localhost:*'));
  assert.throws(
    () => buildContentSecurityPolicy({ nonce: "bad'; script-src *" }),
    /Invalid CSP nonce/
  );
  assert.throws(
    () => buildContentSecurityPolicy({ nonce: '' }),
    /Invalid CSP nonce/
  );
});

test('shared media-host allowlists reject lookalike domains and unsafe URLs', () => {
  assert.equal(isHostnameAllowed('apod.nasa.gov', APOD_IMAGE_HOST_SUFFIXES), true);
  assert.equal(isHostnameAllowed('images-assets.nasa.gov.', APOD_IMAGE_HOST_SUFFIXES), true);
  assert.equal(isHostnameAllowed('evilnasa.gov', APOD_IMAGE_HOST_SUFFIXES), false);
  assert.equal(isHostnameAllowed('nasa.gov.evil.example', APOD_IMAGE_HOST_SUFFIXES), false);
  assert.equal(isHostnameAllowed('youtu.be', APOD_VIDEO_HOST_SUFFIXES), true);
  assert.equal(isHostnameAllowed('youtube.com', APOD_IMAGE_HOST_SUFFIXES), true);

  assert.equal(
    sanitizeNasaDisplayImageUrl(
      'https://images-assets.nasa.gov/image/PIA1/PIA1~medium.jpg'
    ),
    'https://images-assets.nasa.gov/image/PIA1/PIA1~medium.jpg'
  );
  assert.equal(
    sanitizeNasaDisplayImageUrl('https://i.ytimg.com/vi/abc/hqdefault.jpg'),
    'https://i.ytimg.com/vi/abc/hqdefault.jpg'
  );
  assert.equal(
    sanitizeAllowedHttpsMediaUrl('https://www.youtube.com/watch?v=123', APOD_VIDEO_HOST_SUFFIXES),
    'https://www.youtube.com/watch?v=123'
  );
  assert.equal(sanitizeNasaDisplayImageUrl('http://apod.nasa.gov/apod/image.jpg'), null);
  assert.equal(sanitizeNasaDisplayImageUrl('https://user:pass@apod.nasa.gov/image.jpg'), null);
  assert.equal(sanitizeNasaDisplayImageUrl('https://apod.nasa.gov:8443/image.jpg'), null);
  assert.equal(sanitizeNasaDisplayImageUrl('https://evil.example/image.jpg'), null);
  assert.equal(sanitizeNasaDisplayImageUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeNasaDisplayImageUrl('data:image/svg+xml,<svg/>'), null);
  assert.equal(
    sanitizeNasaDisplayImageUrl(`https://apod.nasa.gov/${'a'.repeat(2100)}.jpg`),
    null
  );
});

test('middleware emits a fresh nonce-based CSP on both forwarded request and response', async () => {
  await withClearedSupabaseEnv(async () => {
    const responseA = await middleware(
      new NextRequest('http://localhost:3000/', {
        headers: { host: 'localhost:3000' },
      })
    );
    const responseB = await middleware(
      new NextRequest('http://localhost:3000/', {
        headers: { host: 'localhost:3000' },
      })
    );

    const policyA = responseA.headers.get(CSP_HEADER) ?? '';
    const policyB = responseB.headers.get(CSP_HEADER) ?? '';
    assert.ok(policyA.includes("'strict-dynamic'"));
    assert.ok(policyB.includes("'strict-dynamic'"));
    assert.notEqual(policyA, policyB);

    const nonceA = /'nonce-([0-9a-f]{32})'/.exec(policyA)?.[1];
    assert.ok(nonceA);

    const forwardedOverrideHeaders =
      responseA.headers.get('x-middleware-override-headers') ?? '';
    assert.ok(
      forwardedOverrideHeaders
        .split(',')
        .map((name) => name.trim())
        .includes(CSP_NONCE_HEADER)
    );
    assert.equal(
      responseA.headers.get(`x-middleware-request-${CSP_NONCE_HEADER}`),
      nonceA
    );
    assert.equal(
      responseA.headers.get(`x-middleware-request-${CSP_HEADER}`),
      policyA
    );
    assert.equal(responseA.headers.get('cache-control'), null);
    assert.equal(responseA.headers.get('x-content-type-options'), null);
  });
});

test('middleware applies no-store caching to sensitive API paths only', async () => {
  assert.equal(isNoStoreApiPath('/api/account/progress'), true);
  assert.equal(isNoStoreApiPath('/api/account'), true);
  assert.equal(isNoStoreApiPath('/api/auth/status'), true);
  assert.equal(isNoStoreApiPath('/api/ai/chat'), true);
  assert.equal(isNoStoreApiPath('/api/companion'), true);
  assert.equal(isNoStoreApiPath('/api/nasa/apod'), false);
  assert.equal(isNoStoreApiPath('/api/accounting'), false);

  await withClearedSupabaseEnv(async () => {
    const accountResponse = await middleware(
      new NextRequest('http://localhost:3000/api/account/profile')
    );
    assert.equal(accountResponse.headers.get('cache-control'), 'no-store');
    assert.ok(accountResponse.headers.get(CSP_HEADER));

    const nasaResponse = await middleware(
      new NextRequest('http://localhost:3000/api/nasa/apod')
    );
    assert.equal(nasaResponse.headers.get('cache-control'), null);
    assert.ok(nasaResponse.headers.get(CSP_HEADER));
  });
});
