import type { Metadata } from 'next';
import JourneysCatalogClient from '@/components/journeys/JourneysCatalogClient';
import { getPublicJourneys } from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Journey Mode — ABYSS',
};

export default async function JourneysIndexPage() {
  const journeys = await getPublicJourneys();
  return <JourneysCatalogClient journeys={journeys} />;
}
