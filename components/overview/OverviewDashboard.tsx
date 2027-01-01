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
import { EXPLORER_OBJECT_IMAGES } from '@/lib/data/media-assets';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import { CELESTIAL_OBJECTS } from '@/lib/data/celestial-catalog';
import { computeOverallMasteryPercent } from '@/lib/storage';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui';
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
        className="flex h-full w-full items-center justify-center bg-[#070a0e] p-6 font-mono text-xs text-[#96a1aa]"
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
  title,
  description,
  headingId,
  actionHref,
  actionLabel,
}: {
  title: string;
  description: string;
  headingId: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-4 border-t border-[#f1e9d8]/12 pt-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-3xl">
        <h2
          id={headingId}
          className="font-display text-[clamp(1.7rem,2.7vw,2.35rem)] leading-[1.05] tracking-[-0.02em] text-[#f1e9d8]"
        >
          {title}
        </h2>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
          {description}
        </p>
      </div>

      {actionHref && actionLabel && (
        <Link href={actionHref} className="atlas-link shrink-0 pb-1">
          <span>{actionLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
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
    <div className="flex flex-col items-start gap-2 border border-dashed border-[#f1e9d8]/16 px-4 py-5">
      <span className="flex h-8 w-8 items-center justify-center border border-[#f1e9d8]/12 text-[#62c7d6]">
        {icon}
      </span>
      <p className="mt-1 font-display text-base text-[#f1e9d8]">{title}</p>
      <p className="text-xs leading-relaxed text-[#96a1aa]">{description}</p>
      <Link href={href} className="atlas-link mt-1">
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
    },
    {
      href: '/physics-lab',
      title: 'Physics Lab',
      eyebrow: 'Experiment',
      description:
        'Test orbital mechanics, gravitational lensing, relativity and stellar models.',
      meta: '3 physics labs',
      icon: Atom,
    },
    {
      href: '/journeys',
      title: 'Journey Mode',
      eyebrow: 'Travel',
      description:
        'Step through guided multi-chapter expeditions with interactive checkpoints.',
      meta: `${COSMIC_JOURNEYS.length} journeys`,
      icon: Route,
    },
    {
      href: '/learning',
      title: 'Learning Hub',
      eyebrow: 'Study',
      description:
        'Read illustrated lessons, review diagrams, and check understanding with quizzes.',
      meta: `${ASTRONOMY_LESSONS.length} lessons`,
      icon: BookOpen,
    },
  ];

  const featuredImageAlt = featuredTarget.imageAlt;

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-6 lg:px-8">
      {/* 1. Personal Observatory Briefing */}
      <section
        aria-label="Your personal observatory"
        className="border-b border-[#f1e9d8]/12 pb-10 pt-2 lg:pb-14"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1e9d8]/10 pb-4">
          <span className="inline-flex items-center gap-2.5">
            <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#62c7d6]" />
            <span className="atlas-kicker text-[#8ad6e2]">Digital Observatory</span>
          </span>
          {dateLabel && (
            <span className="inline-flex items-center gap-2 text-xs text-[#96a1aa]">
              <CalendarDays className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
              {dateLabel}
            </span>
          )}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <h1 className="font-display text-[clamp(2.65rem,5.3vw,4.7rem)] leading-[1.02] tracking-[-0.02em] text-[#f1e9d8]">
              {greetingName ? (
                <>
                  <span className="block">Welcome back,</span>
                  <span className="mt-1 block text-[#e3a64b]">
                    {greetingName}.
                  </span>
                </>
              ) : (
                <>
                  <span className="block">Your window into the</span>{' '}
                  <span className="mt-1 block text-[#e3a64b]">
                    deep universe.
                  </span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#c9c6b8]">
              {greetingName
                ? `Your personal observatory is ready. Pick up from ${continueObject.name}, revisit your journeys, or explore ${ALL_DOSSIER_OBJECTS.length} curated celestial dossiers.`
                : `Explore ${ALL_DOSSIER_OBJECTS.length} curated celestial dossiers, guided journeys, and deterministic physics simulations from one personal observatory.`}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/explorer/${continueObject.slug}`}
                className="atlas-cta group"
              >
                <Orbit className="h-4 w-4" aria-hidden="true" />
                <span>Continue Exploring</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link href="/explorer" className="atlas-cta atlas-cta-outline">
                <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <span>Explore Catalog</span>
              </Link>

              <button
                type="button"
                onClick={() => openCompanion(overviewCompanionContext)}
                className="atlas-cta atlas-cta-quiet"
              >
                <MessageSquare className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                <span>Ask Abyss AI</span>
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#96a1aa]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                Last explored: {continueObject.name}
              </span>
              <span aria-hidden="true" className="text-[#96a1aa]/45">
                ·
              </span>
              <span>
                {persistenceProvider === 'supabase'
                  ? 'Progress synced to your account'
                  : 'Progress saved on this device'}
              </span>
            </div>
          </div>

          <aside className="atlas-panel min-w-0 p-4 sm:p-5 lg:col-span-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#f1e9d8]/10 pb-3">
              <h2 className="atlas-kicker text-[#f1e9d8]">Current focus</h2>
              <Link href="/explorer" className="atlas-link min-h-10">
                <span>Catalog</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <Link
              href={`/explorer/${continueObject.slug}`}
              className="group mt-4 block"
            >
              <div className="atlas-frame">
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[continueObject.imageKey]}
                    alt={continueObject.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-[#05080b]/15 to-[#05080b]/35"
                  />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                    <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-2 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                      {continueObject.category}
                    </span>
                    <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-2 py-1 font-mono text-xs text-[#c9c6b8]">
                      {continueObject.catalogDesignation}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate font-display text-2xl leading-tight text-[#f1e9d8]">
                        {continueObject.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#c9c6b8]">
                        {continueObject.classification}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#f1e9d8]/20 bg-[#070b0f]/85 text-[#f1e9d8] group-hover:border-[#62c7d6]/60 group-hover:text-[#8ad6e2]">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#96a1aa]">Observatory mastery</span>
                <span className="font-mono text-[#8ad6e2] tabular-nums">
                  {masteryPercent}%
                </span>
              </div>
              <div className="atlas-progress mt-2">
                <span style={{ width: `${masteryPercent}%` }} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 border-t border-l border-[#f1e9d8]/10 text-xs">
              <div className="border-r border-b border-[#f1e9d8]/10 px-3 py-2.5">
                <p className="text-[#96a1aa]">Objects explored</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#f1e9d8] tabular-nums">
                  {progress.exploredObjectIds.length}
                  <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                    / {CELESTIAL_OBJECTS.length}
                  </span>
                </p>
              </div>
              <div className="border-r border-b border-[#f1e9d8]/10 px-3 py-2.5">
                <p className="text-[#96a1aa]">Lessons completed</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#f1e9d8] tabular-nums">
                  {progress.completedLessonIds.length}
                  <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                    / {ASTRONOMY_LESSONS.length}
                  </span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. Continue Learning */}
      <section aria-labelledby="continue-learning-heading" className="mt-14 lg:mt-20">
        <SectionHeading
          title="Pick up where you left off"
          description="Your latest objectives, journeys, and open lessons — drawn directly from your saved observatory log."
          headingId="continue-learning-heading"
          actionHref="/progress"
          actionLabel="View progress"
        />

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Recently explored objects */}
          <div className="atlas-panel flex h-full flex-col p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#f1e9d8]/10 pb-4">
              <div>
                <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                  Recently explored
                </h3>
                <p className="mt-1 text-xs text-[#96a1aa]">
                  {recentlyExplored.length > 0
                    ? `${recentlyExplored.length} ${recentlyExplored.length === 1 ? 'object' : 'objects'} in your log`
                    : 'Your observation log is empty'}
                </p>
              </div>
              <History className="h-4 w-4 shrink-0 text-[#62c7d6]" aria-hidden="true" />
            </div>

            {recentlyExplored.length > 0 ? (
              <div className="mt-2 flex-1">
                {recentlyExplored.slice(0, 4).map((obj) => (
                  <Link
                    key={obj.slug}
                    href={`/explorer/${obj.slug}`}
                    className="group flex items-center gap-3 border-b border-[#f1e9d8]/8 py-3 last:border-b-0"
                  >
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-[#f1e9d8]/12 bg-[#0b0f14]">
                      <Image
                        src={EXPLORER_OBJECT_IMAGES[obj.imageKey]}
                        alt={obj.imageAlt}
                        fill
                        sizes="64px"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                        {obj.category} · {obj.catalogDesignation}
                      </p>
                      <p className="mt-0.5 truncate font-display text-base text-[#f1e9d8] group-hover:text-[#e8be7e]">
                        {obj.name}
                      </p>
                      <p className="truncate text-xs text-[#96a1aa]">
                        {obj.classification}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#96a1aa] group-hover:text-[#8ad6e2]"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex-1">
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
              className="atlas-link mt-4 border-t border-[#f1e9d8]/10 pt-4"
            >
              <span>Explore more objects</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Recently opened journeys */}
          <div className="atlas-panel flex h-full flex-col p-5 sm:p-6 lg:col-span-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#f1e9d8]/10 pb-4">
              <div>
                <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                  Journeys in motion
                </h3>
                <p className="mt-1 text-xs text-[#96a1aa]">
                  Latest guided expeditions
                </p>
              </div>
              <Route className="h-4 w-4 shrink-0 text-[#e3a64b]" aria-hidden="true" />
            </div>

            {recentJourneys.length > 0 ? (
              <div className="mt-2 flex-1">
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
                      className="group block border-b border-[#f1e9d8]/8 py-4 last:border-b-0"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-xs tracking-[0.03em] text-[#e3a64b] uppercase">
                            {complete
                              ? 'Complete'
                              : state?.paused
                                ? 'Paused'
                                : 'In progress'}{' '}
                            · {journey.difficulty}
                          </p>
                          <p className="mt-1 font-display text-base leading-snug text-[#f1e9d8] group-hover:text-[#e8be7e]">
                            {journey.title}
                          </p>
                        </div>
                        <ArrowUpRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#96a1aa] group-hover:text-[#8ad6e2]"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-2 truncate text-xs text-[#96a1aa]">
                        {complete
                          ? 'Expedition complete'
                          : `Chapter ${Math.min(currentIndex + 1, total)}${currentChapter ? `: ${currentChapter.title}` : ''}`}
                      </p>

                      <div className="mt-2 flex items-center gap-3">
                        <div className="atlas-progress flex-1">
                          <span style={{ width: `${percent}%` }} />
                        </div>
                        <span className="w-12 shrink-0 text-right font-mono text-xs text-[#8ad6e2] tabular-nums">
                          {done}/{total}
                        </span>
                      </div>

                      <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#f1e9d8]">
                        {complete
                          ? 'Review journey'
                          : state
                            ? 'Resume journey'
                            : 'Continue journey'}
                        <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                      </span>
                    </Link>
                  )
                )}
              </div>
            ) : (
              <div className="mt-4 flex-1">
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
              className="atlas-link mt-4 border-t border-[#f1e9d8]/10 pt-4 text-[#e8be7e] hover:text-[#f1e9d8]"
            >
              <span>All guided journeys</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* In-progress lessons */}
          <div className="atlas-panel flex h-full flex-col p-5 sm:p-6 lg:col-span-3">
            <div className="flex items-center justify-between gap-3 border-b border-[#f1e9d8]/10 pb-4">
              <div>
                <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                  Study shelf
                </h3>
                <p className="mt-1 text-xs text-[#96a1aa]">
                  Open lessons and next reads
                </p>
              </div>
              <BookOpen className="h-4 w-4 shrink-0 text-[#e3a64b]" aria-hidden="true" />
            </div>

            {inProgressLessons.length > 0 ? (
              <div className="mt-2 flex-1">
                {inProgressLessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={`/learning/${lesson.id}`}
                    className="group block border-b border-[#f1e9d8]/8 py-3.5 last:border-b-0"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#8ad6e2]">
                      <span className="truncate">{lesson.category}</span>
                      <span className="shrink-0 text-[#96a1aa]">
                        {lesson.readMinutes} min
                      </span>
                    </div>
                    <p className="mt-1 font-display text-base leading-snug text-[#f1e9d8] group-hover:text-[#e8be7e]">
                      {lesson.title}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#f1e9d8]">
                      Resume
                      <ArrowRight className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex-1">
                {suggestedLesson ? (
                  <Link
                    href={`/learning/${suggestedLesson.id}`}
                    className="group block border border-dashed border-[#f1e9d8]/16 px-4 py-4 hover:border-[#62c7d6]/45"
                  >
                    <p className="font-mono text-xs tracking-[0.03em] text-[#e3a64b] uppercase">
                      Suggested next
                    </p>
                    <p className="mt-1.5 font-display text-base leading-snug text-[#f1e9d8] group-hover:text-[#e8be7e]">
                      {suggestedLesson.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#96a1aa]">
                      {suggestedLesson.readMinutes} min · {suggestedLesson.difficulty} ·{' '}
                      {suggestedLesson.category}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#8ad6e2] group-hover:text-[#f1e9d8]">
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
              className="atlas-link mt-4 border-t border-[#f1e9d8]/10 pt-4 text-[#e8be7e] hover:text-[#f1e9d8]"
            >
              <span>Open Learning Hub</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured Exploration */}
      <section aria-labelledby="featured-exploration-heading" className="mt-14 lg:mt-20">
        <SectionHeading
          title="A closer look at the cosmos"
          description="One highlighted target at a time, ready to inspect as an observatory image or an interactive 3D stage."
          headingId="featured-exploration-heading"
          actionHref="/explorer"
          actionLabel="Open Cosmic Explorer"
        />

        <div className="atlas-frame mt-6 grid lg:grid-cols-12">
          {/* Stage — kept outside motion wrappers so fallback fullscreen can cover the viewport */}
          <div className="relative min-h-[340px] bg-[#05080b] sm:min-h-[430px] lg:col-span-7 lg:min-h-[580px]">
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
                  fallbackImageSrc={EXPLORER_OBJECT_IMAGES[featuredTarget.imageKey]}
                  fallbackImageAlt={featuredImageAlt}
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
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-transparent to-[#05080b]/45"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
                  <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-3 py-1 font-mono text-xs text-[#c9c6b8]">
                    Observatory image
                  </span>
                  <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-3 py-1 font-mono text-xs text-[#8ad6e2]">
                    {featuredTarget.region}
                  </span>
                </div>
              </>
            )}

            {/* Preview mode switch */}
            <div
              role="group"
              aria-label="Featured object preview mode"
              className="absolute top-4 left-4 z-20 inline-flex items-center gap-1 border border-[#f1e9d8]/16 bg-[#070b0f]/95 p-1"
            >
              <button
                type="button"
                onClick={() => setFeaturedMode('image')}
                aria-pressed={featuredMode === 'image'}
                className="atlas-tab"
              >
                Image
              </button>
              <button
                type="button"
                onClick={() => setFeaturedMode('3d')}
                aria-pressed={featuredMode === '3d'}
                className="atlas-tab"
              >
                3D Stage
              </button>
            </div>

            {featuredMode === 'image' && (
              <span className="absolute top-4 right-4 z-10 border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-3 py-1.5 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                {featuredTarget.category}
              </span>
            )}
          </div>

          {/* Scientific context & actions */}
          <div className="flex flex-col justify-between gap-8 border-t border-[#f1e9d8]/12 p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:p-9">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="atlas-kicker text-[#e3a64b]">Featured target</span>
                <span aria-hidden="true" className="text-[#96a1aa]/45">
                  ·
                </span>
                <span className="font-mono text-xs text-[#c9c6b8]">
                  {featuredTarget.catalogDesignation}
                </span>
              </div>

              <h3 className="mt-3 font-display text-[clamp(2rem,3vw,2.85rem)] leading-[1.04] tracking-[-0.02em] text-[#f1e9d8]">
                {featuredTarget.name}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#e8be7e]">
                {featuredTarget.classification}
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-[#96a1aa]">
                {featuredTarget.shortDescription}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#f1e9d8]/10 pt-5">
                {featuredTarget.keyFacts.slice(0, 4).map((fact) => (
                  <div key={fact.label} className="min-w-0">
                    <dt className="text-xs text-[#96a1aa]">{fact.label}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#f1e9d8] tabular-nums">
                      {fact.value}
                    </dd>
                    <dd
                      className={
                        fact.dataKind === 'observed'
                          ? 'mt-1 font-mono text-xs tracking-[0.02em] text-[#8ad6e2] uppercase'
                          : 'mt-1 font-mono text-xs tracking-[0.02em] text-[#e8be7e] uppercase'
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

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/explorer/${featuredTarget.slug}`}
                  className="atlas-cta group"
                >
                  <span>Explore {featuredTarget.name}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => openCompanion(overviewCompanionContext)}
                >
                  <Sparkles className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                  <span>Ask Abyss AI</span>
                </Button>
              </div>

              {moreFeaturedTargets.length > 0 && (
                <div className="mt-6 border-t border-[#f1e9d8]/10 pt-4">
                  <p className="atlas-kicker">More highlights</p>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2">
                    {moreFeaturedTargets.map((target) => (
                      <Link
                        key={target.slug}
                        href={`/explorer/${target.slug}`}
                        className="group inline-flex items-center gap-2 text-xs font-medium text-[#e4ddce] hover:text-[#f1e9d8]"
                      >
                        <span className="relative h-6 w-6 shrink-0 overflow-hidden border border-[#f1e9d8]/12 bg-[#0b0f14]">
                          <Image
                            src={EXPLORER_OBJECT_IMAGES[target.imageKey]}
                            alt=""
                            aria-hidden="true"
                            fill
                            sizes="24px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </span>
                        {target.name}
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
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
      <section aria-labelledby="quick-access-heading" className="mt-14 lg:mt-20">
        <SectionHeading
          title="Move through the observatory"
          description="Jump directly into the four core workspaces: explore, experiment, travel, and study."
          headingId="quick-access-heading"
        />

        <div className="mt-6 grid grid-cols-1 border-t border-l border-[#f1e9d8]/12 sm:grid-cols-2 xl:grid-cols-4">
          {quickAccessItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-[220px] flex-col justify-between border-r border-b border-[#f1e9d8]/12 bg-[#0b1015]/55 p-5 transition-colors hover:bg-[#111820] sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-xs text-[#e3a64b]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Icon className="h-5 w-5 text-[#8ad6e2]" aria-hidden="true" />
                </div>

                <div className="mt-8">
                  <p className="font-mono text-xs tracking-[0.03em] text-[#e3a64b] uppercase">
                    {item.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl leading-tight text-[#f1e9d8]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#96a1aa]">
                    {item.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#f1e9d8]/10 pt-3 text-xs">
                    <span className="font-mono text-[#c9c6b8]">{item.meta}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
                      Open
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#e3a64b] transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Learning Activity */}
      <section aria-labelledby="learning-activity-heading" className="mt-14 lg:mt-20">
        <SectionHeading
          title="Your observatory log"
          description="A truthful snapshot of what you have explored, completed, and tested — computed from your saved progress."
          headingId="learning-activity-heading"
          actionHref="/progress"
          actionLabel="Full progress report"
        />

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Mastery + activity summary */}
          <div className="atlas-panel flex h-full flex-col p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                  Observatory mastery
                </h3>
                <p className="mt-1 text-xs text-[#96a1aa]">Activity summary</p>
              </div>
              <Link href="/progress" className="atlas-link">
                <span>Details</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 sm:flex-nowrap">
              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="rgba(241, 233, 216,0.12)"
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
                    <linearGradient id="overview-mastery-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#e3a64b" />
                      <stop offset="55%" stopColor="#e3a64b" />
                      <stop offset="100%" stopColor="#62c7d6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold text-[#f1e9d8] tabular-nums">
                    {masteryPercent}%
                  </span>
                  <span className="mt-0.5 font-mono text-xs tracking-[0.03em] text-[#96a1aa] uppercase">
                    Overall
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#f1e9d8]">
                  {progress.completedJourneyIds.length} of {COSMIC_JOURNEYS.length}{' '}
                  journeys completed
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#96a1aa]">
                  Weighted across explored objects, completed chapters, finished
                  lessons, and simulations run.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 border-t border-l border-[#f1e9d8]/10">
              <div className="border-r border-b border-[#f1e9d8]/10 px-4 py-3.5">
                <p className="text-xs text-[#96a1aa]">Objects explored</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#f1e9d8] tabular-nums">
                  {progress.exploredObjectIds.length}
                  <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                    / {CELESTIAL_OBJECTS.length}
                  </span>
                </p>
              </div>
              <div className="border-r border-b border-[#f1e9d8]/10 px-4 py-3.5">
                <p className="text-xs text-[#96a1aa]">Chapters done</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#f1e9d8] tabular-nums">
                  {progress.completedChapterIds.length}
                  <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                    / {totalChapters}
                  </span>
                </p>
              </div>
              <div className="border-r border-b border-[#f1e9d8]/10 px-4 py-3.5">
                <p className="text-xs text-[#96a1aa]">Lessons read</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#f1e9d8] tabular-nums">
                  {progress.completedLessonIds.length}
                  <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                    / {ASTRONOMY_LESSONS.length}
                  </span>
                </p>
              </div>
              <div className="border-r border-b border-[#f1e9d8]/10 px-4 py-3.5">
                <p className="text-xs text-[#96a1aa]">Simulations run</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#f1e9d8] tabular-nums">
                  {progress.simulationsRunCount}
                </p>
              </div>
            </div>

            <div
              className={
                hydrated
                  ? 'mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#f1e9d8]/10 pt-4 text-xs text-[#96a1aa]'
                  : 'mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#f1e9d8]/10 pt-4 text-xs text-[#96a1aa]/70'
              }
            >
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                {progress.bookmarkedObjectIds.length} saved bookmarks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                Last active in{' '}
                {MODULE_LABELS[progress.lastActiveModule] ?? 'Observatory'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7 lg:gap-6">
            {/* Journey progress */}
            <div className="atlas-panel p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                    Guided expeditions
                  </h3>
                  <p className="mt-1 text-xs text-[#96a1aa]">Journey progress</p>
                </div>
                <Link href="/journeys" className="atlas-link">
                  <span>All journeys</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-5 space-y-4">
                {journeySnapshots.map((snapshot) => (
                  <div key={snapshot.journey.id}>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                      <Link
                        href={`/journeys/${snapshot.journey.id}`}
                        className="group inline-flex min-w-0 items-center gap-2 font-medium text-[#f1e9d8] hover:text-[#e8be7e]"
                      >
                        <span className="truncate">{snapshot.journey.title}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 text-[#e3a64b]"
                          aria-hidden="true"
                        />
                      </Link>
                      <span className="shrink-0 font-mono text-xs text-[#8ad6e2] tabular-nums">
                        {snapshot.done} / {snapshot.total} chapters
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="atlas-progress flex-1">
                        <span style={{ width: `${snapshot.percent}%` }} />
                      </div>
                      <span className="w-20 shrink-0 text-right font-mono text-xs text-[#96a1aa] tabular-nums">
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
            </div>

            {/* Quiz performance */}
            <div className="atlas-panel flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                    Knowledge checks
                  </h3>
                  <p className="mt-1 text-xs text-[#96a1aa]">Quiz performance</p>
                </div>
                <BarChart3 className="h-5 w-5 shrink-0 text-[#e3a64b]" aria-hidden="true" />
              </div>

              {quizSummary.recordsCount > 0 ? (
                <div className="mt-5">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-display text-4xl font-bold tracking-[-0.02em] text-[#f1e9d8] tabular-nums">
                        {quizSummary.bestAccuracy ?? 0}
                        <span className="ml-0.5 text-lg font-semibold text-[#e3a64b]">%</span>
                      </p>
                      <p className="mt-1 font-mono text-xs tracking-[0.03em] text-[#96a1aa] uppercase">
                        Best-score accuracy
                      </p>
                    </div>
                    <div className="flex gap-6">
                      <div className="text-right">
                        <p className="font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                          {quizSummary.attemptsTotal}
                        </p>
                        <p className="mt-0.5 text-xs text-[#96a1aa]">Attempts</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                          {quizSummary.recordsCount}
                        </p>
                        <p className="mt-0.5 text-xs text-[#96a1aa]">Quizzes</p>
                      </div>
                    </div>
                  </div>

                  {quizSummary.latest && (
                    <div className="mt-5 border-t border-[#f1e9d8]/10 pt-3">
                      <p className="font-mono text-xs tracking-[0.03em] text-[#96a1aa] uppercase">
                        Latest result
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-3">
                        <span className="truncate text-xs text-[#e4ddce]">
                          {quizSummary.latest.title}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-semibold text-[#f1e9d8] tabular-nums">
                          {quizSummary.latest.score}/{quizSummary.latest.total}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex flex-1 flex-col items-start justify-center gap-2 border border-dashed border-[#f1e9d8]/16 px-4 py-5">
                  <span className="flex h-9 w-9 items-center justify-center border border-[#f1e9d8]/12 text-[#e3a64b]">
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="font-display text-base text-[#f1e9d8]">
                    No quizzes recorded yet
                  </p>
                  <p className="text-xs leading-relaxed text-[#96a1aa]">
                    Complete a lesson or journey to record your first knowledge check.
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#f1e9d8]/10 pt-4 text-xs">
                <Link href="/learning" className="atlas-link">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Learning Hub</span>
                </Link>
                <Link href="/progress" className="atlas-link text-[#96a1aa] hover:text-[#f1e9d8]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Review activity history</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Companion entry strip */}
      <section
        aria-label="Abyss AI learning companion"
        className="atlas-panel mt-14 p-6 sm:p-8 lg:mt-20"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#e3a64b]/35 bg-[#e3a64b]/10 text-[#e3a64b]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[clamp(1.35rem,2vw,1.75rem)] leading-tight text-[#f1e9d8]">
                Ask about {featuredTarget.name} or anything you discover
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
                Context-aware explanations grounded in real astrophysics references
                and your current observatory focus.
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
                className="group inline-flex max-w-full items-center gap-2 border border-[#f1e9d8]/14 px-4 py-2.5 text-left text-xs text-[#e4ddce] transition-colors hover:border-[#e3a64b]/45 hover:text-white"
              >
                <span className="line-clamp-1">
                  {featuredTarget.suggestedQuestions[0]}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-[#e3a64b]"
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
    </div>
  );
}
