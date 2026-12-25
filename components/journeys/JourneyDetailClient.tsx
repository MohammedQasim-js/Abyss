'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import JourneyPlayer from '@/components/journeys/JourneyPlayer';
import { getJourneyBySlug } from '@/lib/data/journeys';
import type { CosmicJourney } from '@/lib/types';

export default function JourneyDetailClient({
  slug,
  journey: providedJourney,
}: {
  slug: string;
  journey?: CosmicJourney;
}) {
  const journey = providedJourney ?? getJourneyBySlug(slug);
  if (!journey) return null;

  return (
    <div>
      <div className="mx-auto max-w-[1360px] px-4 pt-6 sm:px-6 lg:px-8">
        <Link
          href="/journeys"
          className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Guided Journeys</span>
        </Link>
      </div>
      <JourneyPlayer journey={journey} />
    </div>
  );
}
