import { NextRequest, NextResponse } from 'next/server';
import {
  ALLOWED_EXOPLANET_HOSTS,
  fetchNasaExoplanets,
  resolveAllowedExoplanetHost,
} from '@/lib/nasa/exoplanets';
import { validateExoplanetQuery } from '@/lib/validation/nasa-query';

export async function GET(req: NextRequest) {
  const validated = validateExoplanetQuery(req.nextUrl.searchParams);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const { host: hostParam, limit } = validated.data;
  if (hostParam && !resolveAllowedExoplanetHost(hostParam)) {
    return NextResponse.json(
      {
        error: `Unsupported host filter. Allowed hosts: ${ALLOWED_EXOPLANET_HOSTS.join(', ')}`,
      },
      { status: 400 }
    );
  }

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
