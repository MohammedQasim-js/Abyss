import { sanitizeRedirectPath } from '@/lib/supabase/config';

export const AUTH_CALLBACK_DEFAULT_NEXT = '/settings';
export const RESET_PASSWORD_PATH = '/auth/reset-password';

export const AUTH_OTP_TYPES = [
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
] as const;

export type AuthOtpType = (typeof AUTH_OTP_TYPES)[number];

export interface ParsedAuthCallback {
  code: string | null;
  tokenHash: string | null;
  otpType: AuthOtpType | null;
  nextPath: string;
  errorCode: string | null;
  errorDescription: string | null;
  isRecovery: boolean;
}

function cleanParam(value: string | null): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function parseAuthCallbackUrl(url: URL): ParsedAuthCallback {
  const sanitizedNext = sanitizeRedirectPath(
    url.searchParams.get('next'),
    AUTH_CALLBACK_DEFAULT_NEXT
  );
  const rawType = cleanParam(url.searchParams.get('type'))?.toLowerCase() ?? null;
  const otpType =
    rawType && (AUTH_OTP_TYPES as readonly string[]).includes(rawType)
      ? (rawType as AuthOtpType)
      : null;
  const isRecovery =
    otpType === 'recovery' ||
    sanitizedNext === RESET_PASSWORD_PATH ||
    sanitizedNext.startsWith(`${RESET_PASSWORD_PATH}?`);

  return {
    code: cleanParam(url.searchParams.get('code')),
    tokenHash: cleanParam(url.searchParams.get('token_hash')),
    otpType,
    nextPath: isRecovery ? RESET_PASSWORD_PATH : sanitizedNext,
    // Supabase redirects can include both `error` (for example access_denied)
    // and a more specific `error_code` (for example otp_expired). Prefer the
    // specific code so expired recovery links show the right message.
    errorCode:
      cleanParam(url.searchParams.get('error_code')) ??
      cleanParam(url.searchParams.get('error')),
    errorDescription: cleanParam(url.searchParams.get('error_description')),
    isRecovery,
  };
}

export function buildAuthCallbackErrorPath(
  params: ParsedAuthCallback,
  errorCode: string
): string {
  if (params.isRecovery) {
    return `${RESET_PASSWORD_PATH}?error=${encodeURIComponent(errorCode)}`;
  }
  const search = new URLSearchParams();
  search.set('error', errorCode);
  if (params.nextPath !== AUTH_CALLBACK_DEFAULT_NEXT) {
    search.set('next', params.nextPath);
  }
  return `/auth?${search.toString()}`;
}
