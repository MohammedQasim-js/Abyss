import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUTH_CALLBACK_DEFAULT_NEXT,
  buildAuthCallbackErrorPath,
  parseAuthCallbackUrl,
  RESET_PASSWORD_PATH,
} from './auth-callback';

function parse(path: string) {
  return parseAuthCallbackUrl(new URL(path, 'https://abyss.example'));
}

test('parseAuthCallbackUrl parses PKCE codes and sanitizes redirect targets', () => {
  const parsed = parse('/auth/callback?code=abc123&next=%2Fapp%2Fexplorer');
  assert.equal(parsed.code, 'abc123');
  assert.equal(parsed.nextPath, '/app/explorer');
  assert.equal(parsed.isRecovery, false);
  assert.equal(parsed.errorCode, null);

  const openRedirect = parse('/auth/callback?code=abc123&next=https%3A%2F%2Fevil.example');
  assert.equal(openRedirect.nextPath, AUTH_CALLBACK_DEFAULT_NEXT);
});

test('parseAuthCallbackUrl forces password recovery links onto the reset page', () => {
  const byNext = parse('/auth/callback?code=recover&next=%2Fauth%2Freset-password');
  assert.equal(byNext.isRecovery, true);
  assert.equal(byNext.nextPath, RESET_PASSWORD_PATH);

  const byType = parse('/auth/callback?code=recover&type=recovery&next=%2Fprogress');
  assert.equal(byType.isRecovery, true);
  assert.equal(byType.otpType, 'recovery');
  assert.equal(byType.nextPath, RESET_PASSWORD_PATH);

  const invalidType = parse('/auth/callback?code=abc&type=not-a-type');
  assert.equal(invalidType.otpType, null);
});

test('parseAuthCallbackUrl parses token_hash OTP links and error parameters', () => {
  const otp = parse('/auth/callback?token_hash=hash123&type=signup&next=%2Fsettings');
  assert.equal(otp.tokenHash, 'hash123');
  assert.equal(otp.otpType, 'signup');
  assert.equal(otp.code, null);

  const error = parse(
    '/auth/callback?error=otp_expired&error_description=Email+link+is+invalid&type=recovery'
  );
  assert.equal(error.errorCode, 'otp_expired');
  assert.equal(error.errorDescription, 'Email link is invalid');
  assert.equal(error.isRecovery, true);
  assert.equal(error.nextPath, RESET_PASSWORD_PATH);

  const specificError = parse(
    '/auth/callback?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&type=recovery'
  );
  assert.equal(specificError.errorCode, 'otp_expired');
  assert.equal(specificError.isRecovery, true);
});

test('buildAuthCallbackErrorPath preserves non-default next routes and keeps recovery errors on reset page', () => {
  const normal = parse('/auth/callback?next=%2Fprogress');
  assert.equal(
    buildAuthCallbackErrorPath(normal, 'expired_link'),
    '/auth?error=expired_link&next=%2Fprogress'
  );

  const defaultNext = parse('/auth/callback');
  assert.equal(
    buildAuthCallbackErrorPath(defaultNext, 'callback_failed'),
    '/auth?error=callback_failed'
  );

  const recovery = parse('/auth/callback?type=recovery&next=%2Fprogress');
  assert.equal(
    buildAuthCallbackErrorPath(recovery, 'expired_link'),
    '/auth/reset-password?error=expired_link'
  );
});
