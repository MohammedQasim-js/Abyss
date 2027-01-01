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
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(241, 233, 216, 0.12)"
          strokeWidth="5"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#E3A64B"
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p
          data-testid="progress-mastery-pct"
          className="font-display text-4xl leading-none font-normal tracking-[-0.02em] text-[#F1E9D8] tabular-nums"
        >
          {clamped}
          <span className="ml-0.5 font-mono text-base text-[#E3A64B]">%</span>
        </p>
        <span className="mt-1.5 font-mono text-[11px] tracking-[0.16em] text-[#96A1AA] uppercase">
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
      barColor: '#E3A64B',
    },
    {
      id: 'stages',
      label: 'Journey Stages',
      count: completedStagesCount,
      total: totalChapters,
      weight: '30%',
      hint: `${completedStagesCount} of ${totalChapters} guided stages`,
      barColor: '#E3A64B',
    },
    {
      id: 'objects',
      label: 'Objects Explored',
      count: exploredObjectsCount,
      total: totalCatalogObjects,
      weight: '25%',
      hint: `${exploredObjectsCount} of ${totalCatalogObjects} catalog targets`,
      barColor: '#62C7D6',
    },
    {
      id: 'simulations',
      label: 'Simulations Run',
      count: Math.min(simulationsRunCount, SIMULATION_MASTERY_TARGET),
      total: SIMULATION_MASTERY_TARGET,
      weight: '15%',
      hint: `${simulationsRunCount} total runs · counted up to ${SIMULATION_MASTERY_TARGET}`,
      barColor: '#E3A64B',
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
      accent: 'text-[#8AD6E2]',
      value: completedLessonsCount,
      total: totalLessons,
      testId: 'progress-lessons-count',
    },
    {
      id: 'journeys',
      label: 'Journeys Completed',
      icon: Route,
      accent: 'text-[#E8BE7E]',
      value: completedJourneysCount,
      total: COSMIC_JOURNEYS.length,
      testId: 'progress-journeys-count',
    },
    {
      id: 'quiz-attempts',
      label: 'Quiz Attempts',
      icon: Award,
      accent: 'text-[#E8BE7E]',
      value: totalQuizAttempts,
      total: undefined,
      testId: 'progress-quiz-attempts',
    },
    {
      id: 'objects',
      label: 'Objects Explored',
      icon: Orbit,
      accent: 'text-[#8AD6E2]',
      value: exploredObjectsCount,
      total: totalCatalogObjects,
      testId: undefined,
    },
    {
      id: 'stages',
      label: 'Journey Stages',
      icon: CheckCircle2,
      accent: 'text-[#E8BE7E]',
      value: completedStagesCount,
      total: totalChapters,
      testId: undefined,
    },
    {
      id: 'simulations',
      label: 'Simulations Run',
      icon: FlaskConical,
      accent: 'text-[#E8BE7E]',
      value: simulationsRunCount,
      total: undefined,
      testId: undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-6 sm:px-6 lg:space-y-10 lg:px-8 lg:py-8">
      {/* Hero Header */}
      <Reveal>
        <header className="atlas-frame grid grid-cols-1 gap-9 px-6 py-9 sm:px-10 sm:py-11 lg:grid-cols-12 lg:items-center lg:px-12">
          <div className="lg:col-span-7">
            <p className="atlas-kicker flex items-center gap-2.5 text-[#8AD6E2]">
              <span className="h-1.5 w-1.5 bg-[#62C7D6]" aria-hidden="true" />
              Explore · Understand · Experiment · Learn
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4.25rem)] leading-[1.02] font-normal tracking-[-0.02em] text-[#F1E9D8]">
              My <span className="text-[#E3A64B]">Progress.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-[0.9375rem] leading-[1.68] text-[#C9C6B8]">
              A live record of your observatory work — completed lessons, guided
              journeys, quiz history, recently explored objects, and saved
              bookmarks. Every figure on this page is derived from your actual
              progress.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 border border-[#F1E9D8]/14 px-3 py-1.5 font-mono text-[11px] text-[#C9C6B8]">
                {persistenceProvider === 'supabase' && (
                  <Cloud
                    className="h-3.5 w-3.5 text-[#8AD6E2]"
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
                className="atlas-link group min-h-10 !text-[#E8BE7E]"
              >
                <span>Manage profile &amp; data in Settings</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="atlas-panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
              <MasteryRing percent={masteryPercent} />
              <div className="min-w-0 space-y-3">
                <div>
                  <p className="atlas-kicker">Observatory Mastery</p>
                  <p className="mt-1.5 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                    {rankLabel}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 border border-[#F1E9D8]/14 px-2.5 py-1 font-mono text-[11px] text-[#8AD6E2]">
                  <Activity className="h-3 w-3" aria-hidden="true" />
                  Last active: {MODULE_LABELS[progress.lastActiveModule]}
                </span>
                <p className="text-xs leading-relaxed text-[#96A1AA]">
                  Weighted across lessons, journey stages, explored objects, and
                  simulations run.
                </p>
              </div>
            </div>
          </div>
        </header>
      </Reveal>

      {!user && (
        <Reveal>
          <div className="atlas-panel flex flex-col items-start justify-between gap-4 border-[#E3A64B]/30 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="font-display text-base leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                Save Your Progress Across Devices
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#96A1AA]">
                You&apos;re tracking progress locally as a guest. Sign in or create
                an account anytime to sync your lessons, journeys, quizzes, and
                bookmarks to Supabase and preserve your local progress automatically.
              </p>
            </div>
            <Link
              href="/auth?next=/progress"
              className="atlas-cta shrink-0 whitespace-nowrap"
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
                  <div className="atlas-panel flex h-full flex-col p-4 sm:p-5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#F1E9D8]/14 bg-[#070B0F]">
                        <Icon
                          className={cn('h-3.5 w-3.5', stat.accent)}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="text-xs leading-snug font-medium text-[#96A1AA]">
                        {stat.label}
                      </span>
                    </div>
                    <p
                      data-testid={stat.testId}
                      className="mt-3 font-mono text-2xl font-medium text-[#F1E9D8] tabular-nums"
                    >
                      {stat.value}
                      {stat.total !== undefined && (
                        <span className="text-xs font-normal text-[#96A1AA]">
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
                        className="atlas-progress mt-3 w-full"
                      >
                        <span style={{ width: `${pct}%` }} />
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
              className="atlas-panel p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-[#E3A64B]" aria-hidden="true" />
                    Mastery Signals
                  </p>
                  <h2
                    id="mastery-signals-heading"
                    className="mt-2 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8] sm:text-2xl"
                  >
                    What Shapes Your Mastery
                  </h2>
                </div>
                <span className="border border-[#F1E9D8]/14 px-2.5 py-1 font-mono text-[11px] text-[#8AD6E2] tabular-nums">
                  {masteryPercent}% overall
                </span>
              </div>

              <div className="mt-5 space-y-4">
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
                        <p className="text-sm font-medium text-[#F1E9D8]">
                          {signal.label}
                        </p>
                        <p className="font-mono text-[11px] text-[#96A1AA] tabular-nums">
                          {signal.count} / {signal.total}{' '}
                          <span className="text-[#7C8892]">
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
                        className="atlas-progress mt-2 w-full"
                      >
                        <span
                          style={{
                            width: `${pct}%`,
                            backgroundColor: signal.barColor,
                          }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-[#7C8892]">
                        {signal.hint}
                      </p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-5 border-t border-[#F1E9D8]/10 pt-4 text-xs leading-relaxed text-[#7C8892]">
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
              className="atlas-panel p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker">Guided Expeditions</p>
                  <h2
                    id="journeys-progress-heading"
                    className="mt-2 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8] sm:text-2xl"
                  >
                    Guided Journey Progress
                  </h2>
                </div>
                <Link href="/journeys" className="atlas-link shrink-0 !text-[#E8BE7E]">
                  <span>Browse Journeys</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-4 space-y-3">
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
                      className="atlas-panel-soft group flex items-center gap-4 p-3.5 transition-colors hover:border-[#E3A64B]/45 sm:p-4"
                    >
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden border border-[#F1E9D8]/10 bg-[#070B0F]">
                        <Image
                          src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                          alt=""
                          fill
                          sizes="80px"
                          referrerPolicy="no-referrer"
                          className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                          <p className="text-sm font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                            {journey.title}
                          </p>
                          <span
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1 border px-2 py-0.5 font-mono text-[11px]',
                              finished
                                ? 'border-[#7FC8A4]/40 bg-[#7FC8A4]/10 text-[#7FC8A4]'
                                : done > 0
                                  ? 'border-[#E3A64B]/35 bg-[#E3A64B]/10 text-[#E8BE7E]'
                                  : 'border-[#F1E9D8]/12 text-[#96A1AA]'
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
                          className="atlas-progress mt-2.5 w-full"
                        >
                          <span style={{ width: `${pct}%` }} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] text-[#96A1AA] tabular-nums">
                          <span>
                            {done} / {journey.chapters.length} stages · {pct}%
                          </span>
                          {lastVisited && (
                            <span className="inline-flex items-center gap-1 text-[#7C8892]">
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
              className="atlas-panel p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker">Knowledge Checks</p>
                  <h2
                    id="quiz-history-heading"
                    className="mt-2 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8] sm:text-2xl"
                  >
                    Quiz History &amp; Attempts
                  </h2>
                </div>
                <Link href="/learning" className="atlas-link shrink-0">
                  <span>Open Learning Hub</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {quizEntries.length === 0 ? (
                <div className="mt-5 border border-dashed border-[#F1E9D8]/14 bg-[#070B0F]/50 px-4 py-6 text-center">
                  <Award
                    className="mx-auto h-6 w-6 text-[#96A1AA]"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-sm leading-relaxed text-[#96A1AA]">
                    No quizzes submitted yet. Complete a knowledge check inside any
                    Learning Hub lesson or Guided Journey to record your scores here.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-[#F1E9D8]/10">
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
                            className="h-4 w-4 shrink-0 text-[#8AD6E2]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                              {meta.title}
                            </p>
                            <p className="font-mono text-[11px] text-[#96A1AA] tabular-nums">
                              {meta.kindLabel} · {rec.attempts ?? 1}{' '}
                              {(rec.attempts ?? 1) === 1 ? 'attempt' : 'attempts'}
                            </p>
                          </div>
                        </Link>
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="hidden w-24 sm:block">
                            <div className="atlas-progress w-full">
                              <span style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                          <span className="font-mono text-xs text-[#8AD6E2] tabular-nums">
                            Best {rec.bestScore}/{rec.totalQuestions} ({pct}%)
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {recentAttemptBars.length > 0 && (
                <div className="mt-5 border-t border-[#F1E9D8]/12 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="atlas-kicker flex items-center gap-2">
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                      Recent attempt scores
                    </p>
                    <span className="font-mono text-[11px] text-[#7C8892]">
                      Last {recentAttemptBars.length} · oldest → newest
                    </span>
                  </div>
                  <div
                    className="mt-3 flex h-24 items-end gap-1.5 border border-[#F1E9D8]/10 bg-[#070B0F] px-3 pt-4 pb-3"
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
                          className="w-full rounded-t-[2px] transition-all duration-500"
                          style={{
                            height: `${Math.max(8, bar.pct)}%`,
                            backgroundColor:
                              bar.pct >= 80
                                ? '#62C7D6'
                                : bar.pct >= 50
                                  ? '#E3A64B'
                                  : '#E8BE7E',
                            opacity: bar.pct >= 50 ? 1 : 0.75,
                          }}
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
              className="atlas-panel p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker flex items-center gap-2">
                    <Trophy className="h-3.5 w-3.5 text-[#E3A64B]" aria-hidden="true" />
                    Threshold Milestones
                  </p>
                  <h2
                    id="milestones-heading"
                    className="mt-2 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8] sm:text-2xl"
                  >
                    Learning Milestones
                  </h2>
                </div>
                <span className="border border-[#F1E9D8]/14 px-2.5 py-1 font-mono text-[11px] text-[#E8BE7E] tabular-nums">
                  {milestones.filter((m) => m.achieved).length} / {milestones.length}{' '}
                  reached
                </span>
              </div>

              <Stagger className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {milestones.map((milestone) => {
                  const Icon = milestone.icon;
                  const ratioPct = Math.round(milestone.ratio * 100);
                  return (
                    <StaggerItem key={milestone.id} className="h-full">
                      <div
                        className={cn(
                          'flex h-full flex-col border p-4 transition-colors',
                          milestone.achieved
                            ? 'border-[#E3A64B]/35 bg-[#E3A64B]/[0.06]'
                            : 'border-[#F1E9D8]/10 bg-[#070B0F]/50'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <span
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center border',
                              milestone.achieved
                                ? 'border-[#E3A64B]/35 bg-[#E3A64B]/10 text-[#E8BE7E]'
                                : 'border-[#F1E9D8]/12 text-[#96A1AA]'
                            )}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          {milestone.achieved ? (
                            <span className="inline-flex items-center gap-1 border border-[#E3A64B]/35 bg-[#E3A64B]/10 px-2 py-1 font-mono text-[11px] tracking-[0.06em] text-[#E8BE7E] uppercase">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              Achieved
                            </span>
                          ) : (
                            <span className="inline-flex items-center border border-[#F1E9D8]/12 px-2 py-1 font-mono text-[11px] tracking-[0.06em] text-[#7C8892] uppercase">
                              In progress
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-base leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                          {milestone.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#96A1AA]">
                          {milestone.description}
                        </p>
                        <div className="mt-auto space-y-2 pt-3">
                          <div className="atlas-progress w-full">
                            <span
                              style={{
                                width: `${ratioPct}%`,
                                backgroundColor: milestone.achieved
                                  ? '#E3A64B'
                                  : '#62C7D6',
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#96A1AA] tabular-nums">
                            <span>{milestone.label}</span>
                            <span>{ratioPct}%</span>
                          </div>
                        </div>
                      </div>
                    </StaggerItem>
                  );
                })}
              </Stagger>
              <p className="mt-4 text-xs leading-relaxed text-[#7C8892]">
                Milestones are computed live from your real progress thresholds —
                no separate achievement records are stored.
              </p>
            </section>
          </Reveal>

          {/* Completed Lessons */}
          <Reveal>
            <section
              aria-labelledby="completed-lessons-heading"
              className="atlas-panel p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker">Curriculum Milestones</p>
                  <h2
                    id="completed-lessons-heading"
                    className="mt-2 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8] sm:text-2xl"
                  >
                    Completed Lessons
                  </h2>
                </div>
                <span className="border border-[#F1E9D8]/14 px-2.5 py-1 font-mono text-[11px] text-[#8AD6E2] tabular-nums">
                  {completedLessonsCount} / {totalLessons}
                </span>
              </div>

              {completedLessonsCount === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-[#96A1AA]">
                  No lessons marked complete yet. Open any topic in the{' '}
                  <Link href="/learning" className="atlas-link">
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
                        className="atlas-panel-soft group flex items-center gap-3 px-3.5 py-3 transition-colors hover:border-[#E3A64B]/45"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#7FC8A4]/30 bg-[#7FC8A4]/10 text-[#7FC8A4]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                            {lesson.title}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] text-[#96A1AA] tabular-nums">
                            {lesson.category} · {lesson.readMinutes} min
                            {rec
                              ? ` · Best ${rec.bestScore}/${rec.totalQuestions}`
                              : ''}
                          </span>
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[#E3A64B] transition-transform duration-200 group-hover:translate-x-0.5"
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
              className="atlas-panel p-5 sm:p-6"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#62C7D6]/30 bg-[#62C7D6]/10 text-[#8AD6E2]">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="atlas-kicker">Learning Activity</p>
                  <h2
                    id="activity-heading"
                    className="mt-1 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Recent Activity Log
                  </h2>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-px border border-[#F1E9D8]/10 bg-[#F1E9D8]/10">
                <div className="bg-[#070B0F] px-2.5 py-2.5">
                  <dt className="text-[11px] leading-tight text-[#96A1AA]">
                    Sim runs
                  </dt>
                  <dd className="mt-1 font-mono text-base font-medium text-[#F1E9D8] tabular-nums">
                    {simulationsRunCount}
                  </dd>
                </div>
                <div className="bg-[#070B0F] px-2.5 py-2.5">
                  <dt className="text-[11px] leading-tight text-[#96A1AA]">
                    Quiz tries
                  </dt>
                  <dd className="mt-1 font-mono text-base font-medium text-[#F1E9D8] tabular-nums">
                    {totalQuizAttempts}
                  </dd>
                </div>
                <div className="bg-[#070B0F] px-2.5 py-2.5">
                  <dt className="text-[11px] leading-tight text-[#96A1AA]">
                    Best quiz
                  </dt>
                  <dd className="mt-1 font-mono text-base font-medium text-[#F1E9D8] tabular-nums">
                    {quizEntries.length > 0 ? `${bestQuizPercent}%` : '—'}
                  </dd>
                </div>
              </dl>

              {activityEntries.length === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-[#96A1AA]">
                  Activity appears here after you submit a quiz or visit a guided
                  journey stage. Last active module:{' '}
                  <span className="text-[#F1E9D8]">
                    {MODULE_LABELS[progress.lastActiveModule]}
                  </span>
                  .
                </p>
              ) : (
                <ol className="mt-4 space-y-2.5">
                  {activityEntries.map((entry) => (
                    <li key={entry.id}>
                      <Link
                        href={entry.href}
                        className="group flex items-start gap-3 border border-[#F1E9D8]/10 bg-[#070B0F]/60 px-3.5 py-3 transition-colors hover:border-[#E3A64B]/45"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border',
                            entry.kind === 'quiz'
                              ? 'border-[#62C7D6]/30 bg-[#62C7D6]/10 text-[#8AD6E2]'
                              : 'border-[#E3A64B]/30 bg-[#E3A64B]/10 text-[#E8BE7E]'
                          )}
                        >
                          {entry.kind === 'quiz' ? (
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Route className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                            {entry.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-[#96A1AA]">
                            {entry.detail}
                          </span>
                          <span className="mt-1 block font-mono text-[11px] text-[#7C8892]">
                            {formatTimestamp(entry.timestamp)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-3 text-xs leading-relaxed text-[#7C8892]">
                Timestamps reflect saved quiz attempts and journey visits only.
              </p>
            </section>
          </StaggerItem>

          {/* Recently Viewed Lessons */}
          <StaggerItem>
            <section
              aria-labelledby="recent-lessons-progress-heading"
              className="atlas-panel p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#F1E9D8]/14 bg-[#070B0F] text-[#8AD6E2]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2
                    id="recent-lessons-progress-heading"
                    className="font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Recently Viewed Lessons
                  </h2>
                </div>
                <Link href="/learning" className="atlas-link shrink-0">
                  All Lessons
                </Link>
              </div>

              {recentLessons.length === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-[#96A1AA]">
                  Lessons you open in the Learning Hub will appear here for quick
                  review.
                </p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {recentLessons.slice(0, 5).map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/learning/${lesson.id}`}
                        className="group flex items-center justify-between gap-2 border border-[#F1E9D8]/10 bg-[#070B0F]/60 px-3.5 py-3 transition-colors hover:border-[#E3A64B]/45"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                            {lesson.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#96A1AA]">
                            {lesson.category} · {lesson.difficulty}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[#E3A64B] transition-transform duration-200 group-hover:translate-x-0.5"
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
              className="atlas-panel p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="atlas-kicker">Exploration Log</p>
                  <h2
                    id="explored-objects-heading"
                    className="mt-2 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Recently Explored Objects
                  </h2>
                </div>
                <Link
                  href="/explorer"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#E8BE7E] transition-colors hover:text-[#F1E9D8]"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Explorer
                </Link>
              </div>

              {progress.exploredObjectIds.length === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-[#96A1AA]">
                  Celestial objects you explore will be listed here in the order you
                  last visited them.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-2">
                  {progress.exploredObjectIds.map((id) => {
                    const item = resolveDisplayItem(id);
                    return (
                      <Link
                        key={id}
                        href={item.href}
                        className="inline-flex max-w-full items-center gap-1.5 border border-[#F1E9D8]/14 bg-[#070B0F] px-3 py-1.5 text-xs font-medium text-[#F1E9D8] transition-colors hover:border-[#62C7D6]/45 hover:text-[#8AD6E2]"
                      >
                        <Orbit
                          className="h-3 w-3 shrink-0 text-[#8AD6E2]"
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
              className="atlas-panel p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="atlas-kicker">Saved Targets</p>
                  <h2
                    id="saved-bookmarks-heading"
                    className="mt-2 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Saved Bookmarks
                  </h2>
                </div>
                <span className="shrink-0 border border-[#F1E9D8]/14 px-2.5 py-1 font-mono text-[11px] text-[#E8BE7E] tabular-nums">
                  {progress.bookmarkedObjectIds.length} saved
                </span>
              </div>

              {progress.bookmarkedObjectIds.length === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-[#96A1AA]">
                  No bookmarked celestial objects yet. Bookmark any target in Cosmic
                  Explorer to revisit it quickly.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {progress.bookmarkedObjectIds.map((id) => {
                    const item = resolveDisplayItem(id);
                    return (
                      <li
                        key={id}
                        className="flex items-center justify-between gap-3 border border-[#F1E9D8]/10 bg-[#070B0F]/60 px-3.5 py-3"
                      >
                        <Link href={item.href} className="group min-w-0 flex-1">
                          <p className="flex items-center gap-2 text-sm font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                            <Bookmark
                              className="h-3.5 w-3.5 shrink-0 text-[#E3A64B]"
                              fill="currentColor"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.name}</span>
                          </p>
                          <p className="mt-0.5 truncate pl-5 text-xs text-[#96A1AA]">
                            {item.subtitle}
                          </p>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(id)}
                          aria-label={`Remove ${item.name} from bookmarks`}
                          className="rounded-[2px] border border-[#F1E9D8]/10 p-2 text-[#96A1AA] transition-colors hover:border-[#E0797B]/45 hover:text-[#E0797B]"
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
