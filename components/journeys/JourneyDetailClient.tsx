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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(227,_166,_75,0.18),transparent_72%)]"
      />
      <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
        <Link
          href="/journeys"
          className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#96a1aa] transition-colors hover:text-[#f1e9d8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Guided Journeys</span>
          <span aria-hidden="true" className="text-[#96a1aa]/50">
            ·
          </span>
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#8ad6e2] uppercase">
            Journey Mode
          </span>
        </Link>
      </div>
      <JourneyPlayer journey={journey} />
    </div>
  );
}
