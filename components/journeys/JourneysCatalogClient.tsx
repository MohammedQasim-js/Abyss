'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Play, Route } from 'lucide-react';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { JOURNEY_COVER_IMAGES } from '@/lib/data/media-assets';
import { useAbyss } from '@/components/providers/AbyssProvider';
import type { CosmicJourney } from '@/lib/types';

export default function JourneysCatalogClient({
  journeys = COSMIC_JOURNEYS,
}: {
  journeys?: readonly CosmicJourney[];
}) {
  const { progress } = useAbyss();
  const totalStages = journeys.reduce((acc, j) => acc + j.chapters.length, 0);
  const featuredJourney = journeys.find((j) => j.featured) ?? journeys[0];
  const secondaryJourneys = journeys.filter((j) => j.id !== featuredJourney.id);

  const getJourneyCta = (
    journeyId: string,
    totalStageCount: number,
    completedCount: number
  ) => {
    const resume = progress.journeyStates[journeyId];
    if (
      progress.completedJourneyIds.includes(journeyId) ||
      completedCount === totalStageCount
    ) {
      return 'Review Journey';
    }
    if (resume && resume.currentStageIndex > 0) {
      return `Resume Stage ${resume.currentStageIndex + 1}`;
    }
    if (completedCount > 0) {
      return 'Continue Journey';
    }
    return 'Start Journey';
  };

  const featuredCompletedCount = featuredJourney.chapters.filter((ch) =>
    progress.completedChapterIds.includes(ch.id)
  ).length;
  const featuredPct = Math.round(
    (featuredCompletedCount / featuredJourney.chapters.length) * 100
  );
  const featuredCta = getJourneyCta(
    featuredJourney.id,
    featuredJourney.chapters.length,
    featuredCompletedCount
  );

  return (
    <div className="mx-auto max-w-[1320px] space-y-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/14 pb-6">
        <div>
          <p className="font-mono text-xs text-[#50C6E8]">
            Guided Astronomical Storytelling
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F5F4FF]">
            Journey Mode
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
            Experience astronomy as structured, interactive expeditions. Each stage pairs
            immersive visual storytelling with clear scientific explanations, interactive
            physics elements, and an end-of-journey quiz.
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 text-left sm:items-end sm:text-right">
          <p className="text-xs text-[#A5A7C4]">Expedition Progress</p>
          <p className="font-mono text-lg font-semibold text-[#50C6E8] tabular-nums">
            {progress.completedJourneyIds.length} / {journeys.length} journeys ·{' '}
            {progress.completedChapterIds.length} / {totalStages} stages
          </p>
        </div>
      </header>

      {/* Featured Journey Spotlight: Into the Abyss */}
      <section aria-labelledby="featured-journey-heading">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#6D4AFF]/35 bg-[#101329] lg:grid-cols-12">
          <div className="relative min-h-[260px] bg-[#090B1B] lg:col-span-6 lg:min-h-full">
            <Image
              src={JOURNEY_COVER_IMAGES[featuredJourney.imageKey]}
              alt={featuredJourney.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#101329]/20 lg:to-[#101329]" />
          </div>

          <div className="flex flex-col justify-between space-y-5 p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A5A7C4]">
                <span className="text-[#E5A952]">Featured Journey</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#50C6E8]">{featuredJourney.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{featuredJourney.durationLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{featuredJourney.chapters.length} stages</span>
              </div>

              <div>
                <h2
                  id="featured-journey-heading"
                  className="font-display text-2xl font-bold tracking-tight text-[#F5F4FF] sm:text-3xl"
                >
                  {featuredJourney.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                  {featuredJourney.overview}
                </p>
              </div>

              {/* Learning Objectives */}
              <div className="border-t border-[#A5A7C4]/12 pt-4">
                <p className="text-xs font-semibold text-[#F5F4FF]">
                  What You Will Explore ({featuredJourney.chapters.length} Interactive Stages)
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                  {featuredJourney.learningObjectives.slice(0, 4).map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8]"
                      />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Progress Bar & Primary Action */}
            <div className="space-y-4 border-t border-[#A5A7C4]/12 pt-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                  <span className="text-[#50C6E8]">
                    {featuredCompletedCount} / {featuredJourney.chapters.length} stages completed
                  </span>
                  <span className="text-[#A5A7C4]">{featuredPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#50C6E8] transition-all duration-300"
                    style={{ width: `${featuredPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[#A5A7C4]">
                  Includes {featuredJourney.quiz.length}-question final quiz
                </span>
                <Link
                  href={`/journeys/${featuredJourney.id}`}
                  data-testid="launch-featured-journey"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6D4AFF] px-5 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE] whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{featuredCta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Journey Catalogue */}
      <section aria-labelledby="all-journeys-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
          <h2
            id="all-journeys-heading"
            className="font-display text-xl font-semibold text-[#F5F4FF]"
          >
            More Guided Expeditions
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {secondaryJourneys.map((journey) => {
            const completedCount = journey.chapters.filter((ch) =>
              progress.completedChapterIds.includes(ch.id)
            ).length;
            const pct = Math.round((completedCount / journey.chapters.length) * 100);
            const isFinished =
              progress.completedJourneyIds.includes(journey.id) ||
              completedCount === journey.chapters.length;
            const ctaLabel = getJourneyCta(
              journey.id,
              journey.chapters.length,
              completedCount
            );

            return (
              <article
                key={journey.id}
                data-testid={`journey-card-${journey.id}`}
                className="flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors hover:border-[#6D4AFF]/60"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#090B1B]">
                  <Image
                    src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                    alt={journey.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/25 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A5A7C4]">
                    <span className="text-[#50C6E8]">{journey.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{journey.durationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{journey.chapters.length} stages</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F4FF]">
                    {journey.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                    {journey.overview}
                  </p>

                  <ul className="mt-4 flex-1 space-y-1.5 border-t border-[#A5A7C4]/12 pt-3 text-xs text-[#A5A7C4]">
                    {journey.learningObjectives.slice(0, 3).map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA]"
                        />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 space-y-3 border-t border-[#A5A7C4]/12 pt-4">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#50C6E8] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[#50C6E8] tabular-nums">
                        {isFinished && (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {completedCount} / {journey.chapters.length} stages
                      </span>
                      <Link
                        href={`/journeys/${journey.id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#17182B] border border-[#A5A7C4]/22 px-3.5 font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] hover:bg-[#1E2038] whitespace-nowrap"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
