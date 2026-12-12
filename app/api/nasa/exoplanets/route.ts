import { NextResponse } from 'next/server';
import { VERIFIED_EXOPLANET_FALLBACK } from '@/lib/data/celestial-catalog';
import type { ExoplanetRecord } from '@/lib/types';

interface NasaTapRow {
  pl_name: string;
  hostname: string;
  pl_orbper: number | null;
  pl_orbsmax: number | null;
  pl_rade: number | null;
  pl_bmasse: number | null;
  pl_eqt: number | null;
  sy_dist: number | null;
  discoverymethod: string | null;
  disc_year: number | null;
}

export async function GET() {
  const query = encodeURIComponent(
    "select top 12 pl_name,hostname,pl_orbper,pl_orbsmax,pl_rade,pl_bmasse,pl_eqt,sy_dist,discoverymethod,disc_year from pscomppars where hostname in ('TRAPPIST-1','Proxima Cen','Kepler-186','K2-18','51 Peg') order by hostname, pl_orbper asc"
  );
  const endpoint = `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${query}&format=json`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(endpoint, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`NASA Exoplanet Archive responded with HTTP ${res.status}`);
    }

    const rows = (await res.json()) as NasaTapRow[];
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('Empty exoplanet result set');
    }

    const records: ExoplanetRecord[] = rows.map((r) => ({
      name: r.pl_name,
      hostStar: r.hostname,
      orbitalPeriodDays: typeof r.pl_orbper === 'number' ? Number(r.pl_orbper.toFixed(4)) : 0,
      semiMajorAxisAu: typeof r.pl_orbsmax === 'number' ? Number(r.pl_orbsmax.toFixed(5)) : null,
      radiusEarth: typeof r.pl_rade === 'number' ? Number(r.pl_rade.toFixed(3)) : null,
      massEarth: typeof r.pl_bmasse === 'number' ? Number(r.pl_bmasse.toFixed(3)) : null,
      equilibriumTempK: typeof r.pl_eqt === 'number' ? Math.round(r.pl_eqt) : null,
      distanceParsecs: typeof r.sy_dist === 'number' ? Number(r.sy_dist.toFixed(2)) : null,
      discoveryMethod: r.discoverymethod ?? 'Transit',
      discoveryYear: r.disc_year ?? 2017,
    }));

    return NextResponse.json({
      sourceMode: 'live',
      sourceLabel: 'NASA Exoplanet Archive (Caltech/IPAC TAP Live)',
      records,
    });
  } catch {
    return NextResponse.json({
      sourceMode: 'curated-archive',
      sourceLabel: 'NASA Exoplanet Archive (Verified Curated Snapshot)',
      records: VERIFIED_EXOPLANET_FALLBACK,
    });
  }
}
