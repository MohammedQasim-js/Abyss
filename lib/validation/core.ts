export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function hasOnlyKeys(
  record: Record<string, unknown>,
  allowedKeys: readonly string[]
): boolean {
  const allowed = new Set(allowedKeys);
  return Object.keys(record).every((key) => allowed.has(key));
}

export function hasKey(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;
const FORBIDDEN_RECORD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isValidIdString(
  value: unknown,
  maxLength: number
): value is string {
  if (typeof value !== 'string') return false;
  if (CONTROL_CHAR_PATTERN.test(value)) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return false;
  return true;
}

export function isValidRecordKey(value: string, maxLength = 120): boolean {
  if (!value || value.length > maxLength) return false;
  if (FORBIDDEN_RECORD_KEYS.has(value)) return false;
  if (value.trim() !== value) return false;
  return !CONTROL_CHAR_PATTERN.test(value);
}

export function isValidTimestampString(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length < 10 || value.length > 64) return false;
  if (CONTROL_CHAR_PATTERN.test(value)) return false;
  return Number.isFinite(Date.parse(value));
}

export function isIntegerInRange(
  value: unknown,
  min: number,
  max: number
): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

export function isBoundedString(
  value: unknown,
  maxLength: number,
  options?: { allowEmpty?: boolean; trim?: boolean }
): value is string {
  if (typeof value !== 'string') return false;
  const candidate = options?.trim ? value.trim() : value;
  if (!options?.allowEmpty && !candidate.trim()) return false;
  if (candidate.length > maxLength) return false;
  return !CONTROL_CHAR_PATTERN.test(candidate);
}
