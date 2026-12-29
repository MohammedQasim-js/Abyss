/**
 * Returns true when a Supabase session has an explicit expiry timestamp in
 * the past. Sessions without expires_at are treated as unknown rather than
 * expired so callers do not invent an auth state.
 */
export function isExpiredSupabaseSession(
  session: { expires_at?: number | null } | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!session) return false;
  const expiresAt = session.expires_at;
  if (typeof expiresAt !== 'number' || !Number.isFinite(expiresAt) || expiresAt <= 0) {
    return false;
  }
  return expiresAt * 1000 <= nowMs;
}
