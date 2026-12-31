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
  Magnetic,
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
    border: string;
    chip: string;
  }
> = {
  Beginner: {
    level: 1,
    text: 'text-[#62c7d6]',
    dot: 'bg-[#62c7d6]',
    border: 'border-[#62c7d6]/35',
    chip: 'bg-[#62c7d6]/10',
  },
  Intermediate: {
    level: 2,
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
    border: 'border-[#e3a64b]/35',
    chip: 'bg-[#e3a64b]/10',
  },
  Advanced: {
    level: 3,
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
    border: 'border-[#e3a64b]/35',
    chip: 'bg-[#e3a64b]/10',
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
              'w-1 rounded-full',
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3',
              step <= meta.level ? meta.dot : 'bg-[#96a1aa]/20'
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
  const featuredMeta = DIFFICULTY_META[featuredJourney.difficulty];

  return (
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Editorial Page Hero */}
      <header className="abyss-border-glow relative isolate overflow-hidden rounded-[4px] bg-[#070b0f] px-6 py-10 shadow-[0_50px_120px_-50px_rgba(5,_8,_11,0.95)] sm:px-10 sm:py-12 lg:px-12">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -top-16 -left-16 -z-10 h-72 w-72 rounded-full bg-[#e3a64b]/28 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-[#62c7d6]/12 blur-[100px]"
        />

        {/* Decorative orbital schematic behind hero content */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute top-1/2 -right-36 -z-10 hidden h-[560px] w-[560px] -translate-y-1/2 opacity-45 lg:block"
        >
          <circle cx="300" cy="300" r="250" fill="none" stroke="rgba(241, 233, 216,0.1)" strokeDasharray="4 8" />
          <circle cx="300" cy="300" r="180" fill="none" stroke="rgba(227, 166, 75,0.18)" strokeDasharray="2 6" />
          <circle
            cx="300"
            cy="300"
            r="112"
            fill="none"
            stroke="rgba(98, 199, 214,0.22)"
            className="abyss-instrument-spin"
            style={{ transformOrigin: '300px 300px' }}
            strokeDasharray="70 14 8 18"
          />
          <circle cx="300" cy="300" r="3.5" fill="#e3a64b" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="max-w-2xl lg:col-span-7">
            <Reveal>
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#8ad6e2] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62c7d6] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#62c7d6]" />
                </span>
                Guided Astronomical Storytelling
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="abyss-hero-title mt-6 text-[clamp(2.6rem,6vw,4.75rem)] text-[#f1e9d8]">
                Journey
                <span className="abyss-gradient-text mt-1 block pb-2">Mode.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#b8b4a6] sm:text-[15px]">
                Experience astronomy as structured, interactive expeditions. Each stage pairs
                immersive visual storytelling with clear scientific explanations, interactive
                physics elements, and an end-of-journey quiz.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.22} className="lg:col-span-5">
            <div className="abyss-neumo-inset min-w-0 rounded-[6px] px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#96a1aa] uppercase">
                  Expedition Progress
                </p>
                <span className="font-mono text-[11px] text-[#8ad6e2] tabular-nums">
                  {overallPct}%
                </span>
              </div>
              <p className="mt-2 font-mono text-base font-semibold text-[#62c7d6] tabular-nums sm:text-lg">
                {completedJourneys} / {journeys.length} journeys ·{' '}
                {completedStagesTotal} / {totalStages} stages
              </p>
              <div
                role="progressbar"
                aria-label="Overall expedition completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={overallPct}
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#070b0f] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#e3a64b] via-[#e3a64b] to-[#62c7d6] shadow-[0_0_12px_rgba(227,_166,_75,0.65)] transition-all duration-500"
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
          <article className="abyss-card abyss-card-hover abyss-border-glow group relative grid grid-cols-1 items-stretch overflow-hidden rounded-[4px] lg:grid-cols-12">
            {/* Large Editorial Cover */}
            <div className="relative min-h-[360px] overflow-hidden bg-[#0b0f14] sm:min-h-[440px] lg:col-span-7 lg:min-h-[640px]">
              <Image
                src={JOURNEY_COVER_IMAGES[featuredJourney.imageKey]}
                alt={featuredJourney.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b0f] via-[#070b0f]/45 to-transparent" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_25%_30%,rgba(227,_166,_75,0.24),transparent_65%)]"
              />
              <div
                aria-hidden="true"
                className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-25"
              />

              {/* Cover Top Pills */}
              <div className="absolute top-5 right-5 left-5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3a64b]/30 bg-[#070b0f]/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#e9c48c] uppercase backdrop-blur-md">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Featured Journey
                </span>
                <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#c9c6b8] uppercase backdrop-blur-md">
                  Expedition {String(journeys.indexOf(featuredJourney) + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Cover Bottom Editorial Title */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <DifficultyIndicator difficulty={featuredJourney.difficulty} />
                  <span className="font-mono text-[11px] text-[#96a1aa]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-[#c9c6b8]">
                    {featuredJourney.durationLabel}
                  </span>
                  <span className="font-mono text-[11px] text-[#96a1aa]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-[#c9c6b8]">
                    {featuredJourney.chapters.length} interactive stages
                  </span>
                </div>

                <h2
                  id="featured-journey-heading"
                  className="mt-3 max-w-[18ch] font-display text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.02] font-bold tracking-[-0.03em] text-[#f1e9d8] [text-shadow:0_2px_30px_rgba(5,_8,_11,0.85)]"
                >
                  {featuredJourney.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#d3ccbd] [text-shadow:0_1px_14px_rgba(5,_8,_11,0.8)] sm:text-[15px]">
                  {featuredJourney.overview}
                </p>
              </div>
            </div>

            {/* Featured Detail Panel */}
            <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#e3a64b]/16 blur-[90px]"
              />

              <div className="relative space-y-5">
                {/* Learning Objectives */}
                <div className="abyss-neumo-inset rounded-[6px] p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold text-[#f1e9d8]">
                    <BookOpen className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                    What You Will Explore
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#c9c6b8]">
                    {featuredJourney.learningObjectives.slice(0, 4).map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#62c7d6] shadow-[0_0_8px_rgba(98,_199,_214,0.7)]"
                        />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Real Chapter Preview with completion state */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#96a1aa] uppercase">
                      Expedition Stages
                    </p>
                    <span className={cn('font-mono text-[10px]', featuredMeta.text)}>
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
                              'flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] font-mono text-[9.5px] tabular-nums',
                              done
                                ? 'bg-[#62c7d6]/15 text-[#62c7d6]'
                                : 'bg-[#0b0f14]/80 text-[#96a1aa]'
                            )}
                          >
                            {done ? (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              String(ch.chapterNumber).padStart(2, '0')
                            )}
                          </span>
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate',
                              done ? 'text-[#f1e9d8]/80' : 'text-[#c9c6b8]'
                            )}
                          >
                            {ch.title}
                          </span>
                          {done && (
                            <span className="sr-only">Completed</span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Progress Bar & Primary Action */}
              <div className="relative space-y-4 border-t border-[#96a1aa]/12 pt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span className="text-[#62c7d6]">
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
                    className="h-2 w-full overflow-hidden rounded-full bg-[#0b0f14] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#e3a64b] via-[#e3a64b] to-[#62c7d6] shadow-[0_0_14px_rgba(227,_166,_75,0.65)] transition-all duration-500"
                      style={{ width: `${featuredPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#96a1aa]">
                    Includes {featuredJourney.quiz.length}-question final quiz
                  </span>
                  <Magnetic>
                    <Link
                      href={`/journeys/${featuredJourney.id}`}
                      data-testid="launch-featured-journey"
                      className="abyss-liquid inline-flex h-11 shrink-0 items-center gap-2 rounded-[4px] px-5 text-xs font-semibold whitespace-nowrap text-[#f1e9d8] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{featuredCta}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      </section>

      {/* Editorial Expedition Catalogue (alternating spreads, not a plain grid) */}
      {secondaryJourneys.length > 0 && (
        <section aria-labelledby="all-journeys-heading" className="space-y-7">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#96a1aa]/12 pb-5">
            <div className="max-w-2xl">
              <p className="abyss-eyebrow flex items-center gap-2">
                <Route className="h-3.5 w-3.5" aria-hidden="true" />
                Full Expedition Catalogue
              </p>
              <h2
                id="all-journeys-heading"
                className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold text-[#f1e9d8]"
              >
                More Guided Expeditions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#96a1aa]">
                Continue the voyage through the outer solar system and the search for habitable
                worlds — each an editorial field guide with stages, checkpoints, and a quiz.
              </p>
            </div>
            <span className="abyss-neumo-inset hidden rounded-[6px] px-4 py-3 text-right sm:block">
              <span className="block font-mono text-[10px] tracking-[0.16em] text-[#96a1aa] uppercase">
                Available
              </span>
              <span className="mt-1 block font-mono text-lg font-semibold text-[#62c7d6] tabular-nums">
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
                    className="abyss-card abyss-card-hover abyss-border-glow group relative grid grid-cols-1 items-stretch overflow-hidden rounded-[4px] lg:grid-cols-12"
                  >
                    {/* Large Editorial Cover */}
                    <div
                      className={cn(
                        'relative min-h-[260px] overflow-hidden bg-[#0b0f14] sm:min-h-[340px] lg:col-span-7',
                        imageFirst ? 'lg:order-1' : 'lg:order-2'
                      )}
                    >
                      <Image
                        src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                        alt={journey.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070b0f] via-[#070b0f]/25 to-transparent" />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_65%_at_50%_40%,rgba(98,_199,_214,0.14),transparent_70%)]"
                      />

                      <div className="absolute top-5 right-5 left-5 flex flex-wrap items-start justify-between gap-2">
                        <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#c9c6b8] uppercase backdrop-blur-md">
                          Expedition {String(expeditionNumber).padStart(2, '0')}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1.5 font-mono text-[10px] text-[#96a1aa] backdrop-blur-md">
                          {journey.chapters.length} stages
                        </span>
                      </div>

                      <div className="absolute right-6 bottom-5 left-6 flex flex-wrap items-end justify-between gap-3 sm:right-8 sm:bottom-7 sm:left-8">
                        <span
                          aria-hidden="true"
                          className="font-display text-[clamp(3.4rem,7vw,5.6rem)] leading-[0.8] font-bold tracking-[-0.04em] text-[#f1e9d8]/12"
                        >
                          {String(expeditionNumber).padStart(2, '0')}
                        </span>
                        <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1.5 font-mono text-[10px] text-[#c9c6b8] backdrop-blur-md">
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
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#e3a64b]/14 blur-[90px]"
                      />

                      <div className="relative space-y-4">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#96a1aa]">
                          <DifficultyIndicator difficulty={journey.difficulty} />
                          <span aria-hidden="true" className="text-[#96a1aa]/45">
                            ·
                          </span>
                          <span>{journey.durationLabel}</span>
                          <span aria-hidden="true" className="text-[#96a1aa]/45">
                            ·
                          </span>
                          <span>{journey.chapters.length} stages</span>
                        </div>

                        <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.15rem)] leading-[1.06] font-semibold tracking-[-0.02em] text-[#f1e9d8] transition-colors group-hover:text-[#e4d3b4]">
                          {journey.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-[#c9c6b8]">
                          {journey.overview}
                        </p>

                        {/* Learning Objectives */}
                        <ul className="space-y-1.5 border-t border-[#96a1aa]/12 pt-4 text-xs leading-relaxed text-[#96a1aa]">
                          {journey.learningObjectives.slice(0, 3).map((obj) => (
                            <li key={obj} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e3a64b] shadow-[0_0_8px_rgba(227,_166,_75,0.6)]"
                              />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Real Stage Preview List */}
                        <div className="abyss-neumo-inset rounded-[6px] p-3.5">
                          <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#8ad6e2] uppercase">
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
                                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] font-mono text-[9.5px] tabular-nums',
                                      done
                                        ? 'bg-[#62c7d6]/15 text-[#62c7d6]'
                                        : 'bg-[#0b0f14]/80 text-[#96a1aa]'
                                    )}
                                  >
                                    {done ? (
                                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    ) : (
                                      String(ch.chapterNumber).padStart(2, '0')
                                    )}
                                  </span>
                                  <span
                                    className={cn(
                                      'min-w-0 flex-1 truncate',
                                      done ? 'text-[#f1e9d8]/80' : 'text-[#c9c6b8]'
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
                      <div className="relative space-y-3 border-t border-[#96a1aa]/12 pt-4">
                        <div
                          role="progressbar"
                          aria-label={`${journey.title} completion`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={pct}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-[#0b0f14]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                        >
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-500',
                              isFinished
                                ? 'bg-gradient-to-r from-[#62c7d6] to-[#8ad6e2] shadow-[0_0_12px_rgba(98,_199,_214,0.6)]'
                                : 'bg-gradient-to-r from-[#e3a64b] via-[#e3a64b] to-[#62c7d6] shadow-[0_0_12px_rgba(227,_166,_75,0.6)]'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[#62c7d6] tabular-nums">
                            {isFinished && (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {completedCount} / {journey.chapters.length} stages
                          </span>
                          <Link
                            href={`/journeys/${journey.id}`}
                            aria-label={`${ctaLabel}: ${journey.title}`}
                            className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-1.5 rounded-[4px] px-4 font-medium whitespace-nowrap text-[#f1e9d8]"
                          >
                            <span>{ctaLabel}</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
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
