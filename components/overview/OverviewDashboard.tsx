'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BarChart3,
  BookOpen,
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
import {
  Magnetic,
  ParallaxLayer,
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';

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

const LEARNING_LOOP = [
  { step: '01', label: 'Explore', detail: 'Inspect planets, nebulae & black holes', href: '/explorer' },
  { step: '02', label: 'Understand', detail: 'Follow guided narrative expeditions', href: '/journeys' },
  { step: '03', label: 'Experiment', detail: 'Test deterministic astrophysics laws', href: '/physics-lab' },
  { step: '04', label: 'Learn', detail: 'Master curated lessons & quizzes', href: '/learning' },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  headingId,
  actionHref,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  headingId: string;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-5 border-b border-[#A5A7C4]/12 pb-6">
      <div className="max-w-2xl">
        <p className="abyss-eyebrow">{eyebrow}</p>
        <h2
          id={headingId}
          className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold text-[#F5F4FF]"
        >
          {title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
          {description}
        </p>
      </div>

      <Link
        href={actionHref}
        className="group inline-flex shrink-0 items-center gap-2 rounded-full abyss-pill px-4 py-2 text-xs font-medium text-[#E4DDFF] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
      >
        <span>{actionLabel}</span>
        <ArrowRight
          className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </Reveal>
  );
}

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
    <div className="mx-auto max-w-[1320px] space-y-16 px-4 py-6 sm:px-6 lg:space-y-24 lg:px-8 lg:py-10">
      {/* 1. Immersive Deep-Space Hero Section */}
      <section
        aria-label="Welcome to ABYSS"
        className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)]"
      >
        {/* Background Observatory Nebula Photography with Gentle Depth Parallax */}
        <ParallaxLayer className="absolute inset-0 -z-10" distance={44}>
          <div className="relative h-[calc(100%+56px)] w-full -translate-y-7">
            <Image
              src={HERO_NEBULA_IMAGE}
              alt="Deep-space interstellar nebula illuminated by amber star-forming pillars and ionized violet clouds"
              fill
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
              referrerPolicy="no-referrer"
              className="scale-105 object-cover object-right opacity-[0.78]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070A1A] via-[#070A1A]/86 to-[#070A1A]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070A1A] via-[#070A1A]/15 to-[#070A1A]/35" />
            <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_15%_45%,rgba(109,74,255,0.22),transparent_65%)]" />
          </div>
        </ParallaxLayer>

        {/* Fine Astronomical Coordinate Hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 560"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-30"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle
            cx="960"
            cy="270"
            r="210"
            fill="none"
            stroke="#A5A7C4"
            strokeOpacity="0.3"
            strokeWidth="0.75"
            strokeDasharray="3 7"
          />
          <circle
            cx="960"
            cy="270"
            r="330"
            fill="none"
            stroke="#50C6E8"
            strokeOpacity="0.18"
            strokeWidth="0.75"
          />
          <circle
            cx="960"
            cy="270"
            r="440"
            fill="none"
            stroke="#A78BFA"
            strokeOpacity="0.12"
            strokeWidth="0.75"
            strokeDasharray="2 10"
          />
          <line
            x1="0"
            y1="470"
            x2="1200"
            y2="470"
            stroke="#A5A7C4"
            strokeOpacity="0.1"
            strokeWidth="0.75"
          />
        </svg>

        {/* Soft Ambient Orb */}
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute top-1/4 -left-24 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/30 blur-[110px]"
        />

        <div className="relative z-10 flex flex-col justify-between gap-12 px-6 py-12 sm:px-10 sm:py-16 lg:min-h-[640px] lg:px-14 lg:py-16">
          <div className="max-w-3xl">
            <Reveal>
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                {settings.observerName
                  ? `Welcome back, ${settings.observerName} · Digital Observatory`
                  : 'Digital Observatory · Interactive Astronomy Platform'}
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="abyss-hero-title mt-7 text-[clamp(2.6rem,6.6vw,5.25rem)] text-[#F5F4FF]">
                Learn the depths
                <span className="abyss-gradient-text mt-1 block pb-2">of the Universe.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#B9BBD4] sm:text-base">
                Step inside a living digital observatory uniting interactive 3D celestial
                environments, deterministic astrophysics laboratories, guided cosmic journeys,
                and a contextual AI learning companion.
              </p>
            </Reveal>

            <Reveal delay={0.24} className="mt-9 flex flex-wrap items-center gap-3.5">
              <Magnetic>
                <Link
                  href="/explorer"
                  className="abyss-liquid group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Orbit className="h-4 w-4" aria-hidden="true" />
                  <span>Begin Exploring</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Magnetic>

              <Link
                href="/journeys"
                className="abyss-glass group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-medium text-[#F5F4FF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/50"
              >
                <Route className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <span>Start a Journey</span>
              </Link>
            </Reveal>
          </div>

          {/* Core Learning Loop Strip */}
          <Reveal delay={0.3}>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] shadow-[0_20px_50px_-30px_rgba(1,3,10,0.9)] backdrop-blur-md sm:grid-cols-4">
              {LEARNING_LOOP.map((item) => (
                <Link
                  key={item.step}
                  href={item.href}
                  className="group relative bg-[#080B1C]/72 px-4 py-4 transition-colors duration-300 hover:bg-[#101329]/85 sm:px-5 sm:py-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#50C6E8] transition-colors group-hover:text-[#A78BFA]">
                      {item.step}
                    </p>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[#A5A7C4]/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A78BFA]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 font-display text-sm font-semibold text-[#F5F4FF]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4] transition-colors group-hover:text-[#C9CBE0]">
                    {item.detail}
                  </p>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Featured Celestial Objects */}
      <section aria-labelledby="featured-objects-heading">
        <SectionHeading
          eyebrow="Observatory Catalog"
          title="Featured Celestial Objects"
          description="Select any target to open its scientific dossier, inspect observational context, or launch directly into the interactive explorer."
          headingId="featured-objects-heading"
          actionHref="/explorer"
          actionLabel="Open Cosmic Explorer"
        />

        {/* Lead 2-column row: Sagittarius A* & M87* */}
        <Stagger className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {leadObjects.map((obj) => (
            <StaggerItem key={obj.slug} className="h-full">
              <Link
                href={`/explorer/${obj.slug}`}
                className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[26px]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090B1B]">
                  <Image
                    src={FEATURED_CELESTIAL_IMAGES[obj.imageKey]}
                    alt={obj.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/20 to-transparent" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4">
                    <span className="rounded-full border border-white/12 bg-[#070A1A]/60 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#7FD8F0] uppercase backdrop-blur-md">
                      {obj.category}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[#F5F4FF]/75">
                      {obj.catalogDesignation}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A7C4]">
                    <span>{obj.region}</span>
                    <span aria-hidden="true" className="text-[#A5A7C4]/40">·</span>
                    <span>{obj.explorerSceneId ? '3D Scene & Dossier' : 'Scientific Dossier'}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                    {obj.name}
                  </h3>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#A5A7C4]">
                    {obj.shortDescription}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-4 text-xs">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-[#50C6E8]">
                      {obj.catalogDesignation}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F4FF] transition-colors group-hover:text-[#50C6E8]">
                      Inspect Target
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Secondary 3-column row: The Solar System, The Orion Nebula, The Andromeda Galaxy */}
        <Stagger className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3 lg:mt-6 lg:gap-6" delay={0.05}>
          {secondaryObjects.map((obj) => (
            <StaggerItem key={obj.slug} className="h-full">
              <Link
                href={`/explorer/${obj.slug}`}
                className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[24px]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#090B1B]">
                  <Image
                    src={FEATURED_CELESTIAL_IMAGES[obj.imageKey]}
                    alt={obj.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/15 to-transparent" />
                  <span className="absolute top-4 left-4 rounded-full border border-white/12 bg-[#070A1A]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#7FD8F0] uppercase backdrop-blur-md">
                    {obj.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="text-xs text-[#A5A7C4]">{obj.region}</div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                    {obj.name}
                  </h3>

                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#A5A7C4]">
                    {obj.shortDescription}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-3.5 text-xs">
                    <span className="font-mono text-[11px] text-[#A5A7C4]/85">
                      {obj.catalogDesignation}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#F5F4FF] transition-colors group-hover:text-[#50C6E8]">
                      Explore
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* 3. Featured Learning Journeys */}
      <section aria-labelledby="featured-journeys-heading">
        <SectionHeading
          eyebrow="Guided Expeditions"
          title="Featured Learning Journeys"
          description="Follow multi-chapter narratives connecting telescopic observations with interactive checkpoints and physics models."
          headingId="featured-journeys-heading"
          actionHref="/journeys"
          actionLabel="All Journeys"
        />

        <Stagger className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {COSMIC_JOURNEYS.map((journey) => {
            const doneCount = journey.chapters.filter((ch) =>
              progress.completedChapterIds.includes(ch.id)
            ).length;
            const journeyPercent = Math.round((doneCount / journey.chapters.length) * 100);
            return (
              <StaggerItem key={journey.id} className="h-full">
                <Link
                  href={`/journeys/${journey.id}`}
                  className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[26px]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#090B1B]">
                    <Image
                      src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                      alt={journey.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/12 bg-[#070A1A]/65 px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#E4DDFF] backdrop-blur-md">
                        {journey.difficulty}
                      </span>
                      <span className="rounded-full border border-white/12 bg-[#070A1A]/65 px-2.5 py-1 font-mono text-[10px] text-[#A5A7C4] backdrop-blur-md">
                        {journey.durationLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                      {journey.title}
                    </h3>

                    <p className="mt-2 flex-1 text-[13px] leading-relaxed text-[#A5A7C4]">
                      {journey.subtitle}
                    </p>

                    <div className="mt-5 space-y-2.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_12px_rgba(109,74,255,0.6)] transition-all duration-500"
                          style={{ width: `${journeyPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-[11px] text-[#50C6E8] tabular-nums">
                          {doneCount} / {journey.chapters.length} chapters
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#F5F4FF]">
                          {doneCount > 0 ? 'Continue' : 'Begin'}
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* 4. Asymmetric Workbench Row: Physics Lab Preview + Progress & AI Companion */}
      <section
        aria-label="Physics Lab, Progress, and AI Companion"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Physics Lab Preview (7 columns) */}
        <Reveal className="h-full lg:col-span-7">
          <Card className="relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#50C6E8]/10 blur-[90px]"
            />
            <div className="relative">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="abyss-eyebrow">Deterministic Simulation Engine</p>
                  <h2 className="mt-3 font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight font-semibold text-[#F5F4FF]">
                    Physics Lab Preview
                  </h2>
                </div>
                <Link
                  href="/physics-lab"
                  className="abyss-neumo abyss-neumo-hover inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
                >
                  <Atom className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                  <span>Open Physics Lab</span>
                </Link>
              </div>

              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
                Experiment with real astronomical equations computed deterministically in code.
                Every model states its physical assumptions and simplifies complex multi-body
                systems transparently.
              </p>

              <div className="mt-7 space-y-2.5">
                {PHYSICS_LAB_PREVIEWS.map((lab) => (
                  <Link
                    key={lab.id}
                    href={lab.href}
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#A5A7C4]/10 bg-[#090B1B]/40 px-4 py-4 transition-all duration-300 hover:border-[#A78BFA]/35 hover:bg-[#101329]/70 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1 sm:pr-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-[15px] font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#7FD8F0]">
                          {lab.title}
                        </h3>
                        <span className="rounded-md border border-[#A78BFA]/20 bg-[#6D4AFF]/10 px-2 py-0.5 font-mono text-[11px] text-[#C4B5FD]">
                          {lab.formula}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                        {lab.summary}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#50C6E8] whitespace-nowrap">
                      <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Launch</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <p className="relative mt-6 border-t border-[#A5A7C4]/10 pt-4 text-xs leading-relaxed text-[#A5A7C4]/85">
              Calculations run locally using Newtonian two-body mechanics, the Schwarzschild
              metric, and main-sequence stellar scaling relations.
            </p>
          </Card>
        </Reveal>

        {/* Right Column: Learning Progress + Contextual AI Companion (5 columns) */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Compact Learning Progress Summary */}
          <Reveal delay={0.08}>
            <Card className="relative overflow-hidden p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-[#6D4AFF]/16 blur-[80px]"
              />
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="abyss-eyebrow">Your Observatory Log</p>
                    <h2 className="mt-3 font-display text-xl font-semibold text-[#F5F4FF]">
                      Learning Progress
                    </h2>
                  </div>
                  <Link
                    href="/progress"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full abyss-pill px-3 py-1.5 text-[11px] font-medium text-[#C4B5FD] transition-colors hover:text-white"
                  >
                    <span>Details</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[#A5A7C4]">Overall Observatory Mastery</span>
                    <span className="font-display text-2xl font-bold text-[#F5F4FF] tabular-nums">
                      {masteryPercent}
                      <span className="ml-0.5 text-sm font-medium text-[#A78BFA]">%</span>
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]">
                    <div
                      className="relative h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_14px_rgba(109,74,255,0.65)] transition-all duration-500"
                      style={{ width: `${Math.max(4, masteryPercent)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                    <p className="text-[11px] text-[#A5A7C4]">Objects Explored</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                      {progress.exploredObjectIds.length}
                      <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                        / {CELESTIAL_OBJECTS.length}
                      </span>
                    </p>
                  </div>
                  <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                    <p className="text-[11px] text-[#A5A7C4]">Chapters Done</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                      {progress.completedChapterIds.length}
                      <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                        / {totalChapters}
                      </span>
                    </p>
                  </div>
                  <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                    <p className="text-[11px] text-[#A5A7C4]">Lessons Read</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                      {progress.completedLessonIds.length}
                      <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                        / {ASTRONOMY_LESSONS.length}
                      </span>
                    </p>
                  </div>
                  <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                    <p className="text-[11px] text-[#A5A7C4]">Simulations Run</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                      {progress.simulationsRunCount}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Link
                    href="/learning"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#50C6E8] transition-colors hover:text-[#F5F4FF]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume Learning Hub</span>
                  </Link>
                  <span aria-hidden="true" className="text-[#A5A7C4]/35">
                    ·
                  </span>
                  <Link
                    href="/progress"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
                  >
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Saved Bookmarks ({progress.bookmarkedObjectIds.length})</span>
                  </Link>
                </div>
              </div>
            </Card>
          </Reveal>

          {/* Contextual AI Companion Entry Point */}
          <Reveal delay={0.16} className="flex flex-1 flex-col">
            <Card variant="elevated" className="relative flex flex-1 flex-col justify-between overflow-hidden p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="abyss-animate-glow pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 rounded-full bg-[#6D4AFF]/25 blur-[90px]"
              />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <span className="abyss-liquid flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                      AI Learning Companion
                    </h2>
                    <p className="mt-0.5 text-xs text-[#A5A7C4]">
                      Contextual explanations grounded in real astrophysics
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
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
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-[#A5A7C4]/12 bg-[#090B1B]/50 px-4 py-3 text-left text-xs leading-relaxed text-[#E4E2F5] transition-all duration-300 hover:border-[#A78BFA]/40 hover:bg-[#101329]/80 hover:text-white"
                    >
                      <span>{prompt}</span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#A5A7C4]/14 bg-[#17182B]/80 text-[#A78BFA] transition-colors group-hover:border-[#A78BFA]/40 group-hover:bg-[#6D4AFF]/25">
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mt-6">
                <Button variant="primary" className="w-full" onClick={() => openCompanion()}>
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>Open AI Companion</span>
                </Button>
              </div>
            </Card>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
