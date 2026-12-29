import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AVATAR_FILE_INPUT_ACCEPT,
  getSupabasePublicConfig,
  MAX_AVATAR_BYTES,
  sanitizeOwnedAvatarUrl,
  sanitizeRedirectPath,
  sanitizeSafeImageUrl,
  validateAvatarUploadMeta,
  validateDisplayName,
} from './config.ts';

test('getSupabasePublicConfig rejects empty or placeholder env vars and accepts valid config', () => {
  assert.equal(getSupabasePublicConfig({}), null);
  assert.equal(
    getSupabasePublicConfig({
      NEXT_PUBLIC_SUPABASE_URL: 'https://your-project.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'placeholder',
    }),
    null
  );
  assert.equal(
    getSupabasePublicConfig({
      NEXT_PUBLIC_SUPABASE_URL: 'ftp://invalid.example.com',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'valid-anon-key-12345',
    }),
    null
  );

  const valid = getSupabasePublicConfig({
    NEXT_PUBLIC_SUPABASE_URL: 'https://abyss-astro.supabase.co/extra/path',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test',
  });
  assert.deepEqual(valid, {
    url: 'https://abyss-astro.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test',
  });
});

test('sanitizeRedirectPath blocks open redirects and preserves safe local routes', () => {
  assert.equal(sanitizeRedirectPath('https://evil.example/phish'), '/');
  assert.equal(sanitizeRedirectPath('//evil.example/phish'), '/');
  assert.equal(sanitizeRedirectPath('/\\evil.example'), '/');
  assert.equal(sanitizeRedirectPath('/settings\r\nSet-Cookie: a=b'), '/');
  assert.equal(sanitizeRedirectPath('/settings?tab=account'), '/settings?tab=account');
  assert.equal(sanitizeRedirectPath('/auth/reset-password', '/'), '/auth/reset-password');
});

test('sanitizeSafeImageUrl allows only http(s) URLs', () => {
  assert.equal(sanitizeSafeImageUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeSafeImageUrl('data:image/svg+xml,<svg/>'), null);
  assert.equal(
    sanitizeSafeImageUrl('https://abc.supabase.co/storage/v1/object/public/avatars/u/avatar.png'),
    'https://abc.supabase.co/storage/v1/object/public/avatars/u/avatar.png'
  );
});

test('validateDisplayName trims and enforces max length', () => {
  assert.deepEqual(validateDisplayName('  Dr.   Elena   Vance  '), {
    ok: true,
    value: 'Dr. Elena Vance',
  });
  const tooLong = validateDisplayName('a'.repeat(65));
  assert.equal(tooLong.ok, false);
});

test('validateAvatarUploadMeta checks MIME type, size bounds, and magic bytes', () => {
  const badMime = validateAvatarUploadMeta({
    mimeType: 'image/svg+xml',
    sizeBytes: 512,
  });
  assert.equal(badMime.ok, false);

  const tooBig = validateAvatarUploadMeta({
    mimeType: 'image/png',
    sizeBytes: MAX_AVATAR_BYTES + 1,
  });
  assert.equal(tooBig.ok, false);

  const fakePng = validateAvatarUploadMeta({
    mimeType: 'image/png',
    sizeBytes: 1024,
    headerBytes: new Uint8Array([0x3c, 0x73, 0x76, 0x67]),
  });
  assert.equal(fakePng.ok, false);

  const realPng = validateAvatarUploadMeta({
    mimeType: 'image/png',
    sizeBytes: 1024,
    headerBytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  assert.deepEqual(realPng, { ok: true, mime: 'image/png', ext: 'png' });
});

test('sanitizeOwnedAvatarUrl only accepts the user own Supabase avatar object URL', () => {
  const base = 'https://abc.supabase.co';
  const userId = '11111111-1111-4111-8111-111111111111';
  const own = `${base}/storage/v1/object/public/avatars/${userId}/avatar.png?v=123`;
  assert.equal(sanitizeOwnedAvatarUrl(own, userId, base), own);

  const otherUser =
    'https://abc.supabase.co/storage/v1/object/public/avatars/22222222-2222-4222-8222-222222222222/avatar.png';
  assert.equal(sanitizeOwnedAvatarUrl(otherUser, userId, base), null);
  assert.equal(
    sanitizeOwnedAvatarUrl(`${base}/storage/v1/object/public/avatars/${userId}/avatar.svg`, userId, base),
    null
  );
  assert.equal(
    sanitizeOwnedAvatarUrl(`${base}/storage/v1/object/public/avatars/${userId}/other.png`, userId, base),
    null
  );
  assert.equal(sanitizeOwnedAvatarUrl('https://evil.example/avatar.png', userId, base), null);
  assert.equal(sanitizeOwnedAvatarUrl('javascript:alert(1)', userId, base), null);
  assert.equal(sanitizeOwnedAvatarUrl(null, userId, base), null);
});

test('avatar file input accepts exactly the allowed MIME types', () => {
  assert.equal(AVATAR_FILE_INPUT_ACCEPT, 'image/png,image/jpeg,image/webp');
});
