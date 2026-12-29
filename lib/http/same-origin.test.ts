import assert from 'node:assert/strict';
import test from 'node:test';
import { verifySameOriginHeaders } from './same-origin';

function headers(values: Record<string, string>): Headers {
  return new Headers(values);
}

test('verifySameOriginHeaders accepts same-host origins and non-browser requests', () => {
  assert.deepEqual(verifySameOriginHeaders(headers({})), { ok: true });
  assert.deepEqual(
    verifySameOriginHeaders(
      headers({ origin: 'https://Abyss.Example', host: 'abyss.example' })
    ),
    { ok: true }
  );
  assert.deepEqual(
    verifySameOriginHeaders(
      headers({
        origin: 'https://abyss.example',
        host: 'internal.local',
        'x-forwarded-host': 'abyss.example, proxy.local',
      })
    ),
    { ok: true }
  );
  assert.deepEqual(
    verifySameOriginHeaders(headers({ 'sec-fetch-site': 'same-origin' })),
    { ok: true }
  );
});

test('verifySameOriginHeaders rejects cross-site fetches and mismatched or invalid origins', () => {
  const crossSiteFetch = verifySameOriginHeaders(
    headers({ 'sec-fetch-site': 'cross-site' })
  );
  assert.equal(crossSiteFetch.ok, false);

  const mismatch = verifySameOriginHeaders(
    headers({ origin: 'https://evil.example', host: 'abyss.example' })
  );
  assert.equal(mismatch.ok, false);
  if (!mismatch.ok) {
    assert.match(mismatch.error, /Cross-origin request rejected/);
  }

  const invalid = verifySameOriginHeaders(
    headers({ origin: 'not a url', host: 'abyss.example' })
  );
  assert.equal(invalid.ok, false);
  if (!invalid.ok) {
    assert.match(invalid.error, /Invalid request origin/);
  }
});
