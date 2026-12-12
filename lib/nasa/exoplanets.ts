import { VERIFIED_EXOPLANET_FALLBACK } from '@/lib/data/celestial-catalog';
import {
  dedupeByKey,
  getFreshCacheEntry,
  getStaleCacheEntry,
  sanitizeTextField,
  setCacheEntry,
  type NasaDataSourceMode,
} from '@/lib/nasa/cache';
import type { ExoplanetRecord } from '@/lib/types';

export const NASA_EXOPLANET_TAP_ENDPOINT =
  'https://exoplanetarchive.ipac.caltech.edu/TAP/sync';
export const NASA_EXOPLANET_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
export const NASA_EXOPLANET_TIMEOUT_MS = 4000;

export const ALLOWED_EXOPLANET_HOSTS = [
  'TRAPPIST-1',
  'Proxima Cen',
  'Kepler-186',
  'K2-18',
  '51 Peg',
] as const;

export type AllowedExoplanetHost = (typeof ALLOWED_EXOPLANET_HOSTS)[number];

export interface NasaTapRow {
  pl_name?: unknown;
  hostname?: unknown;
  pl_orbper?: unknown;
  pl_orbsmax?: unknown;
  pl_rade?: unknown;
  pl_bmasse?: unknown;
  pl_eqt?: unknown;
  sy_dist?: unknown;
  discoverymethod?: unknown;
  disc_year?: unknown;
  disc_facility?: unknown;
  st_spectype?: unknown;
  st_teff?: unknown;
}

export interface NasaExoplanetResponseEnvelope {
  sourceName: string;
  sourceUrl: string;
  sourceMode: NasaDataSourceMode;
  sourceLabel: string;
  dataKind: 'observed';
  hostFilter: AllowedExoplanetHost | null;
  retrievedAt: string;
  recordCount: number;
  records: ExoplanetRecord[];
  note: string;
}

