const CLIENT_CACHE_TTL_MS = 5 * 60 * 1000;

interface CacheEntry {
  expiresAt: number;
  promise: Promise<unknown>;
}

const responseCache = new Map<string, CacheEntry>();

/**
 * Small in-memory client cache for public NASA JSON routes. Deduplicates
 * concurrent component requests and avoids repeat network round-trips when
 * panels remount during in-session navigation.
 */
export function fetchNasaJson<T>(
  url: string,
  options: { forceRefresh?: boolean } = {}
): Promise<T> {
  const now = Date.now();
  if (!options.forceRefresh) {
    const cached = responseCache.get(url);
    if (cached && cached.expiresAt > now) {
      return cached.promise as Promise<T>;
    }
  }

  const entry: CacheEntry = {
    expiresAt: now + CLIENT_CACHE_TTL_MS,
    promise: fetch(url).then(async (res) => {
      if (!res.ok) {
        throw new Error(`NASA request failed (${res.status})`);
      }
      return (await res.json()) as unknown;
    }),
  };
  responseCache.set(url, entry);
  entry.promise.catch(() => {
    if (responseCache.get(url) === entry) {
      responseCache.delete(url);
    }
  });
  return entry.promise as Promise<T>;
}

export function clearNasaClientCacheForTests(): void {
  responseCache.clear();
}
