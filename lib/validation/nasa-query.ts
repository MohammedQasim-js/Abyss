import type { ValidationResult } from '@/lib/validation/core';

export const APOD_QUERY_KEYS = [] as const;
export const EXOPLANET_QUERY_KEYS = ['host', 'limit'] as const;
export const MEDIA_QUERY_KEYS = ['slug', 'lesson', 'limit'] as const;
export const MAX_EXOPLANET_LIMIT = 24;
export const MAX_MEDIA_LIMIT = 6;

function checkQueryKeys(
  params: URLSearchParams,
  allowedKeys: readonly string[]
): ValidationResult<true> {
  const allowed = new Set(allowedKeys);
  const seen = new Set<string>();

  for (const key of params.keys()) {
    if (!allowed.has(key)) {
      return { ok: false, error: 'Unsupported query parameter.' };
    }
    if (seen.has(key)) {
      return { ok: false, error: 'Duplicate query parameter.' };
    }
    seen.add(key);
  }
  for (const key of allowed) {
    if (params.getAll(key).length > 1) {
      return { ok: false, error: 'Duplicate query parameter.' };
    }
  }
  return { ok: true, data: true };
}

function parseBoundedLimit(
  raw: string | null,
  defaultValue: number,
  maxLimit: number
): ValidationResult<number> {
  if (raw === null) return { ok: true, data: defaultValue };
  if (!/^\d{1,4}$/.test(raw)) {
    return { ok: false, error: `Invalid limit parameter. Expected an integer between 1 and ${maxLimit}.` };
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > maxLimit) {
    return { ok: false, error: `Invalid limit parameter. Expected an integer between 1 and ${maxLimit}.` };
  }
  return { ok: true, data: parsed };
}

export function validateApodQuery(params: URLSearchParams): ValidationResult<Record<string, never>> {
  const keys = checkQueryKeys(params, APOD_QUERY_KEYS);
  if (!keys.ok) return keys;
  return { ok: true, data: {} };
}

export interface ValidatedExoplanetQuery {
  host: string | null;
  limit: number;
}

export function validateExoplanetQuery(
  params: URLSearchParams
): ValidationResult<ValidatedExoplanetQuery> {
  const keys = checkQueryKeys(params, EXOPLANET_QUERY_KEYS);
  if (!keys.ok) return keys;

  const rawHost = params.get('host');
  let host: string | null = null;
  if (rawHost !== null) {
    const trimmed = rawHost.trim();
    if (!trimmed || trimmed.length > 80) {
      return { ok: false, error: 'Invalid host filter parameter.' };
    }
    host = trimmed;
  }

  const limit = parseBoundedLimit(params.get('limit'), 14, MAX_EXOPLANET_LIMIT);
  if (!limit.ok) return limit;

  return { ok: true, data: { host, limit: limit.data } };
}

export interface ValidatedMediaQuery {
  slug: string | null;
  lessonId: string | null;
  limit: number;
}

export function validateMediaQuery(params: URLSearchParams): ValidationResult<ValidatedMediaQuery> {
  const keys = checkQueryKeys(params, MEDIA_QUERY_KEYS);
  if (!keys.ok) return keys;

  const rawSlug = params.get('slug');
  const rawLesson = params.get('lesson');
  if (rawSlug !== null && rawLesson !== null) {
    return { ok: false, error: 'Provide only one of ?slug= or ?lesson=.' };
  }

  let slug: string | null = null;
  if (rawSlug !== null) {
    const trimmed = rawSlug.trim();
    if (!trimmed || trimmed.length > 80) {
      return {
        ok: false,
        error: 'Provide a valid celestial object ?slug= or curriculum ?lesson= identifier.',
      };
    }
    slug = trimmed;
  }

  let lessonId: string | null = null;
  if (rawLesson !== null) {
    const trimmed = rawLesson.trim();
    if (!trimmed || trimmed.length > 80) {
      return {
        ok: false,
        error: 'Provide a valid celestial object ?slug= or curriculum ?lesson= identifier.',
      };
    }
    lessonId = trimmed;
  }

  const limit = parseBoundedLimit(params.get('limit'), 3, MAX_MEDIA_LIMIT);
  if (!limit.ok) return limit;

  return { ok: true, data: { slug, lessonId, limit: limit.data } };
}
