'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  Compass,
  MessageSquare,
  Orbit,
  Route,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  FEATURED_CELESTIAL_IMAGES,
  HERO_NEBULA_IMAGE,
  JOURNEY_COVER_IMAGES,
} from '@/lib/data/media-assets';
import { getFeaturedOverviewObjects } from '@/lib/data/featured-catalog';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import { CELESTIAL_OBJECTS } from '@/lib/data/celestial-catalog';
import { computeOverallMasteryPercent } from '@/lib/storage';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { Button, Card } from '@/components/ui';

const PHYSICS_LAB_PREVIEWS = [
  {
    id: 'orbital',
    title: 'Keplerian Orbital Mechanics',
    formula: 'T² = a³ / M',
    summary:
      'Vary stellar mass, semi-major axis, and eccentricity to observe perihelion acceleration and Kepler’s equal-area sweep law.',
    href: '/physics-lab?lab=orbital',
  },
  {
    id: 'relativity',
    title: 'Black Hole Relativity',
    formula: 'dτ / dt = √(1 − R_s / r)',
    summary:
      'Compute Schwarzschild radii, photon spheres, and gravitational time dilation across stellar and supermassive horizons.',
    href: '/physics-lab?lab=relativity',
  },
  {
    id: 'stellar',
    title: 'Stellar & Habitable Zone',
    formula: 'L = 4π R² σ T⁴',
    summary:
      'Model main-sequence luminosity, radiative equilibrium temperatures, and temperate orbital bands around diverse host stars.',
    href: '/physics-lab?lab=stellar',
  },
];

const COMPANION_STARTER_PROMPTS = [
  'Why is Sagittarius A* studied in radio and infrared rather than visible light?',
  'What happens inside the Orion Nebula as newborn stars ignite?',
  'How do Kepler’s laws help astronomers weigh distant stars and black holes?',
];

