const AUTH_QUERY_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  callback_failed:
    'We could not complete your authentication callback. Please try signing in again.',
  not_configured:
    'Supabase environment variables are not configured yet in this deployment.',
  invalid_link:
    'That authentication link is invalid or has already been used. Request a new link and try again.',
  expired_link:
    'That authentication link has expired. Request a new link and try again.',
  otp_expired:
    'That authentication link has expired. Request a new link and try again.',
  expired:
    'That authentication link has expired. Request a new link and try again.',
  access_denied:
    'That authentication link was rejected or is no longer valid. Request a new link and try again.',
  invalid_request:
    'That authentication link is invalid or has already been used. Request a new link and try again.',
  session_expired: 'Your session has expired. Please sign in again.',
};

export function getAuthQueryErrorMessage(
  code: string | null | undefined
): string | null {
  if (typeof code !== 'string') return null;
  const normalized = code.trim().toLowerCase();
  if (!normalized) return null;
  return (
    AUTH_QUERY_ERROR_MESSAGES[normalized] ??
    'We could not complete authentication. Please try again.'
  );
}

export function mapAuthCallbackErrorCode(
  raw: string | null | undefined
): 'callback_failed' | 'invalid_link' | 'expired_link' {
  switch ((raw ?? '').trim().toLowerCase()) {
    case 'otp_expired':
    case 'expired':
      return 'expired_link';
    case 'access_denied':
    case 'invalid_request':
    case 'invalid_grant':
    case 'unauthorized_client':
    case 'bad_oauth_state':
    case 'bad_oauth_callback':
      return 'invalid_link';
    default:
      return 'callback_failed';
  }
}

interface AuthErrorRecord {
  code?: unknown;
  message?: unknown;
  status?: unknown;
}

/**
 * Maps Supabase Auth errors to safe, actionable UI messages without exposing
 * raw provider/internal error text.
 */
export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') return fallback;
  const record = error as AuthErrorRecord;
  const code = typeof record.code === 'string' ? record.code.toLowerCase() : '';
  const status = typeof record.status === 'number' ? record.status : undefined;
  const message =
    typeof record.message === 'string' ? record.message.toLowerCase() : '';

  if (
    code === 'invalid_credentials' ||
    message.includes('invalid login credentials')
  ) {
    return 'Incorrect email or password.';
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.';
  }
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    message.includes('already registered') ||
    message.includes('already exists')
  ) {
    return 'An account with that email already exists. Try signing in instead.';
  }
  if (
    code === 'weak_password' ||
    message.includes('password should be') ||
    message.includes('weak password')
  ) {
    return 'Choose a stronger password with at least 8 characters.';
  }
  if (
    code === 'same_password' ||
    message.includes('should be different from the old password')
  ) {
    return 'Choose a password different from your current password.';
  }
  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    code === 'rate_limit_exceeded' ||
    status === 429 ||
    message.includes('rate limit') ||
    message.includes('too many requests')
  ) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (
    code === 'session_not_found' ||
    code === 'refresh_token_not_found' ||
    code === 'invalid_grant' ||
    code === 'bad_jwt' ||
    message.includes('session expired') ||
    message.includes('session not found') ||
    message.includes('refresh token')
  ) {
    return 'Your session has expired. Please sign in again.';
  }
  if (
    code === 'email_address_invalid' ||
    code === 'validation_failed' ||
    message.includes('invalid email')
  ) {
    return 'Enter a valid email address.';
  }
  if (code === 'signup_disabled' || message.includes('signups not allowed')) {
    return 'New account registration is currently disabled.';
  }
  if (code === 'provider_disabled') {
    return 'That sign-in method is not enabled for this project.';
  }
  if (code === 'user_banned' || message.includes('user is banned')) {
    return 'This account is currently unavailable. Please contact support.';
  }
  if (
    status === 0 ||
    message.includes('failed to fetch') ||
    message.includes('network')
  ) {
    return 'Network error. Check your connection and try again.';
  }
  if (typeof status === 'number' && status >= 500) {
    return 'The authentication service is temporarily unavailable. Please try again.';
  }
  return fallback;
}
