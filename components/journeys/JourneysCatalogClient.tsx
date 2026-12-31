'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Play,
  Route,
  Sparkles,
} from 'lucide-react';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { JOURNEY_COVER_IMAGES } from '@/lib/data/media-assets';
import { useAbyss } from '@/components/providers/AbyssProvider';
import type { CosmicJourney, LearningDifficulty } from '@/lib/types';
import {
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

const DIFFICULTY_META: Record<
  LearningDifficulty,
  {
    level: number;
    text: string;
    dot: string;
  }
> = {
  Beginner: {
    level: 1,
    text: 'text-[#8ad6e2]',
    dot: 'bg-[#62c7d6]',
  },
  Intermediate: {
    level: 2,
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
  },
  Advanced: {
    level: 3,
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
  },
};

function DifficultyIndicator({
  difficulty,
  className,
}: {
  difficulty: LearningDifficulty;
  className?: string;
}) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      aria-label={`Difficulty: ${difficulty}`}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn(
              'w-1',
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3',
              step <= meta.level ? meta.dot : 'bg-[#96a1aa]/25'
            )}
          />
        ))}
      </span>
      <span className={cn('font-mono text-[11px] font-medium tracking-[0.06em]', meta.text)}>
        {difficulty}
      </span>
    </span>
  );
}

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

  const completedJourneys = journeys.filter((j) =>
    progress.completedJourneyIds.includes(j.id)
  ).length;
  const completedStagesTotal = journeys.reduce(
    (acc, j) =>
      acc +
      j.chapters.filter((ch) => progress.completedChapterIds.includes(ch.id)).length,
    0
  );
  const overallPct =
    totalStages > 0 ? Math.round((completedStagesTotal / totalStages) * 100) : 0;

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
    <div className="mx-auto max-w-[1360px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Editorial Page Hero */}
      <header className="relative isolate overflow-hidden rounded-[4px] border border-[#f1e9d8]/12 bg-[#0b1015] px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute top-1/2 -right-40 -z-10 hidden h-[560px] w-[560px] -translate-y-1/2 opacity-40 lg:block"
        >
          <circle cx="300" cy="300" r="250" fill="none" stroke="rgba(241, 233, 216,0.12)" strokeDasharray="4 8" />
          <circle cx="300" cy="300" r="180" fill="none" stroke="rgba(227, 166, 75,0.22)" strokeDasharray="2 6" />
          <circle
            cx="300"
            cy="300"
            r="112"
            fill="none"
            stroke="rgba(98, 199, 214,0.28)"
            strokeDasharray="70 14 8 18"
          />
          <circle cx="300" cy="300" r="3.5" fill="#e3a64b" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="max-w-2xl lg:col-span-7">
            <Reveal>
              <p className="atlas-kicker inline-flex items-center gap-2.5 !text-[#8ad6e2]">
                <span className="h-1.5 w-1.5 bg-[#62c7d6]" aria-hidden="true" />
                Guided Astronomical Storytelling
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-5 font-display text-[clamp(2.8rem,6.2vw,5rem)] leading-[0.95] font-normal tracking-[-0.025em] text-[#f1e9d8]">
                Journey Mode.
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#c9c6b8] sm:text-[15px]">
                Experience astronomy as structured, interactive expeditions. Each stage pairs
                immersive visual storytelling with clear scientific explanations, interactive
                physics elements, and an end-of-journey quiz.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.22} className="lg:col-span-5">
            <div className="min-w-0 rounded-[2px] border border-[#f1e9d8]/12 bg-[#070b0f] px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="atlas-kicker">Expedition Progress</p>
                <span className="font-mono text-[11px] text-[#8ad6e2] tabular-nums">
                  {overallPct}%
                </span>
              </div>
              <p className="mt-2 font-mono text-base font-semibold text-[#8ad6e2] tabular-nums sm:text-lg">
                {completedJourneys} / {journeys.length} journeys ·{' '}
                {completedStagesTotal} / {totalStages} stages
              </p>
              <div
                role="progressbar"
                aria-label="Overall expedition completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={overallPct}
                className="mt-3 h-1.5 w-full overflow-hidden rounded-[2px] bg-[#0b1015] ring-1 ring-[#f1e9d8]/10 ring-inset"
              >
                <div
                  className="h-full rounded-[2px] bg-[#e3a64b] transition-[width] duration-500"
                  style={{ width: `${Math.max(overallPct > 0 ? 6 : 0, overallPct)}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#96a1aa]">
                Progress is saved locally as you complete stages and quizzes.
              </p>
            </div>
          </Reveal>
        </div>
      </header>

      {/* Featured Journey Spotlight: Full Editorial Cover */}
      <section aria-labelledby="featured-journey-heading">
        <Reveal>
          <article className="atlas-panel group relative grid grid-cols-1 items-stretch overflow-hidden lg:grid-cols-12">
            {/* Large Editorial Cover */}
            <div className="relative min-h-[520px] overflow-hidden border-b border-[#f1e9d8]/12 bg-[#0b0f14] sm:min-h-[460px] lg:col-span-7 lg:min-h-[640px] lg:border-r lg:border-b-0">
              <Image
                src={JOURNEY_COVER_IMAGES[featuredJourney.imageKey]}
                alt={featuredJourney.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b0f] via-[#070b0f]/45 to-transparent" />

              {/* Cover Top Pills */}
              <div className="absolute top-5 right-5 left-5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#e3a64b]/40 bg-[#070b0f]/85 px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-[#e9c48c] uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Featured Journey
                </span>
                <span className="rounded-[2px] border border-[#f1e9d8]/20 bg-[#070b0f]/85 px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-[#c9c6b8] uppercase">
                  Expedition {String(journeys.indexOf(featuredJourney) + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Cover Bottom Editorial Title */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
                <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[2px] border border-[#f1e9d8]/15 bg-[#070b0f]/90 px-3 py-1.5">
                  <DifficultyIndicator difficulty={featuredJourney.difficulty} />
                  <span className="font-mono text-[11px] text-[#96a1aa]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-[#e4dfd0]">
                    {featuredJourney.durationLabel}
                  </span>
                  <span className="font-mono text-[11px] text-[#96a1aa]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-[#e4dfd0]">
                    {featuredJourney.chapters.length} interactive stages
                  </span>
                </div>

                <h2
                  id="featured-journey-heading"
                  className="mt-3 max-w-[18ch] font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.0] font-normal tracking-[-0.03em] text-[#f1e9d8]"
                >
                  {featuredJourney.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#d3ccbd] sm:text-[15px]">
                  {featuredJourney.overview}
                </p>
              </div>
            </div>

            {/* Featured Detail Panel */}
            <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-9">
              <div className="space-y-5">
                {/* Learning Objectives */}
                <div className="rounded-[2px] border border-[#f1e9d8]/10 bg-[#070b0f] p-4">
                  <p className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-[#f1e9d8] uppercase">
                    <BookOpen className="h-3.5 w-3.5 text-[#8ad6e2]" aria-hidden="true" />
                    What You Will Explore
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#c9c6b8]">
                    {featuredJourney.learningObjectives.slice(0, 4).map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#62c7d6]"
                        />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Real Chapter Preview with completion state */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="atlas-kicker">Expedition Stages</p>
                    <span className="font-mono text-[11px] text-[#96a1aa]">
                      {featuredJourney.difficulty}
                    </span>
                  </div>
                  <ol className="mt-2.5 space-y-1.5">
                    {featuredJourney.chapters.map((ch) => {
                      const done = progress.completedChapterIds.includes(ch.id);
                      return (
                        <li key={ch.id} className="flex items-center gap-2.5 text-xs">
                          <span
                            className={cn(
                              'flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] font-mono text-[11px] tabular-nums',
                              done
                                ? 'bg-[#62c7d6]/15 text-[#8ad6e2]'
                                : 'bg-[#0b1015] text-[#96a1aa]'
                            )}
                          >
                            {done ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              String(ch.chapterNumber).padStart(2, '0')
                            )}
                          </span>
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate',
                              done ? 'text-[#f1e9d8]/85' : 'text-[#c9c6b8]'
                            )}
                          >
                            {ch.title}
                          </span>
                          {done && <span className="sr-only">Completed</span>}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Progress Bar & Primary Action */}
              <div className="space-y-4 border-t border-[#f1e9d8]/10 pt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                    <span className="text-[#8ad6e2]">
                      {featuredCompletedCount} / {featuredJourney.chapters.length} stages completed
                    </span>
                    <span className="text-[#96a1aa]">{featuredPct}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${featuredJourney.title} completion`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={featuredPct}
                    className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#070b0f] ring-1 ring-[#f1e9d8]/10 ring-inset"
                  >
                    <div
                      className="h-full rounded-[2px] bg-[#e3a64b] transition-[width] duration-500"
                      style={{ width: `${featuredPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#96a1aa]">
                    Includes {featuredJourney.quiz.length}-question final quiz
                  </span>
                  <Link
                    href={`/journeys/${featuredJourney.id}`}
                    data-testid="launch-featured-journey"
                    className="atlas-cta min-h-11 shrink-0 !px-5 !text-xs"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{featuredCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      </section>

      {/* Editorial Expedition Catalogue */}
      {secondaryJourneys.length > 0 && (
        <section aria-labelledby="all-journeys-heading" className="space-y-7">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f1e9d8]/12 pb-5">
            <div className="max-w-2xl">
              <p className="atlas-kicker flex items-center gap-2">
                <Route className="h-3.5 w-3.5" aria-hidden="true" />
                Full Expedition Catalogue
              </p>
              <h2
                id="all-journeys-heading"
                className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.06] font-normal tracking-[-0.015em] text-[#f1e9d8]"
              >
                More Guided Expeditions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#96a1aa]">
                Continue the voyage through the outer solar system and the search for habitable
                worlds — each an editorial field guide with stages, checkpoints, and a quiz.
              </p>
            </div>
            <span className="hidden rounded-[2px] border border-[#f1e9d8]/12 bg-[#0b1015] px-4 py-3 text-right sm:block">
              <span className="atlas-kicker block">Available</span>
              <span className="mt-1 block font-mono text-lg font-semibold text-[#8ad6e2] tabular-nums">
                {secondaryJourneys.length}
              </span>
            </span>
          </Reveal>

          <Stagger className="space-y-7 lg:space-y-10" delay={0.04}>
            {secondaryJourneys.map((journey, idx) => {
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
              const imageFirst = idx % 2 === 0;
              const expeditionNumber =
                journeys.findIndex((j) => j.id === journey.id) + 1;

              return (
                <StaggerItem key={journey.id}>
                  <article
                    data-testid={`journey-card-${journey.id}`}
                    className="atlas-panel group relative grid grid-cols-1 items-stretch overflow-hidden lg:grid-cols-12"
                  >
                    {/* Large Editorial Cover */}
                    <div
                      className={cn(
                        'relative min-h-[260px] overflow-hidden border-b border-[#f1e9d8]/12 bg-[#0b0f14] sm:min-h-[340px] lg:col-span-7',
                        imageFirst
                          ? 'lg:order-1 lg:border-r lg:border-b-0'
                          : 'lg:order-2 lg:border-l lg:border-b-0'
                      )}
                    >
                      <Image
                        src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                        alt={journey.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070b0f] via-[#070b0f]/25 to-transparent" />

                      <div className="absolute top-5 right-5 left-5 flex flex-wrap items-start justify-between gap-2">
                        <span className="rounded-[2px] border border-[#f1e9d8]/20 bg-[#070b0f]/85 px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-[#c9c6b8] uppercase">
                          Expedition {String(expeditionNumber).padStart(2, '0')}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#f1e9d8]/20 bg-[#070b0f]/85 px-3 py-1.5 font-mono text-[11px] text-[#c9c6b8]">
                          {journey.chapters.length} stages
                        </span>
                      </div>

                      <div className="absolute right-6 bottom-5 left-6 flex flex-wrap items-end justify-between gap-3 sm:right-8 sm:bottom-7 sm:left-8">
                        <span
                          aria-hidden="true"
                          className="font-mono text-[clamp(2.6rem,5vw,4rem)] leading-[0.8] font-semibold tracking-[-0.04em] text-[#f1e9d8]/20 tabular-nums"
                        >
                          {String(expeditionNumber).padStart(2, '0')}
                        </span>
                        <span className="mb-1 inline-flex items-center gap-1.5 rounded-[2px] border border-[#f1e9d8]/20 bg-[#070b0f]/85 px-3 py-1.5 font-mono text-[11px] text-[#c9c6b8]">
                          {journey.durationLabel}
                        </span>
                      </div>
                    </div>

                    {/* Editorial Content Panel */}
                    <div
                      className={cn(
                        'relative flex min-w-0 flex-col justify-between gap-5 p-6 sm:p-8 lg:col-span-5',
                        imageFirst ? 'lg:order-2' : 'lg:order-1'
                      )}
                    >
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#96a1aa]">
                          <DifficultyIndicator difficulty={journey.difficulty} />
                          <span aria-hidden="true" className="text-[#96a1aa]/60">
                            ·
                          </span>
                          <span>{journey.durationLabel}</span>
                          <span aria-hidden="true" className="text-[#96a1aa]/60">
                            ·
                          </span>
                          <span>{journey.chapters.length} stages</span>
                        </div>

                        <h3 className="font-display text-[clamp(1.8rem,2.8vw,2.35rem)] leading-[1.04] font-normal tracking-[-0.02em] text-[#f1e9d8]">
                          {journey.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-[#c9c6b8]">
                          {journey.overview}
                        </p>

                        {/* Learning Objectives */}
                        <ul className="space-y-1.5 border-t border-[#f1e9d8]/10 pt-4 text-xs leading-relaxed text-[#96a1aa]">
                          {journey.learningObjectives.slice(0, 3).map((obj) => (
                            <li key={obj} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#e3a64b]"
                              />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Real Stage Preview List */}
                        <div className="rounded-[2px] border border-[#f1e9d8]/10 bg-[#070b0f] p-3.5">
                          <p className="atlas-kicker flex items-center gap-1.5 !text-[#8ad6e2]">
                            <Compass className="h-3 w-3" aria-hidden="true" />
                            Stages in this expedition
                          </p>
                          <ol className="mt-2.5 space-y-1.5">
                            {journey.chapters.map((ch) => {
                              const done = progress.completedChapterIds.includes(ch.id);
                              return (
                                <li key={ch.id} className="flex items-center gap-2.5 text-xs">
                                  <span
                                    className={cn(
                                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] font-mono text-[11px] tabular-nums',
                                      done
                                        ? 'bg-[#62c7d6]/15 text-[#8ad6e2]'
                                        : 'bg-[#0b1015] text-[#96a1aa]'
                                    )}
                                  >
                                    {done ? (
                                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    ) : (
                                      String(ch.chapterNumber).padStart(2, '0')
                                    )}
                                  </span>
                                  <span
                                    className={cn(
                                      'min-w-0 flex-1 truncate',
                                      done ? 'text-[#f1e9d8]/85' : 'text-[#c9c6b8]'
                                    )}
                                  >
                                    {ch.title}
                                  </span>
                                  {done && <span className="sr-only">Completed</span>}
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      </div>

                      {/* Progress & CTA */}
                      <div className="space-y-3 border-t border-[#f1e9d8]/10 pt-4">
                        <div
                          role="progressbar"
                          aria-label={`${journey.title} completion`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={pct}
                          className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#070b0f] ring-1 ring-[#f1e9d8]/10 ring-inset"
                        >
                          <div
                            className={cn(
                              'h-full rounded-[2px] transition-[width] duration-500',
                              isFinished ? 'bg-[#62c7d6]' : 'bg-[#e3a64b]'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8ad6e2] tabular-nums">
                            {isFinished && (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {completedCount} / {journey.chapters.length} stages
                          </span>
                          <Link
                            href={`/journeys/${journey.id}`}
                            aria-label={`${ctaLabel}: ${journey.title}`}
                            className="atlas-cta atlas-cta-outline min-h-10 !px-4 !text-xs"
                          >
                            <span>{ctaLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      )}
    </div>
  );
}
