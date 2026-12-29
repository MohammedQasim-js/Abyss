import { NextRequest, NextResponse } from 'next/server';
import { fetchNasaApod } from '@/lib/nasa/apod';
import { validateApodQuery } from '@/lib/validation/nasa-query';

export async function GET(req: NextRequest) {
  const validated = validateApodQuery(req.nextUrl.searchParams);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const envelope = await fetchNasaApod();

  const cacheHeader =
    envelope.sourceMode === 'live' || envelope.sourceMode === 'cached'
      ? 'public, s-maxage=21600, stale-while-revalidate=43200'
      : 'public, s-maxage=60, stale-while-revalidate=180';

  return NextResponse.json(envelope, {
    headers: {
      'Cache-Control': cacheHeader,
    },
  });
}
