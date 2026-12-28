'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Compass,
  FlaskConical,
  History,
  LogIn,
  Orbit,
  Route,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { getObjectById } from '@/lib/data/celestial-catalog';
import {
  EXPLORER_OBJECTS,
  getExplorerObjectBySlug,
} from '@/lib/data/explorer-objects';
import { COSMIC_JOURNEYS, getJourneyBySlug } from '@/lib/data/journeys';
import { JOURNEY_COVER_IMAGES } from '@/lib/data/media-assets';
import { ASTRONOMY_LESSONS, getLessonBySlug } from '@/lib/data/curriculum';
import { computeOverallMasteryPercent } from '@/lib/storage';
import type { ModuleId } from '@/lib/types';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

const MODULE_LABELS: Record<ModuleId, string> = {
  explorer: 'Cosmic Explorer',
  physics: 'Physics Lab',
  journeys: 'Journey Mode',
  hub: 'Learning Hub',
  companion: 'Abyss AI',
};

const SIMULATION_MASTERY_TARGET = 5;

function formatTimestamp(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function resolveDisplayItem(id: string) {
  const explorerObj = getExplorerObjectBySlug(id);
  if (explorerObj) {
    return {
      id,
      name: explorerObj.name,
      subtitle: explorerObj.classification,
      href: `/explorer/${explorerObj.slug}`,
    };
  }
  const catalogObj = getObjectById(id);
  if (catalogObj) {
    return {
      id,
      name: catalogObj.name,
      subtitle: catalogObj.classification,
      href: '/explorer',
    };
  }
  return {
    id,
    name: id,
    subtitle: 'Celestial Target',
    href: '/explorer',
  };
}

function resolveQuizMeta(targetId: string, fallbackTitle?: string) {
  if (targetId.startsWith('journey:')) {
    const slug = targetId.replace('journey:', '');
    const journey = getJourneyBySlug(slug);
    return {
      title: journey?.title ?? fallbackTitle ?? slug,
      href: `/journeys/${journey?.id ?? slug}`,
      kindLabel: 'Journey Quiz',
    };
  }
  const lesson = getLessonBySlug(targetId);
  return {
    title: lesson?.title ?? fallbackTitle ?? targetId,
    href: lesson ? `/learning/${lesson.id}` : '/learning',
    kindLabel: 'Lesson Quiz',
  };
}

interface ActivityEntry {
  id: string;
  timeMs: number;
  timestamp: string;
  kind: 'quiz' | 'journey';
  title: string;
  detail: string;
  href: string;
}

function MasteryRing({ percent }: { percent: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative h-[168px] w-[168px] shrink-0">
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full -rotate-90"
        role="img"
        aria-label={`Observatory mastery ${clamped} percent`}
      >
        <defs>
          <linearGradient
            id="progress-mastery-gradient"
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
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(165,167,196,0.12)"
          strokeWidth="8"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="url(#progress-mastery-gradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
          style={{ filter: 'drop-shadow(0 0 6px rgba(109,74,255,0.55))' }}
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[18px] rounded-full border border-[#A5A7C4]/10"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p
          data-testid="progress-mastery-pct"
          className="font-display text-4xl font-bold tracking-tight text-[#F5F4FF] tabular-nums"
        >
          {clamped}
          <span className="ml-0.5 text-lg font-medium text-[#A78BFA]">%</span>
        </p>
        <span className="mt-0.5 font-mono text-[10px] tracking-[0.18em] text-[#A5A7C4] uppercase">
          Mastery
        </span>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const { user } = useAuth();
  const { progress, toggleBookmark, persistenceProvider } = useAbyss();

  const totalCatalogObjects = EXPLORER_OBJECTS.length;
  const totalChapters = COSMIC_JOURNEYS.reduce(
    (acc, j) => acc + j.chapters.length,
    0
  );
  const totalLessons = ASTRONOMY_LESSONS.length;
  const masteryPercent = computeOverallMasteryPercent(progress, {
    totalObjects: totalCatalogObjects,
    totalChapters,
    totalLessons,
  });

  const completedLessonsCount = progress.completedLessonIds.length;
  const completedJourneysCount = progress.completedJourneyIds.length;
  const completedStagesCount = progress.completedChapterIds.length;
  const exploredObjectsCount = progress.exploredObjectIds.length;
  const simulationsRunCount = progress.simulationsRunCount;

  const quizEntries = Object.values(progress.quizRecords);
  const totalQuizAttempts =
    progress.quizAttempts.length > 0
      ? progress.quizAttempts.length
      : quizEntries.reduce((sum, rec) => sum + (rec.attempts ?? 1), 0);

  const bestQuizPercent = quizEntries.reduce((best, rec) => {
    const pct = Math.round(
      (rec.bestScore / Math.max(1, rec.totalQuestions)) * 100
    );
    return Math.max(best, pct);
  }, 0);

  const recentLessons = progress.recentlyViewedLessonIds
    .map((id) => getLessonBySlug(id))
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));

  const rankLabel =
    masteryPercent >= 80
      ? 'Senior Observer'
      : masteryPercent >= 35
        ? 'Active Investigator'
        : 'New Explorer';

  const masterySignals = [
    {
      id: 'lessons',
      label: 'Lessons Completed',
      count: completedLessonsCount,
      total: totalLessons,
      weight: '30%',
      hint: `${completedLessonsCount} of ${totalLessons} curriculum lessons`,
      accent: 'from-[#6D4AFF] to-[#A78BFA]',
    },
    {
      id: 'stages',
      label: 'Journey Stages',
      count: completedStagesCount,
      total: totalChapters,
      weight: '30%',
      hint: `${completedStagesCount} of ${totalChapters} guided stages`,
      accent: 'from-[#A78BFA] to-[#50C6E8]',
    },
    {
      id: 'objects',
      label: 'Objects Explored',
      count: exploredObjectsCount,
      total: totalCatalogObjects,
      weight: '25%',
      hint: `${exploredObjectsCount} of ${totalCatalogObjects} catalog targets`,
      accent: 'from-[#50C6E8] to-[#7FD8F0]',
    },
    {
      id: 'simulations',
      label: 'Simulations Run',
      count: Math.min(simulationsRunCount, SIMULATION_MASTERY_TARGET),
      total: SIMULATION_MASTERY_TARGET,
      weight: '15%',
      hint: `${simulationsRunCount} total runs · counted up to ${SIMULATION_MASTERY_TARGET}`,
      accent: 'from-[#E5A952] to-[#F0C377]',
    },
  ];

  const milestones = [
    {
      id: 'first-contact',
      title: 'First Contact',
      description: 'Open and explore a celestial object in Cosmic Explorer.',
      achieved: exploredObjectsCount >= 1,
      label: `${Math.min(exploredObjectsCount, 1)} / 1 explored`,
      ratio: Math.min(1, exploredObjectsCount / 1),
      icon: Orbit,
    },
    {
      id: 'first-lesson',
      title: 'First Lesson Complete',
      description: 'Mark your first Learning Hub lesson as complete.',
      achieved: completedLessonsCount >= 1,
      label: `${Math.min(completedLessonsCount, 1)} / 1 lesson`,
      ratio: Math.min(1, completedLessonsCount / 1),
      icon: BookOpen,
    },
    {
      id: 'quiz-ace',
      title: 'Quiz Ace',
      description: 'Score 80% or higher on any knowledge check.',
      achieved: bestQuizPercent >= 80,
      label:
        quizEntries.length > 0
          ? `${bestQuizPercent}% best score`
          : 'No attempts yet',
      ratio: Math.min(1, bestQuizPercent / 80),
      icon: Target,
    },
    {
      id: 'curriculum-explorer',
      title: 'Curriculum Explorer',
      description: 'Complete three lessons across the astronomy library.',
      achieved: completedLessonsCount >= 3,
      label: `${Math.min(completedLessonsCount, 3)} / 3 lessons`,
      ratio: Math.min(1, completedLessonsCount / 3),
      icon: Sparkles,
    },
    {
      id: 'voyager',
      title: 'Voyager',
      description: 'Complete one full guided expedition from start to finish.',
      achieved: completedJourneysCount >= 1,
      label: `${Math.min(completedJourneysCount, 1)} / 1 journey`,
      ratio: Math.min(1, completedJourneysCount / 1),
      icon: Route,
    },
    {
      id: 'lab-experimenter',
      title: 'Lab Experimenter',
      description: 'Run five simulations in the Physics Lab.',
      achieved: simulationsRunCount >= SIMULATION_MASTERY_TARGET,
      label: `${Math.min(simulationsRunCount, SIMULATION_MASTERY_TARGET)} / ${SIMULATION_MASTERY_TARGET} runs`,
      ratio: Math.min(1, simulationsRunCount / SIMULATION_MASTERY_TARGET),
      icon: FlaskConical,
    },
  ];

  const activityEntries = React.useMemo<ActivityEntry[]>(() => {
    const entries: ActivityEntry[] = [];

    for (const attempt of progress.quizAttempts) {
      const timeMs = Date.parse(attempt.completedAt);
      if (Number.isNaN(timeMs)) continue;
      const meta = resolveQuizMeta(attempt.targetId, attempt.title);
      const pct = Math.round(
        (attempt.score / Math.max(1, attempt.totalQuestions)) * 100
      );
      entries.push({
        id: `quiz-${attempt.id}`,
        timeMs,
        timestamp: attempt.completedAt,
        kind: 'quiz',
        title: meta.title,
        detail: `${meta.kindLabel} · Scored ${attempt.score}/${attempt.totalQuestions} (${pct}%)`,
        href: meta.href,
      });
    }

    for (const [journeyId, state] of Object.entries(progress.journeyStates)) {
      const timeMs = Date.parse(state.lastVisitedAt);
      if (Number.isNaN(timeMs)) continue;
      const journey = COSMIC_JOURNEYS.find((j) => j.id === journeyId);
      entries.push({
        id: `journey-${journeyId}`,
        timeMs,
        timestamp: state.lastVisitedAt,
        kind: 'journey',
        title: journey?.title ?? journeyId,
        detail: `Visited stage ${state.currentStageIndex + 1}${state.paused ? ' · Paused' : ''}`,
        href: journey ? `/journeys/${journey.id}` : '/journeys',
      });
    }

    return entries.sort((a, b) => b.timeMs - a.timeMs).slice(0, 8);
  }, [progress.quizAttempts, progress.journeyStates]);

  const recentAttemptBars = progress.quizAttempts
    .slice(0, 8)
    .reverse()
    .map((attempt) => ({
      id: attempt.id,
      pct: Math.round(
        (attempt.score / Math.max(1, attempt.totalQuestions)) * 100
      ),
      label: `${attempt.title}: ${attempt.score}/${attempt.totalQuestions} · ${formatTimestamp(attempt.completedAt)}`,
    }));

  const statCards = [
    {
      id: 'lessons',
      label: 'Lessons Completed',
      icon: BookOpen,
      accent: 'text-[#50C6E8]',
      value: completedLessonsCount,
      total: totalLessons,
      testId: 'progress-lessons-count',
    },
    {
      id: 'journeys',
      label: 'Journeys Completed',
      icon: Route,
      accent: 'text-[#A78BFA]',
      value: completedJourneysCount,
      total: COSMIC_JOURNEYS.length,
      testId: 'progress-journeys-count',
    },
    {
      id: 'quiz-attempts',
      label: 'Quiz Attempts',
      icon: Award,
      accent: 'text-[#E5A952]',
      value: totalQuizAttempts,
      total: undefined,
      testId: 'progress-quiz-attempts',
    },
    {
      id: 'objects',
      label: 'Objects Explored',
      icon: Orbit,
      accent: 'text-[#50C6E8]',
      value: exploredObjectsCount,
      total: totalCatalogObjects,
      testId: undefined,
    },
    {
      id: 'stages',
      label: 'Journey Stages',
      icon: CheckCircle2,
      accent: 'text-[#A78BFA]',
      value: completedStagesCount,
      total: totalChapters,
      testId: undefined,
    },
    {
      id: 'simulations',
      label: 'Simulations Run',
      icon: FlaskConical,
      accent: 'text-[#E5A952]',
      value: simulationsRunCount,
      total: undefined,
      testId: undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-6 sm:px-6 lg:space-y-10 lg:px-8 lg:py-8">
      {/* Hero Header */}
      <Reveal>
        <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] px-6 py-9 shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)] sm:px-10 sm:py-11 lg:px-12">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-55"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-28 -left-20 h-72 w-72 rounded-full bg-[#6D4AFF]/28 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 left-5 h-6 w-6 border-t border-l border-[#7FD8F0]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-5 h-6 w-6 border-t border-r border-[#A78BFA]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-5 h-6 w-6 border-b border-l border-[#A78BFA]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-5 bottom-5 h-6 w-6 border-r border-b border-[#7FD8F0]/40"
          />

          <div className="relative z-10 grid grid-cols-1 gap-9 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                Explore · Understand · Experiment · Learn
              </p>

              <h1 className="abyss-hero-title mt-6 text-[clamp(2.4rem,5.5vw,4.25rem)] text-[#F5F4FF]">
                My
                <span className="abyss-gradient-text mt-1 block pb-2">
                  Progress.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#C5C7DF] sm:text-base">
                A live record of your observatory work — completed lessons, guided
                journeys, quiz history, recently explored objects, and saved
                bookmarks. Every figure on this page is derived from your actual
                progress.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] text-[#C9CBE0]">
                  {persistenceProvider === 'supabase' && (
                    <Cloud
                      className="h-3.5 w-3.5 text-[#50C6E8]"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    Storage:{' '}
                    {persistenceProvider === 'supabase'
                      ? 'Supabase Cloud Sync'
                      : 'Local Browser Persistence'}
                  </span>
                </span>
                <Link
                  href="/settings"
                  className="abyss-neumo abyss-neumo-hover group inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-white"
                >
                  <span>Manage profile &amp; data in Settings</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="flex flex-col gap-5 rounded-[26px] border border-white/10 bg-[#080A1B]/82 p-5 shadow-[0_30px_80px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex-row sm:items-center sm:p-6">
                <MasteryRing percent={masteryPercent} />
                <div className="min-w-0 space-y-3">
                  <div>
                    <p className="abyss-eyebrow">Observatory Mastery</p>
                    <p className="mt-1.5 font-display text-xl leading-snug font-semibold tracking-tight text-[#F5F4FF]">
                      {rankLabel}
                    </p>
                  </div>
                  <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] text-[#7FD8F0]">
                    <Activity className="h-3 w-3" aria-hidden="true" />
                    Last active: {MODULE_LABELS[progress.lastActiveModule]}
                  </span>
                  <p className="text-xs leading-relaxed text-[#A5A7C4]">
                    Weighted across lessons, journey stages, explored objects, and
                    simulations run.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>
      </Reveal>

      {!user && (
        <Reveal>
          <div className="abyss-border-glow relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-[26px] border border-[#6D4AFF]/30 bg-gradient-to-br from-[#151838]/90 via-[#101329]/85 to-[#0B0E22]/90 p-5 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.95)] sm:flex-row sm:items-center sm:p-6">
            <div
              aria-hidden="true"
              className="abyss-animate-glow pointer-events-none absolute -top-20 -right-10 h-52 w-52 rounded-full bg-[#6D4AFF]/22 blur-[90px]"
            />
            <div className="relative">
              <p className="font-display text-base font-semibold text-[#F5F4FF]">
                Save Your Progress Across Devices
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A5A7C4]">
                You&apos;re tracking progress locally as a guest. Sign in or create
                an account anytime to sync your lessons, journeys, quizzes, and
                bookmarks to Supabase and preserve your local progress automatically.
              </p>
            </div>
            <Link
              href="/auth?next=/progress"
              className="abyss-liquid relative inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In to Sync</span>
            </Link>
          </div>
        </Reveal>
      )}

      {/* Metric Grid */}
      <Reveal delay={0.05}>
        <section aria-label="Tracked progress counters">
          <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              const pct =
                stat.total && stat.total > 0
                  ? Math.min(100, Math.round((stat.value / stat.total) * 100))
                  : null;
              return (
                <StaggerItem key={stat.id} className="h-full">
                  <div className="abyss-card abyss-card-hover relative flex h-full flex-col overflow-hidden rounded-[22px] p-4 sm:p-5">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -right-10 h-28 w-28 rounded-full bg-[#6D4AFF]/10 blur-[50px]"
                    />
                    <div className="relative flex items-center gap-2">
                      <span className="abyss-neumo flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                        <Icon
                          className={cn('h-3.5 w-3.5', stat.accent)}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="text-xs leading-snug font-medium text-[#A5A7C4]">
                        {stat.label}
                      </span>
                    </div>
                    <p
                      data-testid={stat.testId}
                      className="relative mt-3 font-mono text-2xl font-semibold text-[#F5F4FF] tabular-nums"
                    >
                      {stat.value}
                      {stat.total !== undefined && (
                        <span className="text-xs font-normal text-[#A5A7C4]">
                          {' '}
                          / {stat.total}
                        </span>
                      )}
                    </p>
                    {pct !== null && (
                      <div
                        role="progressbar"
                        aria-label={`${stat.label} progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        className="relative mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]"
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      </Reveal>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Mastery Breakdown */}
          <Reveal>
            <section
              aria-labelledby="mastery-signals-heading"
              className="abyss-border-glow relative overflow-hidden rounded-[26px] bg-[#0D1023]/85 p-5 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-16 h-56 w-56 rounded-full bg-[#6D4AFF]/16 blur-[90px]"
              />
              <div className="relative flex flex-wrap items-end justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    Mastery Signals
                  </p>
                  <h2
                    id="mastery-signals-heading"
                    className="mt-2 font-display text-xl font-semibold tracking-tight text-[#F5F4FF] sm:text-2xl"
                  >
                    What Shapes Your Mastery
                  </h2>
                </div>
                <span className="abyss-pill rounded-full px-3 py-1 font-mono text-[11px] text-[#7FD8F0] tabular-nums">
                  {masteryPercent}% overall
                </span>
              </div>

              <div className="relative mt-5 space-y-4">
                {masterySignals.map((signal) => {
                  const pct =
                    signal.total > 0
                      ? Math.min(
                          100,
                          Math.round((signal.count / signal.total) * 100)
                        )
                      : 0;
                  return (
                    <div key={signal.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-[#F5F4FF]">
                          {signal.label}
                        </p>
                        <p className="font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                          {signal.count} / {signal.total}{' '}
                          <span className="text-[#8F91AE]">
                            · {signal.weight} weight
                          </span>
                        </p>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={signal.label}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#080A1B] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]"
                      >
                        <div
                          className={cn(
                            'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                            signal.accent
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-[#8F91AE]">
                        {signal.hint}
                      </p>
                    </div>
                  );
                })}
              </div>
              <p className="relative mt-5 border-t border-[#A5A7C4]/10 pt-4 text-xs leading-relaxed text-[#8F91AE]">
                Mastery blends explored objects (25%), journey stages (30%),
                completed lessons (30%), and simulations run (15%). No estimated or
                sample figures are added.
              </p>
            </section>
          </Reveal>

          {/* Guided Journeys */}
          <Reveal>
            <section
              aria-labelledby="journeys-progress-heading"
              className="abyss-card relative overflow-hidden rounded-[26px] p-5 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/15 blur-[95px]"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow">Guided Expeditions</p>
                  <h2
                    id="journeys-progress-heading"
                    className="mt-2 font-display text-xl font-semibold tracking-tight text-[#F5F4FF] sm:text-2xl"
                  >
                    Guided Journey Progress
                  </h2>
                </div>
                <Link
                  href="/journeys"
                  className="abyss-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
                >
                  <span>Browse Journeys</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative mt-4 space-y-3">
                {COSMIC_JOURNEYS.map((journey) => {
                  const done = journey.chapters.filter((ch) =>
                    progress.completedChapterIds.includes(ch.id)
                  ).length;
                  const pct = Math.round((done / journey.chapters.length) * 100);
                  const finished =
                    progress.completedJourneyIds.includes(journey.id) ||
                    done === journey.chapters.length;
                  const resume = progress.journeyStates[journey.id];
                  const statusLabel = finished
                    ? 'Completed'
                    : resume && resume.currentStageIndex > 0
                      ? `Resume Stage ${resume.currentStageIndex + 1}`
                      : done > 0
                        ? 'In Progress'
                        : 'Not Started';
                  const lastVisited = resume
                    ? formatTimestamp(resume.lastVisitedAt)
                    : '';

                  return (
                    <Link
                      key={journey.id}
                      href={`/journeys/${journey.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-white/8 bg-[#0B0E22]/70 p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/40 sm:p-4"
                    >
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#090B1B]">
                        <Image
                          src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                          alt=""
                          fill
                          sizes="80px"
                          referrerPolicy="no-referrer"
                          className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E22]/70 to-transparent" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                          <p className="text-sm font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                            {journey.title}
                          </p>
                          <span
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px]',
                              finished
                                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                                : done > 0
                                  ? 'border-[#A78BFA]/35 bg-[#6D4AFF]/12 text-[#C4B5FD]'
                                  : 'border-white/10 bg-[#080A1B]/60 text-[#A5A7C4]'
                            )}
                          >
                            {finished && (
                              <CheckCircle2
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            )}
                            {statusLabel}
                          </span>
                        </div>
                        <div
                          role="progressbar"
                          aria-label={`${journey.title} completion`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={pct}
                          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#080A1B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_10px_rgba(109,74,255,0.55)] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                          <span>
                            {done} / {journey.chapters.length} stages · {pct}%
                          </span>
                          {lastVisited && (
                            <span className="inline-flex items-center gap-1 text-[#8F91AE]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              Last visited {lastVisited}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          </Reveal>

          {/* Quiz History */}
          <Reveal>
            <section
              aria-labelledby="quiz-history-heading"
              className="abyss-card relative overflow-hidden rounded-[26px] p-5 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[95px]"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow">Knowledge Checks</p>
                  <h2
                    id="quiz-history-heading"
                    className="mt-2 font-display text-xl font-semibold tracking-tight text-[#F5F4FF] sm:text-2xl"
                  >
                    Quiz History &amp; Attempts
                  </h2>
                </div>
                <Link
                  href="/learning"
                  className="abyss-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/45 hover:text-white"
                >
                  <span>Open Learning Hub</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {quizEntries.length === 0 ? (
                <div className="relative mt-5 rounded-2xl border border-dashed border-white/10 bg-[#090B1B]/50 px-4 py-6 text-center">
                  <Award
                    className="mx-auto h-6 w-6 text-[#A5A7C4]"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A5A7C4]">
                    No quizzes submitted yet. Complete a knowledge check inside any
                    Learning Hub lesson or Guided Journey to record your scores here.
                  </p>
                </div>
              ) : (
                <ul className="relative mt-4 divide-y divide-[#A5A7C4]/10 rounded-2xl abyss-neumo-inset px-4">
                  {quizEntries.map((rec) => {
                    const meta = resolveQuizMeta(rec.lessonId, rec.title);
                    const pct = Math.round(
                      (rec.bestScore / Math.max(1, rec.totalQuestions)) * 100
                    );
                    return (
                      <li
                        key={rec.lessonId}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
                      >
                        <Link
                          href={meta.href}
                          className="group flex min-w-0 flex-1 items-center gap-2.5"
                        >
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#50C6E8]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#F5F4FF] transition-colors group-hover:text-[#A78BFA]">
                              {meta.title}
                            </p>
                            <p className="font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                              {meta.kindLabel} · {rec.attempts ?? 1}{' '}
                              {(rec.attempts ?? 1) === 1 ? 'attempt' : 'attempts'}
                            </p>
                          </div>
                        </Link>
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="hidden w-24 sm:block">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#080A1B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                          <span className="font-mono text-xs text-[#7FD8F0] tabular-nums">
                            Best {rec.bestScore}/{rec.totalQuestions} ({pct}%)
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {recentAttemptBars.length > 0 && (
                <div className="relative mt-5 border-t border-[#A5A7C4]/12 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-[#A5A7C4] uppercase">
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                      Recent attempt scores
                    </p>
                    <span className="font-mono text-[10px] text-[#8F91AE]">
                      Last {recentAttemptBars.length} · oldest → newest
                    </span>
                  </div>
                  <div
                    className="mt-3 flex h-24 items-end gap-1.5 rounded-2xl border border-white/8 bg-[#090B1B]/55 px-3 pt-4 pb-3"
                    role="img"
                    aria-label={`Score percentages for your last ${recentAttemptBars.length} quiz attempts`}
                  >
                    {recentAttemptBars.map((bar) => (
                      <div
                        key={bar.id}
                        title={bar.label}
                        className="group relative flex h-full min-w-0 flex-1 items-end"
                      >
                        <div
                          className={cn(
                            'w-full rounded-t-md transition-all duration-500',
                            bar.pct >= 80
                              ? 'bg-gradient-to-t from-[#50C6E8]/55 to-[#7FD8F0]'
                              : bar.pct >= 50
                                ? 'bg-gradient-to-t from-[#6D4AFF]/60 to-[#A78BFA]'
                                : 'bg-gradient-to-t from-[#E5A952]/45 to-[#F0C377]/85'
                          )}
                          style={{ height: `${Math.max(8, bar.pct)}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </Reveal>

          {/* Milestones */}
          <Reveal>
            <section
              aria-labelledby="milestones-heading"
              className="abyss-card abyss-border-glow relative overflow-hidden rounded-[26px] p-5 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-14 h-52 w-52 rounded-full bg-[#E5A952]/10 blur-[85px]"
              />
              <div className="relative flex flex-wrap items-end justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow flex items-center gap-2">
                    <Trophy className="h-3.5 w-3.5 text-[#E5A952]" aria-hidden="true" />
                    Threshold Milestones
                  </p>
                  <h2
                    id="milestones-heading"
                    className="mt-2 font-display text-xl font-semibold tracking-tight text-[#F5F4FF] sm:text-2xl"
                  >
                    Learning Milestones
                  </h2>
                </div>
                <span className="abyss-pill rounded-full px-3 py-1 font-mono text-[11px] text-[#F0C377] tabular-nums">
                  {milestones.filter((m) => m.achieved).length} / {milestones.length}{' '}
                  reached
                </span>
              </div>

              <Stagger className="relative mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {milestones.map((milestone) => {
                  const Icon = milestone.icon;
                  const ratioPct = Math.round(milestone.ratio * 100);
                  return (
                    <StaggerItem key={milestone.id} className="h-full">
                      <div
                        className={cn(
                          'relative flex h-full flex-col overflow-hidden rounded-2xl border p-4 transition-colors',
                          milestone.achieved
                            ? 'border-[#E5A952]/30 bg-gradient-to-br from-[#E5A952]/[0.09] via-[#0B0E22]/70 to-[#0B0E22]/70'
                            : 'border-white/8 bg-[#090B1B]/50'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <span
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                              milestone.achieved
                                ? 'bg-[#E5A952]/15 text-[#F0C377] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_20px_-8px_rgba(229,169,82,0.8)]'
                                : 'abyss-neumo text-[#A5A7C4]'
                            )}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          {milestone.achieved ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5A952]/35 bg-[#E5A952]/10 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#F0C377] uppercase">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              Achieved
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-white/10 bg-[#080A1B]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#8F91AE] uppercase">
                              In progress
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-base leading-snug font-semibold text-[#F5F4FF]">
                          {milestone.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#A5A7C4]">
                          {milestone.description}
                        </p>
                        <div className="mt-auto space-y-2 pt-3">
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#080A1B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all duration-500',
                                milestone.achieved
                                  ? 'bg-gradient-to-r from-[#E5A952] to-[#F0C377]'
                                  : 'bg-gradient-to-r from-[#6D4AFF] to-[#A78BFA]'
                              )}
                              style={{ width: `${ratioPct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                            <span>{milestone.label}</span>
                            <span>{ratioPct}%</span>
                          </div>
                        </div>
                      </div>
                    </StaggerItem>
                  );
                })}
              </Stagger>
              <p className="relative mt-4 text-xs leading-relaxed text-[#8F91AE]">
                Milestones are computed live from your real progress thresholds —
                no separate achievement records are stored.
              </p>
            </section>
          </Reveal>

          {/* Completed Lessons */}
          <Reveal>
            <section
              aria-labelledby="completed-lessons-heading"
              className="abyss-card relative overflow-hidden rounded-[26px] p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow">Curriculum Milestones</p>
                  <h2
                    id="completed-lessons-heading"
                    className="mt-2 font-display text-xl font-semibold tracking-tight text-[#F5F4FF] sm:text-2xl"
                  >
                    Completed Lessons
                  </h2>
                </div>
                <span className="abyss-pill rounded-full px-3 py-1.5 font-mono text-[11px] text-[#7FD8F0] tabular-nums">
                  {completedLessonsCount} / {totalLessons}
                </span>
              </div>

              {completedLessonsCount === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                  No lessons marked complete yet. Open any topic in the{' '}
                  <Link
                    href="/learning"
                    className="text-[#7FD8F0] underline decoration-[#50C6E8]/40 underline-offset-2 hover:text-white"
                  >
                    Learning Hub
                  </Link>{' '}
                  to begin.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {progress.completedLessonIds.map((id) => {
                    const lesson = getLessonBySlug(id);
                    if (!lesson) return null;
                    const rec = progress.quizRecords[id];
                    return (
                      <Link
                        key={id}
                        href={`/learning/${lesson.id}`}
                        className="group flex items-center gap-3 rounded-2xl border border-white/8 bg-[#0B0E22]/65 px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#50C6E8]/40"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#50C6E8]/10 text-[#7FD8F0]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                            {lesson.title}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                            {lesson.category} · {lesson.readMinutes} min
                            {rec
                              ? ` · Best ${rec.bestScore}/${rec.totalQuestions}`
                              : ''}
                          </span>
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[#50C6E8] transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </Reveal>
        </div>

        {/* Right Column */}
        <Stagger className="min-w-0 space-y-6 lg:col-span-4" delay={0.08}>
          {/* Learning Activity */}
          <StaggerItem>
            <section
              aria-labelledby="activity-heading"
              className="abyss-card abyss-border-glow relative overflow-hidden rounded-[26px] p-5 sm:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#50C6E8]/12 blur-[95px]"
              />
              <div className="relative flex items-center gap-2.5">
                <span className="abyss-neumo flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#7FD8F0]">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="abyss-eyebrow">Learning Activity</p>
                  <h2
                    id="activity-heading"
                    className="mt-1 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]"
                  >
                    Recent Activity Log
                  </h2>
                </div>
              </div>

              <dl className="relative mt-4 grid grid-cols-3 gap-2">
                <div className="abyss-neumo-inset rounded-xl px-2.5 py-2.5">
                  <dt className="text-[10px] leading-tight text-[#A5A7C4]">
                    Sim runs
                  </dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-[#F5F4FF] tabular-nums">
                    {simulationsRunCount}
                  </dd>
                </div>
                <div className="abyss-neumo-inset rounded-xl px-2.5 py-2.5">
                  <dt className="text-[10px] leading-tight text-[#A5A7C4]">
                    Quiz tries
                  </dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-[#F5F4FF] tabular-nums">
                    {totalQuizAttempts}
                  </dd>
                </div>
                <div className="abyss-neumo-inset rounded-xl px-2.5 py-2.5">
                  <dt className="text-[10px] leading-tight text-[#A5A7C4]">
                    Best quiz
                  </dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-[#F5F4FF] tabular-nums">
                    {quizEntries.length > 0 ? `${bestQuizPercent}%` : '—'}
                  </dd>
                </div>
              </dl>

              {activityEntries.length === 0 ? (
                <p className="relative mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                  Activity appears here after you submit a quiz or visit a guided
                  journey stage. Last active module:{' '}
                  <span className="text-[#F5F4FF]">
                    {MODULE_LABELS[progress.lastActiveModule]}
                  </span>
                  .
                </p>
              ) : (
                <ol className="relative mt-4 space-y-2.5">
                  {activityEntries.map((entry) => (
                    <li key={entry.id}>
                      <Link
                        href={entry.href}
                        className="group flex items-start gap-3 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-3.5 py-3 transition-all duration-300 hover:border-[#A78BFA]/40"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                            entry.kind === 'quiz'
                              ? 'bg-[#50C6E8]/10 text-[#7FD8F0]'
                              : 'bg-[#6D4AFF]/15 text-[#C4B5FD]'
                          )}
                        >
                          {entry.kind === 'quiz' ? (
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Route className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                            {entry.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-[#A5A7C4]">
                            {entry.detail}
                          </span>
                          <span className="mt-1 block font-mono text-[10px] text-[#8F91AE]">
                            {formatTimestamp(entry.timestamp)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
              <p className="relative mt-3 text-[11px] leading-relaxed text-[#8F91AE]">
                Timestamps reflect saved quiz attempts and journey visits only.
              </p>
            </section>
          </StaggerItem>

          {/* Recently Viewed Lessons */}
          <StaggerItem>
            <section
              aria-labelledby="recent-lessons-progress-heading"
              className="abyss-border-glow relative overflow-hidden rounded-[26px] bg-[#0D1023]/85 p-5 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#50C6E8]/12 blur-[95px]"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="abyss-neumo flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#7FD8F0]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2
                    id="recent-lessons-progress-heading"
                    className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]"
                  >
                    Recently Viewed Lessons
                  </h2>
                </div>
                <Link
                  href="/learning"
                  className="shrink-0 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
                >
                  All Lessons
                </Link>
              </div>

              {recentLessons.length === 0 ? (
                <p className="relative mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                  Lessons you open in the Learning Hub will appear here for quick
                  review.
                </p>
              ) : (
                <ul className="relative mt-4 space-y-2">
                  {recentLessons.slice(0, 5).map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/learning/${lesson.id}`}
                        className="group flex items-center justify-between gap-2 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-3.5 py-3 text-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                            {lesson.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#A5A7C4]">
                            {lesson.category} · {lesson.difficulty}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[#50C6E8] transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </StaggerItem>

          {/* Recently Explored Objects */}
          <StaggerItem>
            <section
              aria-labelledby="explored-objects-heading"
              className="abyss-card relative overflow-hidden rounded-[26px] p-5 sm:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -bottom-24 h-56 w-56 rounded-full bg-[#6D4AFF]/15 blur-[95px]"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Exploration Log</p>
                  <h2
                    id="explored-objects-heading"
                    className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]"
                  >
                    Recently Explored Objects
                  </h2>
                </div>
                <Link
                  href="/explorer"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Explorer
                </Link>
              </div>

              {progress.exploredObjectIds.length === 0 ? (
                <p className="relative mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                  Celestial objects you explore will be listed here in the order you
                  last visited them.
                </p>
              ) : (
                <div className="relative mt-4 flex flex-wrap gap-2">
                  {progress.exploredObjectIds.map((id) => {
                    const item = resolveDisplayItem(id);
                    return (
                      <Link
                        key={id}
                        href={item.href}
                        className="abyss-pill inline-flex max-w-full items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]/45 hover:text-[#7FD8F0]"
                      >
                        <Orbit
                          className="h-3 w-3 shrink-0 text-[#7FD8F0]"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </StaggerItem>

          {/* Saved Bookmarks */}
          <StaggerItem>
            <section
              aria-labelledby="saved-bookmarks-heading"
              className="abyss-card abyss-border-glow relative overflow-hidden rounded-[26px] p-5 sm:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-[#E5A952]/10 blur-[90px]"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Saved Targets</p>
                  <h2
                    id="saved-bookmarks-heading"
                    className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]"
                  >
                    Saved Bookmarks
                  </h2>
                </div>
                <span className="abyss-pill shrink-0 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#F0C377] tabular-nums">
                  {progress.bookmarkedObjectIds.length} saved
                </span>
              </div>

              {progress.bookmarkedObjectIds.length === 0 ? (
                <p className="relative mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                  No bookmarked celestial objects yet. Bookmark any target in Cosmic
                  Explorer to revisit it quickly.
                </p>
              ) : (
                <ul className="relative mt-4 space-y-2.5">
                  {progress.bookmarkedObjectIds.map((id) => {
                    const item = resolveDisplayItem(id);
                    return (
                      <li
                        key={id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-3.5 py-3"
                      >
                        <Link href={item.href} className="group min-w-0 flex-1">
                          <p className="flex items-center gap-2 text-sm font-medium text-[#F5F4FF] transition-colors group-hover:text-[#A78BFA]">
                            <Bookmark
                              className="h-3.5 w-3.5 shrink-0 text-[#E5A952]"
                              fill="currentColor"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.name}</span>
                          </p>
                          <p className="mt-0.5 truncate pl-5 text-xs text-[#A5A7C4]">
                            {item.subtitle}
                          </p>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(id)}
                          aria-label={`Remove ${item.name} from bookmarks`}
                          className="abyss-neumo abyss-neumo-hover rounded-lg p-2 text-[#A5A7C4] hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </StaggerItem>
        </Stagger>
      </div>
    </div>
  );
}
