export const MAX_EMAIL_LENGTH = 254;
export const MIN_SIGN_UP_PASSWORD_LENGTH = 8;
export const MIN_PASSWORD_RESET_LENGTH = 8;

export type AuthFieldValidation =
  | { ok: true; value: string }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmailAddress(raw: unknown): AuthFieldValidation {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed.length > MAX_EMAIL_LENGTH ||
    !EMAIL_PATTERN.test(trimmed)
  ) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  return { ok: true, value: trimmed };
}

/**
 * Sign-in only requires a non-empty password. Existing accounts may have been
 * created under a different password policy, so only new passwords enforce the
 * minimum length.
 */
export function validateSignInPassword(raw: unknown): AuthFieldValidation {
  if (typeof raw !== 'string' || raw.length === 0) {
    return { ok: false, error: 'Enter your password.' };
  }
  return { ok: true, value: raw };
}

export function validateNewPassword(
  raw: unknown,
  options?: { label?: string }
): AuthFieldValidation {
  const label = options?.label?.trim() || 'Password';
  if (typeof raw !== 'string' || raw.length < MIN_PASSWORD_RESET_LENGTH) {
    return {
      ok: false,
      error: `${label} must be at least ${MIN_PASSWORD_RESET_LENGTH} characters.`,
    };
  }
  return { ok: true, value: raw };
}
