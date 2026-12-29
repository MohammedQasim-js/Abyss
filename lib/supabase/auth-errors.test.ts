import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAuthErrorMessage,
  getAuthQueryErrorMessage,
  mapAuthCallbackErrorCode,
} from './auth-errors';
import { isExpiredSupabaseSession } from './auth-session';

test('getAuthQueryErrorMessage maps callback, link, and unknown error codes safely', () => {
  assert.equal(getAuthQueryErrorMessage(null), null);
  assert.equal(getAuthQueryErrorMessage('   '), null);
  assert.match(getAuthQueryErrorMessage('callback_failed') ?? '', /authentication callback/i);
  assert.match(getAuthQueryErrorMessage('not_configured') ?? '', /not configured/i);
  assert.match(getAuthQueryErrorMessage('otp_expired') ?? '', /expired/i);
  assert.match(getAuthQueryErrorMessage('ACCESS_DENIED') ?? '', /invalid|rejected|no longer valid/i);
  assert.match(getAuthQueryErrorMessage('something_new') ?? '', /could not complete authentication/i);
});

test('mapAuthCallbackErrorCode classifies expired links and invalid callback errors', () => {
  assert.equal(mapAuthCallbackErrorCode('otp_expired'), 'expired_link');
  assert.equal(mapAuthCallbackErrorCode('EXPIRED'), 'expired_link');
  assert.equal(mapAuthCallbackErrorCode('access_denied'), 'invalid_link');
  assert.equal(mapAuthCallbackErrorCode('invalid_request'), 'invalid_link');
  assert.equal(mapAuthCallbackErrorCode(null), 'callback_failed');
  assert.equal(mapAuthCallbackErrorCode('unexpected_provider_error'), 'callback_failed');
});

test('getAuthErrorMessage maps Supabase auth failures to actionable safe messages', () => {
  assert.equal(
    getAuthErrorMessage({ code: 'invalid_credentials' }, 'fallback'),
    'Incorrect email or password.'
  );
  assert.equal(
    getAuthErrorMessage({ message: 'Email not confirmed' }, 'fallback'),
    'Please confirm your email address before signing in.'
  );
  assert.equal(
    getAuthErrorMessage({ message: 'User already registered' }, 'fallback'),
    'An account with that email already exists. Try signing in instead.'
  );
  assert.equal(
    getAuthErrorMessage({ code: 'weak_password' }, 'fallback'),
    'Choose a stronger password with at least 8 characters.'
  );
  assert.equal(
    getAuthErrorMessage({ code: 'same_password' }, 'fallback'),
    'Choose a password different from your current password.'
  );
  assert.equal(
    getAuthErrorMessage({ status: 429 }, 'fallback'),
    'Too many attempts. Please wait a moment and try again.'
  );
  assert.equal(
    getAuthErrorMessage({ code: 'refresh_token_not_found' }, 'fallback'),
    'Your session has expired. Please sign in again.'
  );
  assert.equal(
    getAuthErrorMessage({ message: 'Failed to fetch' }, 'fallback'),
    'Network error. Check your connection and try again.'
  );
  assert.equal(
    getAuthErrorMessage({ status: 503 }, 'fallback'),
    'The authentication service is temporarily unavailable. Please try again.'
  );

  const rawMessage = 'internal stack trace token=secret';
  const result = getAuthErrorMessage(
    { code: 'unknown', message: rawMessage, status: 400 },
    'Safe fallback.'
  );
  assert.equal(result, 'Safe fallback.');
  assert.equal(result.includes('secret'), false);
  assert.equal(getAuthErrorMessage(null, 'Safe fallback.'), 'Safe fallback.');
});

test('isExpiredSupabaseSession detects explicit past expiry timestamps only', () => {
  const now = 1_700_000_000_000;
  assert.equal(isExpiredSupabaseSession(null, now), false);
  assert.equal(isExpiredSupabaseSession({ expires_at: null }, now), false);
  assert.equal(isExpiredSupabaseSession({ expires_at: 0 }, now), false);
  assert.equal(isExpiredSupabaseSession({ expires_at: now / 1000 + 60 }, now), false);
  assert.equal(isExpiredSupabaseSession({ expires_at: now / 1000 - 1 }, now), true);
  assert.equal(isExpiredSupabaseSession({ expires_at: now / 1000 }, now), true);
});
