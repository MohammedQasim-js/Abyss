'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Play, Route } from 'lucide-react';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { JOURNEY_COVER_IMAGES } from '@/lib/data/media-assets';
import { useAbyss } from '@/components/providers/AbyssProvider';
import type { CosmicJourney } from '@/lib/types';
import {
  Magnetic,
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';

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
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Editorial Page Hero */}
      <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] px-6 py-10 shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)] sm:px-10 sm:py-12 lg:px-12">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -top-16 -left-16 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/28 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
        />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl">
            <Reveal>
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                Guided Astronomical Storytelling
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="abyss-hero-title mt-6 text-[clamp(2.6rem,6vw,4.75rem)] text-[#F5F4FF]">
                Journey
                <span className="abyss-gradient-text mt-1 block pb-2">Mode.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B9BBD4] sm:text-[15px]">
                Experience astronomy as structured, interactive expeditions. Each stage pairs
                immersive visual storytelling with clear scientific explanations, interactive
                physics elements, and an end-of-journey quiz.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.22}>
            <div className="abyss-neumo-inset min-w-[240px] rounded-2xl px-5 py-4">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#A5A7C4] uppercase">
                Expedition Progress
              </p>
              <p className="mt-2 font-mono text-lg font-semibold text-[#50C6E8] tabular-nums">
                {progress.completedJourneyIds.length} / {journeys.length} journeys ·{' '}
                {progress.completedChapterIds.length} / {totalStages} stages
              </p>
            </div>
          </Reveal>
        </div>
      </header>

      {/* Featured Journey Spotlight: Into the Abyss */}
      <section aria-labelledby="featured-journey-heading">
        <Reveal>
          <div className="abyss-card abyss-card-hover abyss-border-glow group relative grid grid-cols-1 items-stretch overflow-hidden rounded-[30px] lg:grid-cols-12">
            <div className="relative min-h-[260px] overflow-hidden bg-[#090B1B] lg:col-span-6 lg:min-h-full">
              <Image
                src={JOURNEY_COVER_IMAGES[featuredJourney.imageKey]}
                alt={featuredJourney.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#101329]/20 lg:to-[#101329]" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_25%_35%,rgba(109,74,255,0.22),transparent_65%)]"
              />
              <span className="absolute top-5 left-5 rounded-full border border-white/12 bg-[#070A1A]/65 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F0C377] uppercase backdrop-blur-md">
                Featured Journey
              </span>
            </div>

            <div className="relative flex flex-col justify-between space-y-5 p-6 sm:p-8 lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/16 blur-[90px]"
              />
              <div className="relative space-y-4">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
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
                    className="font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.08] font-bold tracking-[-0.025em] text-[#F5F4FF]"
                  >
                    {featuredJourney.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#A5A7C4]">
                    {featuredJourney.overview}
                  </p>
                </div>

                {/* Learning Objectives */}
                <div className="abyss-neumo-inset rounded-2xl p-4">
                  <p className="text-xs font-semibold text-[#F5F4FF]">
                    What You Will Explore ({featuredJourney.chapters.length} Interactive Stages)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                    {featuredJourney.learningObjectives.slice(0, 4).map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8] shadow-[0_0_8px_rgba(80,198,232,0.7)]"
                        />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Progress Bar & Primary Action */}
              <div className="relative space-y-4 border-t border-[#A5A7C4]/12 pt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span className="text-[#50C6E8]">
                      {featuredCompletedCount} / {featuredJourney.chapters.length} stages completed
                    </span>
                    <span className="text-[#A5A7C4]">{featuredPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_14px_rgba(109,74,255,0.65)] transition-all duration-500"
                      style={{ width: `${featuredPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#A5A7C4]">
                    Includes {featuredJourney.quiz.length}-question final quiz
                  </span>
                  <Magnetic>
                    <Link
                      href={`/journeys/${featuredJourney.id}`}
                      data-testid="launch-featured-journey"
                      className="abyss-liquid inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-5 text-xs font-semibold whitespace-nowrap text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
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
          </div>
        </Reveal>
      </section>

      {/* Full Journey Catalogue */}
      <section aria-labelledby="all-journeys-heading" className="space-y-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-5">
          <div className="max-w-2xl">
            <p className="abyss-eyebrow flex items-center gap-2">
              <Route className="h-3.5 w-3.5" aria-hidden="true" />
              Full Expedition Catalogue
            </p>
            <h2
              id="all-journeys-heading"
              className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold text-[#F5F4FF]"
            >
              More Guided Expeditions
            </h2>
          </div>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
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
              <StaggerItem key={journey.id} className="h-full">
                <article
                  data-testid={`journey-card-${journey.id}`}
                  className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[26px]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#090B1B]">
                    <Image
                      src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                      alt={journey.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/25 to-transparent" />
                    <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/12 bg-[#070A1A]/65 px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#E4DDFF] backdrop-blur-md">
                        {journey.difficulty}
                      </span>
                      <span className="rounded-full border border-white/12 bg-[#070A1A]/65 px-2.5 py-1 font-mono text-[10px] text-[#A5A7C4] backdrop-blur-md">
                        {journey.durationLabel}
                      </span>
                    </div>
                  </div>

                  <div className="relative flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
                      <span className="text-[#50C6E8]">{journey.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{journey.durationLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{journey.chapters.length} stages</span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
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
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA] shadow-[0_0_8px_rgba(167,139,250,0.6)]"
                          />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 space-y-3 border-t border-[#A5A7C4]/12 pt-4">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_12px_rgba(109,74,255,0.6)] transition-all duration-500"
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
                          className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 font-medium whitespace-nowrap text-[#F5F4FF]"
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
    </div>
  );
}