export default function OverviewDashboard() {
  const { progress, settings, openCompanion } = useAbyss();
  const featuredObjects = getFeaturedOverviewObjects();
  const leadObjects = featuredObjects.slice(0, 2);
  const secondaryObjects = featuredObjects.slice(2, 5);

  const totalChapters = COSMIC_JOURNEYS.reduce((acc, j) => acc + j.chapters.length, 0);
  const masteryPercent = computeOverallMasteryPercent(progress, {
    totalObjects: CELESTIAL_OBJECTS.length,
    totalChapters,
    totalLessons: ASTRONOMY_LESSONS.length,
  });

  return (
    <div className="mx-auto max-w-[1320px] space-y-14 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* 1. Immersive Deep-Space Hero Section */}
      <section
        aria-label="Welcome to ABYSS"
        className="relative overflow-hidden rounded-2xl border border-[#A5A7C4]/16 bg-[#0B0E21]"
      >
        {/* Background Observatory Nebula Photography */}
        <div className="absolute inset-0">
          <Image
            src={HERO_NEBULA_IMAGE}
            alt="Deep-space interstellar nebula illuminated by amber star-forming pillars and ionized violet clouds"
            fill
            priority
            sizes="(max-width: 1320px) 100vw, 1320px"
            referrerPolicy="no-referrer"
            className="object-cover object-right opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B1B] via-[#090B1B]/86 to-[#090B1B]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B1B]/90 via-transparent to-[#090B1B]/30" />
        </div>

        {/* Fine Astronomical Coordinate Hairlines (subtle scientific craft, zero neon bloat) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 520"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle
            cx="940"
            cy="260"
            r="210"
            fill="none"
            stroke="#A5A7C4"
            strokeOpacity="0.28"
            strokeWidth="0.75"
            strokeDasharray="4 6"
          />
          <circle
            cx="940"
            cy="260"
            r="340"
            fill="none"
            stroke="#50C6E8"
            strokeOpacity="0.18"
            strokeWidth="0.75"
          />
          <line
            x1="0"
            y1="448"
            x2="1200"
            y2="448"
            stroke="#A5A7C4"
            strokeOpacity="0.12"
            strokeWidth="0.75"
          />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:min-h-[460px] lg:px-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-wide text-[#50C6E8]">
              {settings.observerName
                ? `Welcome back, ${settings.observerName} · Digital Observatory`
                : 'Digital Observatory · Interactive Astronomy Platform'}
            </p>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-[0.06em] text-[#F5F4FF] sm:text-5xl lg:text-6xl">
              ABYSS
            </h1>

            <p className="mt-3 font-display text-xl font-normal text-[#F5F4FF]/95 sm:text-2xl">
              Learn the depths of the Universe.
            </p>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A5A7C4] sm:text-base">
              Step inside a structured digital observatory uniting interactive 3D celestial
              environments, deterministic astrophysics laboratories, guided cosmic journeys,
              and a contextual AI learning companion.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/explorer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#6D4AFF] px-5 text-sm font-medium text-[#F5F4FF] transition-colors hover:bg-[#5C39F0] whitespace-nowrap shrink-0"
              >
                <Orbit className="h-4 w-4" aria-hidden="true" />
                <span>Begin Exploring</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/journeys"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#A5A7C4]/30 bg-[#101329]/85 px-5 text-sm font-medium text-[#F5F4FF] transition-colors hover:border-[#A78BFA]/60 hover:bg-[#17182B] whitespace-nowrap shrink-0"
              >
                <Route className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <span>Start a Journey</span>
              </Link>
            </div>
          </div>

          {/* Core Learning Loop Strip */}
          <div className="grid grid-cols-2 gap-4 border-t border-[#A5A7C4]/18 pt-6 sm:grid-cols-4">
            {[
              { step: '01. Explore', detail: 'Inspect planets, nebulae & black holes', href: '/explorer' },
              { step: '02. Understand', detail: 'Follow guided narrative expeditions', href: '/journeys' },
              { step: '03. Experiment', detail: 'Test deterministic astrophysics laws', href: '/physics-lab' },
              { step: '04. Learn', detail: 'Master curated lessons & quizzes', href: '/learning' },
            ].map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group block rounded-lg py-1 transition-colors"
              >
                <p className="font-mono text-xs font-medium text-[#50C6E8] group-hover:text-[#A78BFA] transition-colors">
                  {item.step}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4] group-hover:text-[#F5F4FF] transition-colors">
                  {item.detail}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Featured Celestial Objects */}
      <section aria-labelledby="featured-objects-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/14 pb-5">
          <div>
            <p className="font-mono text-xs text-[#50C6E8]">Observatory Catalog</p>
            <h2
              id="featured-objects-heading"
              className="mt-1 font-display text-2xl font-semibold text-[#F5F4FF] sm:text-3xl"
            >
              Featured Celestial Objects
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#A5A7C4]">
              Select any target to open its scientific dossier, inspect observational context,
              or launch directly into the interactive explorer.
            </p>
          </div>

          <Link
            href="/explorer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
          >
            <span>Open Cosmic Explorer</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Lead 2-column row: Sagittarius A* & M87* */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {leadObjects.map((obj) => (
            <Link
              key={obj.slug}
              href={`/explorer/${obj.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors duration-150 hover:border-[#A78BFA]/50 hover:bg-[#141730]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090B1B]">
                <Image
                  src={FEATURED_CELESTIAL_IMAGES[obj.imageKey]}
                  alt={obj.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/25 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A7C4]">
                  <span className="font-mono text-[#50C6E8]">{obj.catalogDesignation}</span>
                  <span aria-hidden="true">·</span>
                  <span>{obj.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{obj.region}</span>
                </div>

                <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
                  {obj.name}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A5A7C4]">
                  {obj.shortDescription}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-4 text-xs">
                  <span className="text-[#A5A7C4]">
                    {obj.explorerSceneId ? '3D Scene & Dossier' : 'Scientific Dossier'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F4FF] group-hover:text-[#50C6E8] transition-colors">
                    Inspect Target
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Secondary 3-column row: The Solar System, The Orion Nebula, The Andromeda Galaxy */}
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {secondaryObjects.map((obj) => (
            <Link
              key={obj.slug}
              href={`/explorer/${obj.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors duration-150 hover:border-[#A78BFA]/50 hover:bg-[#141730]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#090B1B]">
                <Image
                  src={FEATURED_CELESTIAL_IMAGES[obj.imageKey]}
                  alt={obj.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/20 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#A5A7C4]">
                  <span className="font-mono text-[#50C6E8]">{obj.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{obj.region}</span>
                </div>

                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
                  {obj.name}
                </h3>

                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#A5A7C4]">
                  {obj.shortDescription}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-3 text-xs">
                  <span className="font-mono text-[11px] text-[#A5A7C4]">
                    {obj.catalogDesignation}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#F5F4FF] group-hover:text-[#50C6E8] transition-colors">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Learning Journeys */}
      <section aria-labelledby="featured-journeys-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/14 pb-5">
          <div>
            <p className="font-mono text-xs text-[#50C6E8]">Guided Expeditions</p>
            <h2
              id="featured-journeys-heading"
              className="mt-1 font-display text-2xl font-semibold text-[#F5F4FF] sm:text-3xl"
            >
              Featured Learning Journeys
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#A5A7C4]">
              Follow multi-chapter narratives connecting telescopic observations with
              interactive checkpoints and physics models.
            </p>
          </div>

          <Link
            href="/journeys"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
          >
            <span>All Journeys</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {COSMIC_JOURNEYS.map((journey) => {
            const doneCount = journey.chapters.filter((ch) =>
              progress.completedChapterIds.includes(ch.id)
            ).length;
            return (
              <Link
                key={journey.id}
                href={`/journeys/${journey.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors duration-150 hover:border-[#6D4AFF]/65 hover:bg-[#141730]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#090B1B]">
                  <Image
                    src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                    alt={journey.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/20 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-[#A5A7C4]">
                    <span>{journey.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{journey.durationLabel}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
                    {journey.title}
                  </h3>

                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#A5A7C4]">
                    {journey.subtitle}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-3 text-xs">
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {doneCount} / {journey.chapters.length} chapters
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#F5F4FF]">
                      {doneCount > 0 ? 'Continue' : 'Begin'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Asymmetric Workbench Row: Physics Lab Preview + Progress & AI Companion */}
      <section
        aria-label="Physics Lab, Progress, and AI Companion"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Physics Lab Preview (7 columns) */}
        <Card className="flex flex-col justify-between p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#50C6E8]">Deterministic Simulation Engine</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F4FF]">
                  Physics Lab Preview
                </h2>
              </div>
              <Link
                href="/physics-lab"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3.5 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] whitespace-nowrap shrink-0"
              >
                <Atom className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
                <span>Open Physics Lab</span>
              </Link>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#A5A7C4]">
              Experiment with real astronomical equations computed deterministically in code.
              Every model states its physical assumptions and simplifies complex multi-body
              systems transparently.
            </p>

            <div className="mt-6 divide-y divide-[#A5A7C4]/12 border-t border-[#A5A7C4]/12">
              {PHYSICS_LAB_PREVIEWS.map((lab) => (
                <Link
                  key={lab.id}
                  href={lab.href}
                  className="group flex flex-col justify-between gap-2 py-4 transition-colors sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-base font-semibold text-[#F5F4FF] group-hover:text-[#50C6E8] transition-colors">
                        {lab.title}
                      </h3>
                      <span className="font-mono text-xs text-[#A78BFA]">{lab.formula}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                      {lab.summary}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#50C6E8] whitespace-nowrap shrink-0">
                    <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Launch</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <p className="mt-4 border-t border-[#A5A7C4]/12 pt-4 text-xs text-[#A5A7C4]/85">
            Calculations run locally using Newtonian two-body mechanics, the Schwarzschild
            metric, and main-sequence stellar scaling relations.
          </p>
        </Card>

        {/* Right Column: Learning Progress + Contextual AI Companion (5 columns) */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Compact Learning Progress Summary */}
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#50C6E8]">Your Observatory Log</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-[#F5F4FF]">
                  Learning Progress
                </h2>
              </div>
              <Link
                href="/progress"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
              >
                <span>Details</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#A5A7C4]">Overall Observatory Mastery</span>
                <span className="font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {masteryPercent}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#090B1B]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#50C6E8] transition-all duration-300"
                  style={{ width: `${Math.max(4, masteryPercent)}%` }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#A5A7C4]/12 pt-4">
              <div>
                <p className="text-xs text-[#A5A7C4]">Objects Explored</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.exploredObjectIds.length}
                  <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                    / {CELESTIAL_OBJECTS.length}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A5A7C4]">Chapters Done</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.completedChapterIds.length}
                  <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                    / {totalChapters}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A5A7C4]">Lessons Read</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.completedLessonIds.length}
                  <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                    / {ASTRONOMY_LESSONS.length}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A5A7C4]">Simulations Run</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.simulationsRunCount}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/learning"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#50C6E8] hover:text-[#F5F4FF]"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume Learning Hub</span>
              </Link>
              <span aria-hidden="true" className="text-[#A5A7C4]/40">
                ·
              </span>
              <Link
                href="/progress"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saved Bookmarks ({progress.bookmarkedObjectIds.length})</span>
              </Link>
            </div>
          </Card>

          {/* Contextual AI Companion Entry Point */}
          <Card variant="elevated" className="flex flex-1 flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D4AFF]/20 text-[#A78BFA]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                    AI Learning Companion
                  </h2>
                  <p className="text-xs text-[#A5A7C4]">
                    Contextual explanations grounded in real astrophysics
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {COMPANION_STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() =>
                      openCompanion(
                        {
                          sourceModule: 'explorer',
                          title: 'Observatory Overview',
                          summary:
                            'Introductory exploration across Sagittarius A*, M87*, The Solar System, The Orion Nebula, and The Andromeda Galaxy.',
                          scientificFacts: [
                            'ABYSS distinguishes observed astronomical records from artistic visualizations.',
                            'Physics Lab simulations use deterministic equations rather than AI estimates.',
                          ],
                          suggestedPrompts: COMPANION_STARTER_PROMPTS,
                        },
                        prompt
                      )
                    }
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#A5A7C4]/15 bg-[#090B1B]/70 px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#F5F4FF]/90 transition-colors hover:border-[#6D4AFF]/60 hover:bg-[#101329]"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => openCompanion()}
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Open AI Companion</span>
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
