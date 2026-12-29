import type { AbyssSettings } from '@/lib/settings';
import {
  hasKey,
  hasOnlyKeys,
  isBoundedString,
  isPlainObject,
  type ValidationResult,
} from '@/lib/validation/core';

export const PREFERENCE_KEYS = [
  'sidebarCollapsed',
  'reducedMotion',
  'distanceUnit',
  'showCitations',
  'observerName',
  'learningDifficulty',
  'preferredTheme',
] as const;

export function validatePreferencesPatchPayload(
  raw: unknown
): ValidationResult<Partial<AbyssSettings>> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid preferences payload.' };
  }
  if (!hasOnlyKeys(raw, PREFERENCE_KEYS)) {
    return { ok: false, error: 'Unknown preference field.' };
  }
  if (Object.keys(raw).length === 0) {
    return { ok: false, error: 'No preference fields provided.' };
  }

  const patch: Partial<AbyssSettings> = {};

  if (hasKey(raw, 'sidebarCollapsed')) {
    if (typeof raw.sidebarCollapsed !== 'boolean') {
      return { ok: false, error: 'sidebarCollapsed must be a boolean.' };
    }
    patch.sidebarCollapsed = raw.sidebarCollapsed;
  }
  if (hasKey(raw, 'reducedMotion')) {
    if (typeof raw.reducedMotion !== 'boolean') {
      return { ok: false, error: 'reducedMotion must be a boolean.' };
    }
    patch.reducedMotion = raw.reducedMotion;
  }
  if (hasKey(raw, 'showCitations')) {
    if (typeof raw.showCitations !== 'boolean') {
      return { ok: false, error: 'showCitations must be a boolean.' };
    }
    patch.showCitations = raw.showCitations;
  }
  if (hasKey(raw, 'distanceUnit')) {
    if (raw.distanceUnit !== 'astronomical' && raw.distanceUnit !== 'metric') {
      return { ok: false, error: 'Invalid distanceUnit preference.' };
    }
    patch.distanceUnit = raw.distanceUnit;
  }
  if (hasKey(raw, 'learningDifficulty')) {
    if (
      raw.learningDifficulty !== 'Beginner' &&
      raw.learningDifficulty !== 'Intermediate' &&
      raw.learningDifficulty !== 'Advanced'
    ) {
      return { ok: false, error: 'Invalid learningDifficulty preference.' };
    }
    patch.learningDifficulty = raw.learningDifficulty;
  }
  if (hasKey(raw, 'preferredTheme')) {
    if (raw.preferredTheme !== 'abyss-dark' && raw.preferredTheme !== 'midnight-indigo') {
      return { ok: false, error: 'Invalid preferredTheme preference.' };
    }
    patch.preferredTheme = raw.preferredTheme;
  }
  if (hasKey(raw, 'observerName')) {
    if (!isBoundedString(raw.observerName, 60, { allowEmpty: true, trim: true })) {
      return { ok: false, error: 'Observer name must be 60 characters or fewer.' };
    }
    patch.observerName = raw.observerName.trim();
  }

  return { ok: true, data: patch };
}
