export type NasaDataSourceMode = 'live' | 'cached' | 'curated-fallback' | 'curated-archive';

interface MemoryCacheEntry<T> {
  value: T;
  retrievedAt: string;
  expiresAtMs: number;
}

const serverMemoryCache = new Map<string, MemoryCacheEntry<unknown>>();

export function getFreshCacheEntry<T>(
  key: string,
  nowMs: number = Date.now()
): MemoryCacheEntry<T> | null {
  const hit = serverMemoryCache.get(key) as MemoryCacheEntry<T> | undefined;
  if (!hit) return null;
  if (nowMs <= hit.expiresAtMs) {
    return hit;
  }
  return null;
}

export function getStaleCacheEntry<T>(key: string): MemoryCacheEntry<T> | null {
  const hit = serverMemoryCache.get(key) as MemoryCacheEntry<T> | undefined;
  return hit ?? null;
}

export function setCacheEntry<T>(
  key: string,
  value: T,
  ttlMs: number,
  retrievedAt: string = new Date().toISOString(),
  nowMs: number = Date.now()
): MemoryCacheEntry<T> {
  const entry: MemoryCacheEntry<T> = {
    value,
    retrievedAt,
    expiresAtMs: nowMs + Math.max(1_000, ttlMs),
  };
  serverMemoryCache.set(key, entry);
  return entry;
}

export function clearNasaCacheForTests(): void {
  serverMemoryCache.clear();
}

export function sanitizeSafeHttpUrl(
  rawUrl: unknown,
  allowedSuffixes?: readonly string[]
): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  // Upgrade legacy http NASA domains if encountered cleanly; reject other insecure protocols
  if (parsed.protocol === 'http:' && parsed.hostname.endsWith('.nasa.gov')) {
    parsed.protocol = 'https:';
  }
  if (parsed.protocol !== 'https:') {
    return null;
  }
  if (parsed.username || parsed.password || parsed.port) {
    return null;
  }

  if (allowedSuffixes && allowedSuffixes.length > 0) {
    const host = parsed.hostname.toLowerCase();
    const matched = allowedSuffixes.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`)
    );
    if (!matched) return null;
  }

  return parsed.toString();
}

export function sanitizeTextField(raw: unknown, fallback = '', maxLen = 1200): string {
  if (typeof raw !== 'string') return fallback;
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  if (!collapsed) return fallback;
  return collapsed.length > maxLen ? `${collapsed.slice(0, maxLen - 1).trimEnd()}…` : collapsed;
}

export function dedupeByKey<T>(
  items: readonly T[],
  getKey: (item: T) => string
): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of items) {
    const key = getKey(item).trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}
