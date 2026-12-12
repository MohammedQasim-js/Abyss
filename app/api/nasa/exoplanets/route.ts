import { NextRequest, NextResponse } from 'next/server';
import {
  ALLOWED_EXOPLANET_HOSTS,
  fetchNasaExoplanets,
  resolveAllowedExoplanetHost,
} from '@/lib/nasa/exoplanets';

export async function GET(req: NextRequest) {
  const hostParam = req.nextUrl.searchParams.get('host');
  if (hostParam && !resolveAllowedExoplanetHost(hostParam)) {
    return NextResponse.json(
      {
        error: `Unsupported host filter. Allowed hosts: ${ALLOWED_EXOPLANET_HOSTS.join(', ')}`,
      },
      { status: 400 }
    );
  }

  const limitParam = req.nextUrl.searchParams.get('limit');
  const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : 14;
  const limit = Number.isFinite(parsedLimit) ? parsedLimit : 14;

  const envelope = await fetchNasaExoplanets({
    host: hostParam,
    limit,
  });

  const cacheHeader =
    envelope.sourceMode === 'live' || envelope.sourceMode === 'cached'
      ? 'public, s-maxage=3600, stale-while-revalidate=7200'
      : 'public, s-maxage=120, stale-while-revalidate=300';

  return NextResponse.json(envelope, {
    headers: {
      'Cache-Control': cacheHeader,
    },
  });
}
