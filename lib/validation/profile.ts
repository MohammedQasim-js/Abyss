import { validateDisplayName } from '@/lib/supabase/config';
import {
  hasKey,
  hasOnlyKeys,
  isPlainObject,
  type ValidationResult,
} from '@/lib/validation/core';

export const MAX_AVATAR_URL_LENGTH = 2048;

export interface ValidatedProfilePatch {
  display_name?: string;
  avatar_url?: string | null;
}

export function validateProfilePatchPayload(raw: unknown): ValidationResult<ValidatedProfilePatch> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid JSON body.' };
  }
  if (!hasOnlyKeys(raw, ['display_name', 'avatar_url'])) {
    return { ok: false, error: 'Unknown profile field.' };
  }
  if (Object.keys(raw).length === 0) {
    return { ok: false, error: 'No profile fields provided.' };
  }

  const patch: ValidatedProfilePatch = {};

  if (hasKey(raw, 'display_name')) {
    const validated = validateDisplayName(raw.display_name);
    if (!validated.ok) {
      return { ok: false, error: validated.error };
    }
    patch.display_name = validated.value;
  }

  if (hasKey(raw, 'avatar_url')) {
    if (raw.avatar_url === null || raw.avatar_url === '') {
      patch.avatar_url = null;
    } else if (typeof raw.avatar_url === 'string') {
      const trimmed = raw.avatar_url.trim();
      if (!trimmed || trimmed.length > MAX_AVATAR_URL_LENGTH) {
        return { ok: false, error: 'Invalid avatar URL.' };
      }
      patch.avatar_url = trimmed;
    } else {
      return { ok: false, error: 'Invalid avatar URL.' };
    }
  }

  return { ok: true, data: patch };
}
