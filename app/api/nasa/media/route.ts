import { NextRequest, NextResponse } from 'next/server';
import { getExplorerObjectBySlug } from '@/lib/data/explorer-objects';
import { fetchNasaMediaForTarget } from '@/lib/nasa/images';
import { validateMediaQuery } from '@/lib/validation/nasa-query';

export async function GET(req: NextRequest) {
  const validated = validateMediaQuery(req.nextUrl.searchParams);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const { slug: rawSlug, lessonId: rawLesson, limit } = validated.data;

  const resolvedSlug = rawSlug
    ? getExplorerObjectBySlug(rawSlug)?.slug ?? rawSlug
    : null;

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
