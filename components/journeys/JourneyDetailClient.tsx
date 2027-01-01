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
    <div className="relative isolate">
      <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
        <Link
          href="/journeys"
          className="atlas-link min-h-10 font-sans text-xs tracking-normal normal-case"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Guided Journeys</span>
          <span aria-hidden="true" className="text-[#96a1aa]/60">
            ·
          </span>
          <span className="font-mono text-[11px] tracking-[0.12em] text-[#8ad6e2] uppercase">
            Journey Mode
          </span>
        </Link>
      </div>
      <JourneyPlayer journey={journey} />
    </div>
  );
}
