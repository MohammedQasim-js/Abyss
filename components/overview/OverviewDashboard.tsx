'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BarChart3,
  BookOpen,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  FlaskConical,
  History,
  MessageSquare,
  Orbit,
  Play,
  Route,
  Sparkles,
} from 'lucide-react';
import {
  ALL_DOSSIER_OBJECTS,
  getExplorerObjectBySlug,
  type ExplorerObject,
} from '@/lib/data/explorer-objects';
import {
  EXPLORER_OBJECT_IMAGES,
  HERO_NEBULA_IMAGE,
  JOURNEY_COVER_IMAGES,
} from '@/lib/data/media-assets';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import { CELESTIAL_OBJECTS } from '@/lib/data/celestial-catalog';
import { computeOverallMasteryPercent } from '@/lib/storage';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button, Card } from '@/components/ui';
import {
  Magnetic,
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';
import type {
  AstronomyLesson,
  CompanionContextPayload,
  ModuleId,
} from '@/lib/types';

const Celestial3DViewer = dynamic(
  () => import('@/components/explorer/Celestial3DViewer'),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading 3D preview"
        className="flex h-full w-full items-center justify-center bg-[#060714] p-6 font-mono text-[11px] tracking-[0.08em] text-[#A5A7C4]"
      >
        Initializing 3D preview...
      </div>
    ),
  }
);

const MODULE_LABELS: Record<ModuleId, string> = {
  explorer: 'Cosmic Explorer',
  physics: 'Physics Lab',
  journeys: 'Journey Mode',
  hub: 'Learning Hub',
  companion: 'AI Companion',
};

/**
 * Curated presentation order for featured targets. Every slug resolves to a
 * real dossier object; the dashboard favours the first one the observer has
 * not explored yet.
 */
const FEATURED_PRIORITY = [
  'sagittarius-a',
  'm87-star',
  'orion-nebula',
  'andromeda-galaxy',
  'trappist-1e',
  'saturn',
  'jupiter',
  'sun',
  'solar-system',
  'earth',
] as const;

type FeaturedPreviewMode = 'image' | '3d';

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
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-5">
      <div className="max-w-2xl">
        <p className="abyss-eyebrow">{eyebrow}</p>
        <h2
          id={headingId}
          className="mt-2.5 font-display text-[clamp(1.55rem,2.5vw,2.1rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F4FF]"
        >
          {title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A5A7C4]">
          {description}
        </p>
      </div>

      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="abyss-pill group inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </Reveal>
  );
}

