import { NextRequest, NextResponse } from 'next/server';
import { getExplorerObjectBySlug } from '@/lib/data/explorer-objects';
import { fetchNasaMediaForTarget } from '@/lib/nasa/images';

export async function GET(req: NextRequest) {
  const rawSlug = req.nextUrl.searchParams.get('slug');
  const rawLesson = req.nextUrl.searchParams.get('lesson');
  const rawLimit = req.nextUrl.searchParams.get('limit');

  const resolvedSlug = rawSlug
    ? getExplorerObjectBySlug(rawSlug)?.slug ?? rawSlug
    : null;
  const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : 3;
  const limit = Number.isFinite(parsedLimit) ? parsedLimit : 3;

  const envelope = await fetchNasaMediaForTarget({
    slug: resolvedSlug,
    lessonId: rawLesson,
    limit,
  });

  if (!envelope) {
    return NextResponse.json(
      {
        error:
          'Provide a valid celestial object ?slug= or curriculum ?lesson= identifier.',
      },
      { status: 400 }
    );
  }

  const cacheHeader =
    envelope.sourceMode === 'live' || envelope.sourceMode === 'cached'
      ? 'public, s-maxage=43200, stale-while-revalidate=86400'
      : 'public, s-maxage=120, stale-while-revalidate=300';

  return NextResponse.json(envelope, {
    headers: {
      'Cache-Control': cacheHeader,
    },
  });
}
