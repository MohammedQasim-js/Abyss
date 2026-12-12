import { NextResponse } from 'next/server';
import { fetchNasaApod } from '@/lib/nasa/apod';

export async function GET() {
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