function EmptyBlock({
  icon,
  title,
  description,
  href,
  actionLabel,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-[18px] border border-dashed border-[#A5A7C4]/16 bg-[#090B1B]/35 px-4 py-5">
      <span className="abyss-neumo flex h-9 w-9 items-center justify-center rounded-xl text-[#50C6E8]">
        {icon}
      </span>
      <p className="mt-1 font-display text-sm font-semibold text-[#F5F4FF]">
        {title}
      </p>
      <p className="text-xs leading-relaxed text-[#A5A7C4]">{description}</p>
      <Link
        href={href}
        className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#7FD8F0] transition-colors hover:text-[#F5F4FF]"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function OverviewDashboard() {
  const {
    progress,
    settings,
    hydrated,
    persistenceProvider,
    openCompanion,
  } = useAbyss();
  const { profile } = useAuth();

  const [dateLabel, setDateLabel] = React.useState<string | null>(null);
  const [featuredMode, setFeaturedMode] = React.useState<FeaturedPreviewMode>('image');

  React.useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setDateLabel(
        new Intl.DateTimeFormat(undefined, {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }).format(new Date())
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const greetingName = (
    profile?.display_name ||
    settings.observerName ||
    ''
  ).trim();

  const totalChapters = React.useMemo(
    () => COSMIC_JOURNEYS.reduce((acc, journey) => acc + journey.chapters.length, 0),
    []
  );

  const masteryPercent = computeOverallMasteryPercent(progress, {
    totalObjects: CELESTIAL_OBJECTS.length,
    totalChapters,
    totalLessons: ASTRONOMY_LESSONS.length,
  });

  /** Recently explored catalogue objects in reverse-chronological order. */
  const recentlyExplored = React.useMemo(() => {
    const resolved: ExplorerObject[] = [];
    const seen = new Set<string>();
    for (const id of progress.exploredObjectIds) {
      const match =
        ALL_DOSSIER_OBJECTS.find((obj) => obj.slug === id || obj.id === id) ??
        getExplorerObjectBySlug(id);
      if (match && !seen.has(match.slug)) {
        seen.add(match.slug);
        resolved.push(match);
      }
    }
    return resolved;
  }, [progress.exploredObjectIds]);

  const continueObject = React.useMemo(
    () =>
      recentlyExplored[0] ??
      ALL_DOSSIER_OBJECTS.find((obj) => obj.featured) ??
      ALL_DOSSIER_OBJECTS[0],
    [recentlyExplored]
  );

  /** Real journey progress snapshots derived from saved chapter + resume state. */
  const journeySnapshots = React.useMemo(() => {
    return COSMIC_JOURNEYS.map((journey) => {
      const state = progress.journeyStates[journey.id];
      const total = journey.chapters.length;
      const done = journey.chapters.filter((chapter) =>
        progress.completedChapterIds.includes(chapter.id)
      ).length;
      const complete =
        progress.completedJourneyIds.includes(journey.id) ||
        (total > 0 && done >= total);
      const fallbackIndex = Math.min(done, Math.max(total - 1, 0));
      const rawIndex =
        state && state.currentStageIndex >= 0 && state.currentStageIndex < total
          ? state.currentStageIndex
          : fallbackIndex;
      const currentIndex = Math.min(Math.max(rawIndex, 0), Math.max(total - 1, 0));
      return {
        journey,
        state,
        total,
        done,
        complete,
        currentIndex,
        currentChapter: journey.chapters[currentIndex],
        percent: total > 0 ? Math.round((done / total) * 100) : 0,
        lastVisited: state?.lastVisitedAt ?? '',
      };
    });
  }, [
    progress.completedChapterIds,
    progress.completedJourneyIds,
    progress.journeyStates,
  ]);

  const recentJourneys = React.useMemo(() => {
    return journeySnapshots
      .filter((snapshot) => snapshot.state || snapshot.done > 0)
      .sort((a, b) => b.lastVisited.localeCompare(a.lastVisited))
      .slice(0, 2);
  }, [journeySnapshots]);

  /** Lessons opened recently that are not marked complete yet. */
  const inProgressLessons = React.useMemo(() => {
    const completed = new Set(progress.completedLessonIds);
    const seen = new Set<string>();
    const resolved: AstronomyLesson[] = [];
    for (const lessonId of progress.recentlyViewedLessonIds) {
      if (completed.has(lessonId) || seen.has(lessonId)) continue;
      const match = ASTRONOMY_LESSONS.find((lesson) => lesson.id === lessonId);
      if (match) {
        seen.add(match.id);
        resolved.push(match);
      }
    }
    return resolved.slice(0, 3);
  }, [progress.completedLessonIds, progress.recentlyViewedLessonIds]);

  const suggestedLesson = React.useMemo(
    () =>
      ASTRONOMY_LESSONS.find(
        (lesson) => !progress.completedLessonIds.includes(lesson.id)
      ) ?? ASTRONOMY_LESSONS[0],
    [progress.completedLessonIds]
  );

  /** Quiz metrics from stored records / attempts, never inferred. */
  const quizSummary = React.useMemo(() => {
    const attempts = progress.quizAttempts ?? [];
    const records = Object.values(progress.quizRecords ?? {});
    const bestScoreSum = records.reduce((sum, record) => sum + record.bestScore, 0);
    const questionSum = records.reduce(
      (sum, record) => sum + record.totalQuestions,
      0
    );
    const bestAccuracy =
      questionSum > 0 ? Math.round((bestScoreSum / questionSum) * 100) : null;
    const attemptsTotal = records.reduce(
      (sum, record) => sum + Math.max(record.attempts ?? 1, 1),
      0
    );

    let latest: { title: string; score: number; total: number } | null = null;
    if (attempts.length > 0) {
      const attempt = attempts[0];
      latest = {
        title: attempt.title || attempt.targetId,
        score: attempt.score,
        total: attempt.totalQuestions,
      };
    } else if (records.length > 0) {
      const sorted = [...records].sort((a, b) =>
        (b.completedAt ?? '').localeCompare(a.completedAt ?? '')
      );
      const latestRecord = sorted[0];
      latest = {
        title: latestRecord.title || latestRecord.lessonId,
        score:
          latestRecord.lastScore !== undefined
            ? latestRecord.lastScore
            : latestRecord.bestScore,
        total: latestRecord.totalQuestions,
      };
    }

    return {
      recordsCount: records.length,
      bestAccuracy,
      attemptsTotal,
      latest,
    };
  }, [progress.quizAttempts, progress.quizRecords]);

  /** Featured targets in curated presentation order. */
  const featuredTargets = React.useMemo(() => {
    const bySlug = new Map(ALL_DOSSIER_OBJECTS.map((obj) => [obj.slug, obj]));
    return FEATURED_PRIORITY.map((slug) => bySlug.get(slug)).filter(
      (obj): obj is ExplorerObject => Boolean(obj)
    );
  }, []);

  const featuredTarget = React.useMemo(() => {
    const explored = new Set(progress.exploredObjectIds);
    return (
      featuredTargets.find(
        (obj) => !explored.has(obj.slug) && !explored.has(obj.id)
      ) ??
      featuredTargets[0] ??
      ALL_DOSSIER_OBJECTS[0]
    );
  }, [featuredTargets, progress.exploredObjectIds]);

  const moreFeaturedTargets = React.useMemo(
    () =>
      featuredTargets
        .filter((obj) => obj.slug !== featuredTarget.slug)
        .slice(0, 3),
    [featuredTarget.slug, featuredTargets]
  );

  const overviewCompanionContext = React.useMemo<CompanionContextPayload>(
    () => ({
      sourceModule: 'explorer',
      currentPage: '/app',
      title: 'Observatory Overview',
      summary: `Personal observatory overview. ${progress.exploredObjectIds.length} objects explored, ${progress.completedLessonIds.length} lessons completed, and ${progress.completedJourneyIds.length} journeys finished.`,
      scientificFacts: [
        `Featured target: ${featuredTarget.name} — ${featuredTarget.classification}.`,
        ...featuredTarget.keyFacts.slice(0, 2).map(
          (fact) => `${fact.label}: ${fact.value}`
        ),
        `Reference: ${featuredTarget.sourceCitation}`,
      ],
      suggestedPrompts: featuredTarget.suggestedQuestions.slice(0, 3),
    }),
    [
      featuredTarget,
      progress.completedJourneyIds.length,
      progress.completedLessonIds.length,
      progress.exploredObjectIds.length,
    ]
  );

  const quickAccessItems = [
    {
      href: '/explorer',
      title: 'Cosmic Explorer',
      eyebrow: 'Discover',
      description:
        'Search curated dossiers, switch live 3D stages, and inspect scientific case files.',
      meta: `${ALL_DOSSIER_OBJECTS.length} objects`,
      icon: Compass,
      image: EXPLORER_OBJECT_IMAGES['orion-nebula'],
      imageAlt: '',
    },
    {
      href: '/physics-lab',
      title: 'Physics Lab',
      eyebrow: 'Experiment',
      description:
        'Test orbital mechanics, gravitational lensing, relativity and stellar models.',
      meta: '3 physics labs',
      icon: Atom,
      image: EXPLORER_OBJECT_IMAGES['sagittarius-a'],
      imageAlt: '',
    },
    {
      href: '/journeys',
      title: 'Journey Mode',
      eyebrow: 'Travel',
      description:
        'Step through guided multi-chapter expeditions with interactive checkpoints.',
      meta: `${COSMIC_JOURNEYS.length} journeys`,
      icon: Route,
      image: JOURNEY_COVER_IMAGES['event_horizon'],
      imageAlt: '',
    },
    {
      href: '/learning',
      title: 'Learning Hub',
      eyebrow: 'Study',
      description:
        'Read illustrated lessons, review diagrams, and check understanding with quizzes.',
      meta: `${ASTRONOMY_LESSONS.length} lessons`,
      icon: BookOpen,
      image: JOURNEY_COVER_IMAGES['exoplanet_worlds'],
      imageAlt: '',
    },
  ];

  const featuredImageAlt = featuredTarget.imageAlt;

  return (
    <div className="mx-auto max-w-[1320px] space-y-14 px-4 py-6 sm:px-6 lg:space-y-20 lg:px-8 lg:py-9">
      {/* 1. Personal Observatory Hero */}
      <section
        aria-label="Your personal observatory"
        className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] shadow-[0_46px_120px_-52px_rgba(1,3,10,0.97)]"
      >
        <Image
          src={HERO_NEBULA_IMAGE}
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="(max-width: 1320px) 100vw, 1320px"
          referrerPolicy="no-referrer"
          className="scale-105 object-cover object-right opacity-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#050713] via-[#050713]/86 to-[#050713]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050713] via-transparent to-[#050713]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(65%_75%_at_12%_42%,rgba(109,74,255,0.2),transparent_66%)]"
        />

        {/* Astronomical coordinate hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 620"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <circle
            cx="990"
            cy="300"
            r="210"
            fill="none"
            stroke="#A5A7C4"
            strokeOpacity="0.28"
            strokeWidth="0.75"
            strokeDasharray="3 8"
          />
          <circle
            cx="990"
            cy="300"
            r="335"
            fill="none"
            stroke="#50C6E8"
            strokeOpacity="0.2"
            strokeWidth="0.75"
          />
          <circle
            cx="990"
            cy="300"
            r="455"
            fill="none"
            stroke="#A78BFA"
            strokeOpacity="0.13"
            strokeWidth="0.75"
            strokeDasharray="2 11"
          />
          <line
            x1="0"
            y1="536"
            x2="1200"
            y2="536"
            stroke="#A5A7C4"
            strokeOpacity="0.09"
            strokeWidth="0.75"
          />
          <line
            x1="52"
            y1="0"
            x2="52"
            y2="620"
            stroke="#A5A7C4"
            strokeOpacity="0.06"
            strokeWidth="0.75"
          />
        </svg>

        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-[#6D4AFF]/25 blur-[120px]"
        />

        <div className="relative z-10 grid grid-cols-1 gap-10 px-5 py-9 sm:px-9 sm:py-12 lg:min-h-[600px] lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-12 lg:py-14">
          <div className="flex min-w-0 flex-col justify-center lg:col-span-7">
            <Reveal className="flex flex-wrap items-center gap-2.5">
              <span className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.16em] text-[#7FD8F0] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                Digital Observatory
              </span>
              {dateLabel && (
                <span className="abyss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[11px] text-[#C9CBE0]">
                  <CalendarDays
                    className="h-3 w-3 text-[#A78BFA]"
                    aria-hidden="true"
                  />
                  {dateLabel}
                </span>
              )}
            </Reveal>

            <Reveal delay={0.06}>
              <h1 className="abyss-hero-title mt-6 text-[clamp(2.75rem,5.7vw,4.9rem)] text-[#F5F4FF]">
                {greetingName ? (
                  <>
                    <span className="block">Welcome back,</span>
                    <span className="abyss-gradient-text mt-1 block pb-2">
                      {greetingName}.
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block">Your window into the</span>
                    <span className="abyss-gradient-text mt-1 block pb-2">
                      deep universe.
                    </span>
                  </>
                )}
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#C9CBE0] sm:text-[15px]">
                {greetingName
                  ? `Your personal observatory is ready. Pick up from ${continueObject.name}, revisit your journeys, or explore ${ALL_DOSSIER_OBJECTS.length} curated celestial dossiers.`
                  : `Explore ${ALL_DOSSIER_OBJECTS.length} curated celestial dossiers, guided journeys, and deterministic physics simulations from one personal observatory.`}
              </p>
            </Reveal>

            <Reveal
              delay={0.18}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <Link
                  href={`/explorer/${continueObject.slug}`}
                  className="abyss-liquid group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Orbit className="h-4 w-4" aria-hidden="true" />
                  <span>Continue Exploring</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Magnetic>

              <Link
                href="/explorer"
                className="abyss-glass group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-[#F5F4FF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/50"
              >
                <Compass
                  className="h-4 w-4 text-[#50C6E8]"
                  aria-hidden="true"
                />
                <span>Explore Catalog</span>
              </Link>

              <button
                type="button"
                onClick={() => openCompanion(overviewCompanionContext)}
                className="abyss-neumo abyss-neumo-hover inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-[#F5F4FF]"
              >
                <MessageSquare
                  className="h-4 w-4 text-[#A78BFA]"
                  aria-hidden="true"
                />
                <span>Ask Abyss AI</span>
              </button>
            </Reveal>

            <Reveal
              delay={0.24}
              className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#A5A7C4]"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#50C6E8]"
                  aria-hidden="true"
                />
                Last explored: {continueObject.name}
              </span>
              <span aria-hidden="true" className="text-[#A5A7C4]/35">
                ·
              </span>
              <span>
                {persistenceProvider === 'supabase'
                  ? 'Progress synced to your account'
                  : 'Progress saved on this device'}
              </span>
            </Reveal>
          </div>

          <Reveal delay={0.14} className="min-w-0 lg:col-span-5">
            <div className="abyss-glass-strong relative w-full overflow-hidden rounded-[28px] p-4 sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/25 blur-[80px]"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Current Focus</p>
                  <p className="mt-1.5 font-display text-base font-semibold text-[#F5F4FF]">
                    Continue Exploring
                  </p>
                </div>
                <Link
                  href="/explorer"
                  className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[#C4B5FD] transition-colors hover:text-white"
                >
                  <span>Catalog</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              <Link
                href={`/explorer/${continueObject.slug}`}
                className="group relative mt-4 block overflow-hidden rounded-[20px] border border-white/10 bg-[#090B1B]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[continueObject.imageKey]}
                    alt={continueObject.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050713] via-[#050713]/25 to-transparent" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                    <span className="rounded-full border border-white/12 bg-[#070A1A]/70 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#7FD8F0] uppercase">
                      {continueObject.category}
                    </span>
                    <span className="rounded-full border border-white/12 bg-[#070A1A]/70 px-2.5 py-1 font-mono text-[10px] text-[#C9CBE0]">
                      {continueObject.catalogDesignation}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                        {continueObject.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#C9CBE0]">
                        {continueObject.classification}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#070A1A]/70 text-[#F5F4FF] transition-colors group-hover:border-[#50C6E8]/50 group-hover:text-[#7FD8F0]">
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>

              <div className="relative mt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#A5A7C4]">Observatory mastery</span>
                  <span className="font-mono text-[#7FD8F0] tabular-nums">
                    {masteryPercent}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_12px_rgba(109,74,255,0.55)] transition-all duration-500"
                    style={{ width: `${masteryPercent}%` }}
                  />
                </div>
              </div>

              <div className="relative mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="abyss-neumo-inset rounded-xl px-3 py-2.5">
                  <p className="text-[10px] text-[#A5A7C4]">Objects explored</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.exploredObjectIds.length}
                    <span className="ml-1 text-[10px] font-normal text-[#A5A7C4]">
                      / {CELESTIAL_OBJECTS.length}
                    </span>
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-xl px-3 py-2.5">
                  <p className="text-[10px] text-[#A5A7C4]">Lessons completed</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.completedLessonIds.length}
                    <span className="ml-1 text-[10px] font-normal text-[#A5A7C4]">
                      / {ASTRONOMY_LESSONS.length}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Continue Learning */}
      <section aria-labelledby="continue-learning-heading" className="space-y-6">
        <SectionHeading
          eyebrow="Continue Learning"
          title="Pick up where you left off"
          description="Your latest objectives, journeys, and open lessons — drawn directly from your saved observatory log."
          headingId="continue-learning-heading"
          actionHref="/progress"
          actionLabel="View progress"
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Recently explored objects */}
          <Reveal className="h-full lg:col-span-5">
            <Card className="relative flex h-full flex-col overflow-hidden rounded-[28px] p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[80px]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Recently Explored</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                    Celestial Objects
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#50C6E8]/25 bg-[#50C6E8]/10 text-[#50C6E8]">
                  <History className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {recentlyExplored.length > 0 ? (
                <div className="relative mt-4 flex-1 space-y-1.5">
                  {recentlyExplored.slice(0, 4).map((obj) => (
                    <Link
                      key={obj.slug}
                      href={`/explorer/${obj.slug}`}
                      className="group flex items-center gap-3 rounded-[18px] border border-transparent px-2 py-2 transition-colors duration-200 hover:border-[#A5A7C4]/12 hover:bg-[#0B0E21]/70"
                    >
                      <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-[14px] border border-white/10 bg-[#090B1B]">
                        <Image
                          src={EXPLORER_OBJECT_IMAGES[obj.imageKey]}
                          alt={obj.imageAlt}
                          fill
                          sizes="64px"
                          referrerPolicy="no-referrer"
                          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-[10px] tracking-[0.1em] text-[#7FD8F0] uppercase">
                          {obj.category}
                          <span className="text-[#A5A7C4]/60">
                            {' '}
                            · {obj.catalogDesignation}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                          {obj.name}
                        </p>
                        <p className="truncate text-[11px] text-[#A5A7C4]">
                          {obj.classification}
                        </p>
                      </div>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#090B1B]/60 text-[#A5A7C4] transition-colors group-hover:border-[#50C6E8]/40 group-hover:text-[#7FD8F0]">
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="relative mt-4 flex-1">
                  <EmptyBlock
                    icon={<Compass className="h-4 w-4" aria-hidden="true" />}
                    title="No objects explored yet"
                    description="Open a celestial dossier to add it to your personal observatory log."
                    href="/explorer"
                    actionLabel="Browse the catalog"
                  />
                </div>
              )}

              <Link
                href="/explorer"
                className="relative mt-4 inline-flex items-center gap-1.5 border-t border-[#A5A7C4]/10 pt-4 text-xs font-medium text-[#7FD8F0] transition-colors hover:text-[#F5F4FF]"
              >
                <span>Explore more objects</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </Reveal>

          {/* Recently opened journeys */}
          <Reveal delay={0.06} className="h-full lg:col-span-4">
            <Card className="relative flex h-full flex-col overflow-hidden rounded-[28px] p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/14 blur-[80px]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Journeys In Motion</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                    Recently Opened
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#6D4AFF]/12 text-[#A78BFA]">
                  <Route className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {recentJourneys.length > 0 ? (
                <div className="relative mt-4 flex-1 space-y-3">
                  {recentJourneys.map(
                    ({
                      journey,
                      state,
                      total,
                      done,
                      complete,
                      currentIndex,
                      currentChapter,
                      percent,
                    }) => (
                      <Link
                        key={journey.id}
                        href={`/journeys/${journey.id}`}
                        className="group block rounded-[18px] border border-white/8 bg-[#090B1B]/45 p-3.5 transition-all duration-300 hover:border-[#A78BFA]/35 hover:bg-[#101329]/70"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] tracking-[0.1em] text-[#A78BFA] uppercase">
                              {complete
                                ? 'Journey complete'
                                : state?.paused
                                  ? 'Paused'
                                  : 'In progress'}{' '}
                              · {journey.difficulty}
                            </p>
                            <p className="mt-1 line-clamp-2 font-display text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                              {journey.title}
                            </p>
                          </div>
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#A5A7C4] transition-colors group-hover:border-[#50C6E8]/40 group-hover:text-[#7FD8F0]">
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3 text-[11px]">
                          <span className="truncate text-[#A5A7C4]">
                            {complete
                              ? 'Expedition complete'
                              : `Chapter ${Math.min(currentIndex + 1, total)}${currentChapter ? `: ${currentChapter.title}` : ''}`}
                          </span>
                          <span className="shrink-0 font-mono text-[#7FD8F0] tabular-nums">
                            {done}/{total}
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#04060F] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8]"
                            style={{ width: `${percent}%` }}
                          />
                        </div>

                        <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#F5F4FF]">
                          {complete
                            ? 'Review journey'
                            : state
                              ? 'Resume journey'
                              : 'Continue journey'}
                          <ArrowRight
                            className="h-3 w-3 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    )
                  )}
                </div>
              ) : (
                <div className="relative mt-4 flex-1">
                  <EmptyBlock
                    icon={<Route className="h-4 w-4" aria-hidden="true" />}
                    title="No journey underway"
                    description="Start a guided expedition to track chapters and resume later."
                    href="/journeys"
                    actionLabel="Browse journeys"
                  />
                </div>
              )}

              <Link
                href="/journeys"
                className="relative mt-4 inline-flex items-center gap-1.5 border-t border-[#A5A7C4]/10 pt-4 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
              >
                <span>All guided journeys</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </Reveal>

          {/* In-progress lessons */}
          <Reveal delay={0.12} className="h-full lg:col-span-3">
            <Card className="relative flex h-full flex-col overflow-hidden rounded-[28px] p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#E5A952]/10 blur-[80px]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Study Shelf</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                    In Progress
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#E5A952]/25 bg-[#E5A952]/10 text-[#E5A952]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {inProgressLessons.length > 0 ? (
                <div className="relative mt-4 flex-1 space-y-3">
                  {inProgressLessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      href={`/learning/${lesson.id}`}
                      className="group block rounded-[16px] border border-white/8 bg-[#090B1B]/45 p-3.5 transition-all duration-300 hover:border-[#50C6E8]/35 hover:bg-[#101329]/70"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.06em] text-[#7FD8F0]">
                        <span className="truncate">{lesson.category}</span>
                        <span className="shrink-0 text-[#A5A7C4]">
                          {lesson.readMinutes} min
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 font-display text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                        {lesson.title}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-[#A5A7C4]">
                          <Circle
                            className="h-2.5 w-2.5 text-[#E5A952]"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          In progress
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#F5F4FF]">
                          Resume
                          <ArrowRight
                            className="h-3 w-3 text-[#50C6E8] transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="relative mt-4 flex-1">
                  {suggestedLesson ? (
                    <Link
                      href={`/learning/${suggestedLesson.id}`}
                      className="group block rounded-[18px] border border-dashed border-[#A5A7C4]/16 bg-[#090B1B]/35 px-4 py-4 transition-colors hover:border-[#50C6E8]/35"
                    >
                      <p className="font-mono text-[10px] tracking-[0.14em] text-[#E5A952] uppercase">
                        Suggested next
                      </p>
                      <p className="mt-1.5 font-display text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                        {suggestedLesson.title}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#A5A7C4]">
                        {suggestedLesson.readMinutes} min · {suggestedLesson.difficulty} ·{' '}
                        {suggestedLesson.category}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#7FD8F0] transition-colors group-hover:text-[#F5F4FF]">
                        <Play className="h-3 w-3" aria-hidden="true" />
                        Start lesson
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  ) : (
                    <EmptyBlock
                      icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
                      title="No lessons available"
                      description="Browse the Learning Hub for curated astronomy lessons."
                      href="/learning"
                      actionLabel="Open Learning Hub"
                    />
                  )}
                </div>
              )}

              <Link
                href="/learning"
                className="relative mt-4 inline-flex items-center gap-1.5 border-t border-[#A5A7C4]/10 pt-4 text-xs font-medium text-[#F0C377] transition-colors hover:text-[#F5F4FF]"
              >
                <span>Open Learning Hub</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* 3. Featured Exploration */}
      <section aria-labelledby="featured-exploration-heading" className="space-y-6">
        <SectionHeading
          eyebrow="Featured Exploration"
          title="A closer look at the cosmos"
          description="One highlighted target at a time, ready to inspect as an observatory image or an interactive 3D stage."
          headingId="featured-exploration-heading"
          actionHref="/explorer"
          actionLabel="Open Cosmic Explorer"
        />

        <div className="abyss-border-glow relative grid overflow-hidden rounded-[30px] border border-white/10 bg-[#080B1B] shadow-[0_40px_100px_-48px_rgba(1,3,10,0.97)] lg:grid-cols-12">
          {/* Immersive image / 3D preview — kept outside motion wrappers so fallback fullscreen can cover the viewport */}
          <div className="relative min-h-[320px] bg-[#04060F] sm:min-h-[400px] lg:col-span-7 lg:min-h-[540px]">
            {featuredMode === '3d' ? (
              <div className="absolute inset-0">
                <Celestial3DViewer
                  preset={featuredTarget.modelPreset}
                  title={featuredTarget.name}
                  subtitle={`${featuredTarget.catalogDesignation} · ${featuredTarget.classification}`}
                  illustrativeLabel="Illustrative 3D visualization"
                  heightClassName="h-full"
                  className="h-full rounded-none border-0"
                  hideTitleOverlay
                />
              </div>
            ) : (
              <>
                <Image
                  src={EXPLORER_OBJECT_IMAGES[featuredTarget.imageKey]}
                  alt={featuredImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04060F] via-transparent to-[#04060F]/35" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
                  <span className="rounded-full border border-white/12 bg-[#070A1A]/70 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#C9CBE0] backdrop-blur-sm">
                    Observatory image
                  </span>
                  <span className="rounded-full border border-white/12 bg-[#070A1A]/70 px-3 py-1 font-mono text-[10px] text-[#7FD8F0] backdrop-blur-sm">
                    {featuredTarget.region}
                  </span>
                </div>
              </>
            )}

            {/* Preview mode switch */}
            <div
              role="group"
              aria-label="Featured object preview mode"
              className="absolute top-4 left-4 z-20 inline-flex items-center rounded-xl border border-white/14 bg-[#070A1A]/88 p-1 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.9)]"
            >
              <button
                type="button"
                onClick={() => setFeaturedMode('image')}
                aria-pressed={featuredMode === 'image'}
                className={
                  featuredMode === 'image'
                    ? 'rounded-lg bg-[#6D4AFF] px-2.5 py-1.5 text-[11px] font-semibold text-white'
                    : 'rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]'
                }
              >
                Image
              </button>
              <button
                type="button"
                onClick={() => setFeaturedMode('3d')}
                aria-pressed={featuredMode === '3d'}
                className={
                  featuredMode === '3d'
                    ? 'rounded-lg bg-[#6D4AFF] px-2.5 py-1.5 text-[11px] font-semibold text-white'
                    : 'rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]'
                }
              >
                3D Stage
              </button>
            </div>

            {featuredMode === 'image' && (
              <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
                <span className="rounded-full border border-white/12 bg-[#070A1A]/70 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#7FD8F0] uppercase backdrop-blur-sm">
                  {featuredTarget.category}
                </span>
              </div>
            )}
          </div>

          {/* Scientific context & actions */}
          <div className="relative flex flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-5 lg:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#6D4AFF]/16 blur-[90px]"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2">
                <p className="abyss-eyebrow">Featured Target</p>
                <span className="text-[#A5A7C4]/35" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[11px] text-[#C9CBE0]">
                  {featuredTarget.catalogDesignation}
                </span>
              </div>

              <h3 className="mt-3 font-display text-[clamp(2rem,3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#F5F4FF]">
                {featuredTarget.name}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#C4B5FD]">
                {featuredTarget.classification}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
                {featuredTarget.shortDescription}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-[#A5A7C4]/10 pt-5">
                {featuredTarget.keyFacts.slice(0, 4).map((fact) => (
                  <div key={fact.label} className="min-w-0">
                    <dt className="text-[11px] text-[#A5A7C4]">{fact.label}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                      {fact.value}
                    </dd>
                    <dd
                      className={
                        fact.dataKind === 'observed'
                          ? 'mt-0.5 font-mono text-[9px] tracking-[0.08em] text-[#7FD8F0] uppercase'
                          : 'mt-0.5 font-mono text-[9px] tracking-[0.08em] text-[#C4B5FD] uppercase'
                      }
                    >
                      {fact.dataKind === 'observed'
                        ? 'Observed data'
                        : 'Model-derived'}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/explorer/${featuredTarget.slug}`}
                  className="abyss-liquid group inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span>Explore {featuredTarget.name}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => openCompanion(overviewCompanionContext)}
                >
                  <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                  <span>Ask Abyss AI</span>
                </Button>
              </div>

              {moreFeaturedTargets.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#A5A7C4]/75 uppercase">
                    More highlights
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {moreFeaturedTargets.map((target) => (
                      <Link
                        key={target.slug}
                        href={`/explorer/${target.slug}`}
                        className="abyss-pill group inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 text-[11px] font-medium text-[#E4E2F5] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
                      >
                        <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#090B1B]">
                          <Image
                            src={EXPLORER_OBJECT_IMAGES[target.imageKey]}
                            alt=""
                            aria-hidden="true"
                            fill
                            sizes="24px"
                            referrerPolicy="no-referrer"
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        </span>
                        {target.name}
                        <ArrowUpRight
                          className="h-3 w-3 text-[#A78BFA]"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Quick Access */}
      <section aria-labelledby="quick-access-heading" className="space-y-6">
        <SectionHeading
          eyebrow="Quick Access"
          title="Move through the observatory"
          description="Jump directly into the four core workspaces: explore, experiment, travel, and study."
          headingId="quick-access-heading"
        />

        <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {quickAccessItems.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.href} className="h-full">
                <Link
                  href={item.href}
                  className="abyss-card abyss-card-hover group relative isolate flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-[26px] p-5 sm:p-6"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    aria-hidden="true"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    referrerPolicy="no-referrer"
                    className="object-cover opacity-35 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#080B1B] via-[#080B1B]/78 to-[#080B1B]/35"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#6D4AFF]/22 blur-[70px] transition-opacity duration-500 group-hover:opacity-100 sm:opacity-60"
                  />

                  <div className="relative flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/14 bg-[#070A1A]/70 text-[#7FD8F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-white/12 bg-[#070A1A]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#C9CBE0]">
                      {item.meta}
                    </span>
                  </div>

                  <div className="relative mt-8">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#A78BFA] uppercase">
                      {item.eyebrow}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#B9BBD4]">
                      {item.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F4FF] transition-colors group-hover:text-[#7FD8F0]">
                      Open
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* 5. Learning Activity */}
      <section aria-labelledby="learning-activity-heading" className="space-y-6">
        <SectionHeading
          eyebrow="Learning Activity"
          title="Your observatory log"
          description="A truthful snapshot of what you have explored, completed, and tested — computed from your saved progress."
          headingId="learning-activity-heading"
          actionHref="/progress"
          actionLabel="Full progress report"
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Mastery + activity summary */}
          <Reveal className="h-full lg:col-span-5">
            <Card className="relative flex h-full flex-col overflow-hidden rounded-[28px] p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#6D4AFF]/16 blur-[90px]"
              />
              <div className="relative flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Activity Summary</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                    Observatory Mastery
                  </h3>
                </div>
                <Link
                  href="/progress"
                  className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[#C4B5FD] transition-colors hover:text-white"
                >
                  <span>Details</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative mt-6 flex flex-wrap items-center gap-5 sm:flex-nowrap">
                <div className="relative h-28 w-28 shrink-0">
                  <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="rgba(165,167,196,0.12)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="url(#overview-mastery-ring)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 50}
                      strokeDashoffset={
                        2 * Math.PI * 50 * (1 - Math.min(100, Math.max(0, masteryPercent)) / 100)
                      }
                    />
                    <defs>
                      <linearGradient
                        id="overview-mastery-ring"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#6D4AFF" />
                        <stop offset="55%" stopColor="#A78BFA" />
                        <stop offset="100%" stopColor="#50C6E8" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-bold text-[#F5F4FF] tabular-nums">
                      {masteryPercent}%
                    </span>
                    <span className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-[#A5A7C4] uppercase">
                      Overall
                    </span>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F5F4FF]">
                    {progress.completedJourneyIds.length} of {COSMIC_JOURNEYS.length}{' '}
                    journeys completed
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                    Weighted across explored objects, completed chapters, finished
                    lessons, and simulations run.
                  </p>
                </div>
              </div>

              <div className="relative mt-6 grid grid-cols-2 gap-3">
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

              <div
                className={
                  hydrated
                    ? 'relative mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#A5A7C4]/10 pt-4 text-[11px] text-[#A5A7C4]'
                    : 'relative mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#A5A7C4]/10 pt-4 text-[11px] text-[#A5A7C4]/70'
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  <Bookmark
                    className="h-3.5 w-3.5 text-[#E5A952]"
                    aria-hidden="true"
                  />
                  {progress.bookmarkedObjectIds.length} saved bookmarks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <History
                    className="h-3.5 w-3.5 text-[#50C6E8]"
                    aria-hidden="true"
                  />
                  Last active in{' '}
                  {MODULE_LABELS[progress.lastActiveModule] ?? 'Observatory'}
                </span>
              </div>
            </Card>
          </Reveal>

          <div className="flex flex-col gap-5 lg:col-span-7 lg:gap-6">
            {/* Journey progress */}
            <Reveal delay={0.06}>
              <Card className="relative overflow-hidden rounded-[28px] p-6 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[80px]"
                />
                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="abyss-eyebrow">Journey Progress</p>
                    <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                      Guided Expeditions
                    </h3>
                  </div>
                  <Link
                    href="/journeys"
                    className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[#C4B5FD] transition-colors hover:text-white"
                  >
                    <span>All journeys</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="relative mt-5 space-y-4">
                  {journeySnapshots.map((snapshot) => (
                    <div key={snapshot.journey.id}>
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                        <Link
                          href={`/journeys/${snapshot.journey.id}`}
                          className="group inline-flex min-w-0 items-center gap-2 font-medium text-[#F5F4FF] transition-colors hover:text-[#C4B5FD]"
                        >
                          <span className="truncate">
                            {snapshot.journey.title}
                          </span>
                          <ArrowUpRight
                            className="h-3 w-3 shrink-0 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                        <span className="shrink-0 font-mono text-[11px] text-[#7FD8F0] tabular-nums">
                          {snapshot.done} / {snapshot.total} chapters
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#04060F] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8]"
                            style={{ width: `${snapshot.percent}%` }}
                          />
                        </div>
                        <span className="w-20 shrink-0 text-right font-mono text-[10px] text-[#A5A7C4] tabular-nums">
                          {snapshot.complete
                            ? 'Complete'
                            : snapshot.percent > 0
                              ? `${snapshot.percent}%`
                              : 'Not started'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Reveal>

            {/* Quiz performance */}
            <Reveal delay={0.12} className="flex-1">
              <Card
                variant="elevated"
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-6 sm:p-7"
              >
                <div
                  aria-hidden="true"
                  className="abyss-animate-glow pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 rounded-full bg-[#6D4AFF]/22 blur-[90px]"
                />
                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="abyss-eyebrow">Quiz Performance</p>
                    <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                      Knowledge Checks
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#E5A952]/25 bg-[#E5A952]/10 text-[#E5A952]">
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                {quizSummary.recordsCount > 0 ? (
                  <div className="relative mt-5">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F4FF] tabular-nums">
                          {quizSummary.bestAccuracy ?? 0}
                          <span className="ml-0.5 text-lg font-semibold text-[#A78BFA]">
                            %
                          </span>
                        </p>
                        <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-[#A5A7C4] uppercase">
                          Best-score accuracy
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <div className="abyss-neumo-inset rounded-xl px-3 py-2 text-right">
                          <p className="font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                            {quizSummary.attemptsTotal}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#A5A7C4]">
                            Attempts
                          </p>
                        </div>
                        <div className="abyss-neumo-inset rounded-xl px-3 py-2 text-right">
                          <p className="font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                            {quizSummary.recordsCount}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#A5A7C4]">
                            Quizzes
                          </p>
                        </div>
                      </div>
                    </div>

                    {quizSummary.latest && (
                      <div className="mt-5 rounded-2xl border border-white/8 bg-[#090B1B]/50 px-4 py-3">
                        <p className="font-mono text-[10px] tracking-[0.12em] text-[#A5A7C4] uppercase">
                          Latest result
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-3">
                          <span className="truncate text-xs text-[#E4E2F5]">
                            {quizSummary.latest.title}
                          </span>
                          <span className="shrink-0 font-mono text-xs font-semibold text-[#F5F4FF] tabular-nums">
                            {quizSummary.latest.score}/
                            {quizSummary.latest.total}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative mt-5 flex flex-1 flex-col items-start justify-center gap-2 rounded-2xl border border-dashed border-[#A5A7C4]/16 bg-[#090B1B]/35 px-4 py-5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#090B1B]/60 text-[#E5A952]">
                      <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="font-display text-sm font-semibold text-[#F5F4FF]">
                      No quizzes recorded yet
                    </p>
                    <p className="text-xs leading-relaxed text-[#A5A7C4]">
                      Complete a lesson or journey to record your first knowledge
                      check.
                    </p>
                  </div>
                )}

                <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#A5A7C4]/10 pt-4 text-xs">
                  <Link
                    href="/learning"
                    className="inline-flex items-center gap-1.5 font-medium text-[#7FD8F0] transition-colors hover:text-[#F5F4FF]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Learning Hub</span>
                  </Link>
                  <Link
                    href="/progress"
                    className="inline-flex items-center gap-1.5 font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Review activity history</span>
                  </Link>
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* AI Companion entry strip */}
      <Reveal>
        <section
          aria-label="Abyss AI learning companion"
          className="abyss-border-glow relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0E21]/70 p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-[#6D4AFF]/22 blur-[90px]"
          />
          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <span className="abyss-liquid flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="abyss-eyebrow">AI Learning Companion</p>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                  Ask about {featuredTarget.name} or anything you discover
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#A5A7C4]">
                  Context-aware explanations grounded in real astrophysics
                  references and your current observatory focus.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {featuredTarget.suggestedQuestions[0] && (
                <button
                  type="button"
                  onClick={() =>
                    openCompanion(
                      overviewCompanionContext,
                      featuredTarget.suggestedQuestions[0]
                    )
                  }
                  className="group inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-[#090B1B]/55 px-4 py-2.5 text-left text-xs text-[#E4E2F5] transition-colors hover:border-[#A78BFA]/40 hover:text-white"
                >
                  <span className="line-clamp-1">
                    {featuredTarget.suggestedQuestions[0]}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              )}
              <Button
                variant="primary"
                size="md"
                onClick={() => openCompanion(overviewCompanionContext)}
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Open Companion</span>
              </Button>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
