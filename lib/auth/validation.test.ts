import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_EMAIL_LENGTH,
  validateEmailAddress,
  validateNewPassword,
  validateSignInPassword,
} from './validation';

test('validateEmailAddress trims valid addresses and rejects malformed or oversized input', () => {
  assert.deepEqual(validateEmailAddress('  observer@example.com  '), {
    ok: true,
    value: 'observer@example.com',
  });
  assert.equal(validateEmailAddress('').ok, false);
  assert.equal(validateEmailAddress('not-an-email').ok, false);
  assert.equal(validateEmailAddress('a b@example.com').ok, false);
  assert.equal(validateEmailAddress(null).ok, false);
  assert.equal(validateEmailAddress('a'.repeat(MAX_EMAIL_LENGTH)).ok, false);
  assert.equal(
    validateEmailAddress(`${'a'.repeat(MAX_EMAIL_LENGTH)}@example.com`).ok,
    false
  );
});

test('validateSignInPassword only requires a non-empty password so legacy accounts still work', () => {
  assert.deepEqual(validateSignInPassword('sixchr'), {
    ok: true,
    value: 'sixchr',
  });
  assert.deepEqual(validateSignInPassword('x'), { ok: true, value: 'x' });
  assert.equal(validateSignInPassword('').ok, false);
  assert.equal(validateSignInPassword(null).ok, false);
});

test('validateNewPassword enforces the 8-character minimum for registration and reset', () => {
  assert.equal(validateNewPassword('short').ok, false);
  assert.equal(validateNewPassword('1234567').ok, false);
  assert.deepEqual(validateNewPassword('12345678'), {
    ok: true,
    value: '12345678',
  });

  const customLabel = validateNewPassword('short', { label: 'New password' });
  assert.equal(customLabel.ok, false);
  if (!customLabel.ok) {
    assert.match(customLabel.error, /New password must be at least 8 characters/);
  }
});
