import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JourneyDetailClient from '@/components/journeys/JourneyDetailClient';
import { getAllJourneySlugs } from '@/lib/data/journeys';
import { getPublicJourneyBySlug } from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const journey = await getPublicJourneyBySlug(slug);
  return { title: journey ? `${journey.title} — Journey Mode | ABYSS` : 'Journey Not Found | ABYSS' };
}

export function generateStaticParams() {
  return getAllJourneySlugs().map((slug) => ({ slug }));
}

export default async function JourneyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const journey = await getPublicJourneyBySlug(slug);
  if (!journey) {
    notFound();
  }
  return <JourneyDetailClient slug={journey.id} journey={journey} />;
}