function finiteNumber(value: unknown, decimals: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function resolveAllowedExoplanetHost(
  rawHost: string | null | undefined
): AllowedExoplanetHost | null {
  if (!rawHost) return null;
  const trimmed = rawHost.trim().toLowerCase();
  return (
    ALLOWED_EXOPLANET_HOSTS.find((host) => host.toLowerCase() === trimmed) ?? null
  );
}

export function normalizeExoplanetTapRows(rows: unknown): ExoplanetRecord[] {
  if (!Array.isArray(rows)) return [];

  const normalized: ExoplanetRecord[] = [];
  for (const item of rows) {
    if (!item || typeof item !== 'object') continue;
    const row = item as NasaTapRow;
    const name = sanitizeTextField(row.pl_name, '', 80);
    const hostStar = sanitizeTextField(row.hostname, '', 80);
    if (!name || !hostStar) continue;

    const orbitalPeriodDays = finiteNumber(row.pl_orbper, 4);
    if (orbitalPeriodDays === null || orbitalPeriodDays <= 0) {
      continue;
    }

    const discYear =
      typeof row.disc_year === 'number' &&
      Number.isInteger(row.disc_year) &&
      row.disc_year >= 1988 &&
      row.disc_year <= 2100
        ? row.disc_year
        : 2017;

    normalized.push({
      name,
      hostStar,
      orbitalPeriodDays,
      semiMajorAxisAu: finiteNumber(row.pl_orbsmax, 5),
      radiusEarth: finiteNumber(row.pl_rade, 3),
      massEarth: finiteNumber(row.pl_bmasse, 3),
      equilibriumTempK:
        typeof row.pl_eqt === 'number' && Number.isFinite(row.pl_eqt)
          ? Math.round(row.pl_eqt)
          : null,
      distanceParsecs: finiteNumber(row.sy_dist, 2),
      discoveryMethod: sanitizeTextField(row.discoverymethod, 'Transit', 60),
      discoveryYear: discYear,
      discoveryFacility: sanitizeTextField(row.disc_facility, '', 120) || null,
      stellarType: sanitizeTextField(row.st_spectype, '', 40) || null,
      stellarTempK:
        typeof row.st_teff === 'number' && Number.isFinite(row.st_teff)
          ? Math.round(row.st_teff)
          : null,
    });
  }

  return dedupeByKey(normalized, (r) => r.name);
}

export async function fetchNasaExoplanets(
  options: {
    host?: string | null;
    limit?: number;
    fetcher?: typeof fetch;
    nowMs?: number;
  } = {}
): Promise<NasaExoplanetResponseEnvelope> {
  const nowMs = options.nowMs ?? Date.now();
  const hostFilter = resolveAllowedExoplanetHost(options.host);
  const limit = Math.min(24, Math.max(4, options.limit ?? 14));
  const cacheKey = `nasa-exo:${hostFilter ?? 'all'}:${limit}`;

  const fresh = getFreshCacheEntry<ExoplanetRecord[]>(cacheKey, nowMs);
  if (fresh) {
    return {
      sourceName: 'NASA Exoplanet Archive (Caltech/IPAC TAP)',
      sourceUrl: 'https://exoplanetarchive.ipac.caltech.edu/',
      sourceMode: 'cached',
      sourceLabel: 'NASA Exoplanet Archive (Server-Cached Live TAP Snapshot)',
      dataKind: 'observed',
      hostFilter,
      retrievedAt: fresh.retrievedAt,
      recordCount: fresh.value.length,
      records: fresh.value,
      note: 'Peer-reviewed planetary & host-star parameters cached from the Caltech/IPAC PSCompPars table.',
    };
  }

  const hostClause = hostFilter
    ? `hostname = '${hostFilter}'`
    : `hostname in (${ALLOWED_EXOPLANET_HOSTS.map((h) => `'${h}'`).join(',')})`;

  const adql = `select top ${limit} pl_name,hostname,pl_orbper,pl_orbsmax,pl_rade,pl_bmasse,pl_eqt,sy_dist,discoverymethod,disc_year,disc_facility,st_spectype,st_teff from pscomppars where ${hostClause} order by hostname, pl_orbper asc`;
  const endpoint = `${NASA_EXOPLANET_TAP_ENDPOINT}?query=${encodeURIComponent(adql)}&format=json`;
  const fetcher = options.fetcher ?? fetch;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), NASA_EXOPLANET_TIMEOUT_MS);
    const res = await fetcher(endpoint, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`NASA Exoplanet Archive HTTP ${res.status}`);
    }

    const rawRows = (await res.json()) as unknown;
    const records = normalizeExoplanetTapRows(rawRows);
    if (records.length === 0) {
      throw new Error('NASA Exoplanet Archive returned no valid records');
    }

    const retrievedAt = new Date(nowMs).toISOString();
    setCacheEntry(cacheKey, records, NASA_EXOPLANET_CACHE_TTL_MS, retrievedAt, nowMs);

    return {
      sourceName: 'NASA Exoplanet Archive (Caltech/IPAC TAP)',
      sourceUrl: 'https://exoplanetarchive.ipac.caltech.edu/',
      sourceMode: 'live',
      sourceLabel: 'NASA Exoplanet Archive (Caltech/IPAC TAP Live)',
      dataKind: 'observed',
      hostFilter,
      retrievedAt,
      recordCount: records.length,
      records,
      note: 'Confirmed planetary radii, masses, orbital periods, and equilibrium estimates from PSCompPars.',
    };
  } catch {
    const stale = getStaleCacheEntry<ExoplanetRecord[]>(cacheKey);
    if (stale) {
      return {
        sourceName: 'NASA Exoplanet Archive (Caltech/IPAC TAP)',
        sourceUrl: 'https://exoplanetarchive.ipac.caltech.edu/',
        sourceMode: 'cached',
        sourceLabel: 'NASA Exoplanet Archive (Cached Previous Live Snapshot)',
        dataKind: 'observed',
        hostFilter,
        retrievedAt: stale.retrievedAt,
        recordCount: stale.value.length,
        records: stale.value,
        note: 'Live Caltech/IPAC TAP service timed out or failed; showing last cached validated live query.',
      };
    }

    const fallbackRecords = dedupeByKey(
      hostFilter
        ? VERIFIED_EXOPLANET_FALLBACK.filter((r) => r.hostStar === hostFilter)
        : VERIFIED_EXOPLANET_FALLBACK,
      (r) => r.name
    );

    return {
      sourceName: 'NASA Exoplanet Archive (Caltech/IPAC TAP)',
      sourceUrl: 'https://exoplanetarchive.ipac.caltech.edu/',
      sourceMode: 'curated-archive',
      sourceLabel: 'NASA Exoplanet Archive (Verified Curated Snapshot)',
      dataKind: 'observed',
      hostFilter,
      retrievedAt: new Date(nowMs).toISOString(),
      recordCount: fallbackRecords.length,
      records: fallbackRecords,
      note: 'Live Caltech/IPAC query unavailable; displaying bundled peer-reviewed NASA Exoplanet Archive measurements.',
    };
  }
}
