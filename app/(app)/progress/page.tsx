'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  LogIn,
  Orbit,
  Route,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { getObjectById } from '@/lib/data/celestial-catalog';
import {
  EXPLORER_OBJECTS,
  getExplorerObjectBySlug,
} from '@/lib/data/explorer-objects';
import { COSMIC_JOURNEYS, getJourneyBySlug } from '@/lib/data/journeys';
import { ASTRONOMY_LESSONS, getLessonBySlug } from '@/lib/data/curriculum';
import { computeOverallMasteryPercent } from '@/lib/storage';
import { Card } from '@/components/ui';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';

export default function ProgressPage() {
  const { user } = useAuth();
  const { progress, toggleBookmark, persistenceProvider } = useAbyss();

  const totalCatalogObjects = EXPLORER_OBJECTS.length;
  const totalChapters = COSMIC_JOURNEYS.reduce((acc, j) => acc + j.chapters.length, 0);
  const masteryPercent = computeOverallMasteryPercent(progress, {
    totalObjects: totalCatalogObjects,
    totalChapters,
    totalLessons: ASTRONOMY_LESSONS.length,
  });

  const quizEntries = Object.values(progress.quizRecords);
  const totalQuizAttempts =
    progress.quizAttempts.length > 0
      ? progress.quizAttempts.length
      : quizEntries.reduce((sum, rec) => sum + (rec.attempts ?? 1), 0);

  const recentLessons = progress.recentlyViewedLessonIds
    .map((id) => getLessonBySlug(id))
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));

  const resolveDisplayItem = (id: string) => {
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
  };

  const resolveQuizMeta = (targetId: string, fallbackTitle?: string) => {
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
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-7 px-4 py-6 sm:px-6 lg:space-y-8 lg:px-8 lg:py-10">
      {/* Header */}
      <Reveal>
        <header className="abyss-card abyss-border-glow relative overflow-hidden rounded-[28px] px-6 py-8 sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-50"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#6D4AFF]/22 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-24 h-60 w-60 rounded-full bg-[#50C6E8]/12 blur-[95px]"
          />

          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="abyss-eyebrow">Explore · Understand · Experiment · Learn</p>
              <h1 className="abyss-hero-title mt-3 text-[clamp(2rem,4.5vw,3rem)] text-[#F5F4FF]">
                My <span className="abyss-gradient-text">Progress</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
                Track completed lessons, guided journeys, quiz attempts and scores, recently
                explored objects, and saved observatory bookmarks.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 text-left sm:items-end sm:text-right">
              <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#C9CBE0]">
                {persistenceProvider === 'supabase' && (
                  <Cloud className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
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
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
              >
                <span>Manage profile &amp; data in Settings</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>
      </Reveal>

      {!user && (
        <Reveal>
          <Card
            variant="elevated"
            className="abyss-border-glow relative flex flex-col items-start justify-between gap-4 overflow-hidden border-[#6D4AFF]/30 p-5 sm:flex-row sm:items-center sm:p-6"
          >
            <div
              aria-hidden="true"
              className="abyss-animate-glow pointer-events-none absolute -top-20 -right-10 h-52 w-52 rounded-full bg-[#6D4AFF]/22 blur-[90px]"
            />
            <div className="relative">
              <p className="font-display text-base font-semibold text-[#F5F4FF]">
                Save Your Progress Across Devices
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                You&apos;re tracking progress locally as a guest. Sign in or create an account
                anytime to sync your lessons, journeys, quizzes, and bookmarks to Supabase and
                preserve your local progress automatically.
              </p>
            </div>
            <Link
              href="/auth?next=/progress"
              className="abyss-liquid relative inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In to Sync</span>
            </Link>
          </Card>
        </Reveal>
      )}

      {/* Mastery Banner & Tracked Counters */}
      <Reveal delay={0.05}>
      <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#6D4AFF]/18 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-24 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[95px]"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="abyss-eyebrow">Observatory Mastery</p>
            <p
              data-testid="progress-mastery-pct"
              className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F4FF] tabular-nums"
            >
              {masteryPercent}
              <span className="ml-0.5 text-lg font-medium text-[#A78BFA]">%</span>
            </p>
          </div>
          <p className="abyss-pill rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.06em] text-[#7FD8F0]">
            Rank:{' '}
            {masteryPercent >= 80
              ? 'Senior Observer'
              : masteryPercent >= 35
                ? 'Active Investigator'
                : 'New Explorer'}
          </p>
        </div>

        <div className="relative mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_14px_rgba(109,74,255,0.65)] transition-all duration-500"
            style={{ width: `${Math.max(4, masteryPercent)}%` }}
          />
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-3 lg:grid-cols-5">
          <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#A5A7C4]">
              <BookOpen className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>Lessons Completed</span>
            </div>
            <p
              data-testid="progress-lessons-count"
              className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums"
            >
              {progress.completedLessonIds.length}{' '}
              <span className="text-xs font-normal text-[#A5A7C4]">
                / {ASTRONOMY_LESSONS.length}
              </span>
            </p>
          </div>

          <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#A5A7C4]">
              <Route className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span>Journeys Completed</span>
            </div>
            <p
              data-testid="progress-journeys-count"
              className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums"
            >
              {progress.completedJourneyIds.length}{' '}
              <span className="text-xs font-normal text-[#A5A7C4]">
                / {COSMIC_JOURNEYS.length}
              </span>
            </p>
          </div>

          <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#A5A7C4]">
              <Award className="h-3.5 w-3.5 text-[#E5A952]" aria-hidden="true" />
              <span>Quiz Attempts</span>
            </div>
            <p
              data-testid="progress-quiz-attempts"
              className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums"
            >
              {totalQuizAttempts}
            </p>
          </div>

          <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#A5A7C4]">
              <Orbit className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>Objects Explored</span>
            </div>
            <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
              {progress.exploredObjectIds.length}{' '}
              <span className="text-xs font-normal text-[#A5A7C4]">
                / {totalCatalogObjects}
              </span>
            </p>
          </div>

          <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#A5A7C4]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span>Journey Stages</span>
            </div>
            <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
              {progress.completedChapterIds.length}{' '}
              <span className="text-xs font-normal text-[#A5A7C4]">
                / {totalChapters}
              </span>
            </p>
          </div>
        </div>
      </Card>
      </Reveal>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Journeys + Quiz Scores & Attempt Log */}
        <div className="space-y-6 lg:col-span-7">
          <Stagger className="space-y-6">
          <StaggerItem>
          <Card className="relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/15 blur-[95px]"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="abyss-eyebrow">Guided Expeditions</p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Guided Journeys
                </h2>
              </div>
              <Link
                href="/journeys"
                className="abyss-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
              >
                Browse Journeys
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

                return (
                  <Link
                    key={journey.id}
                    href={`/journeys/${journey.id}`}
                    className="group block rounded-2xl abyss-glass-flat p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                        {journey.title}
                      </p>
                      <span className="font-mono text-xs text-[#7FD8F0] tabular-nums">
                        {done} / {journey.chapters.length} stages · {statusLabel}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_10px_rgba(109,74,255,0.55)] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>
          </StaggerItem>

          {/* Quiz Scores & Attempts */}
          <StaggerItem>
          <Card className="relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[95px]"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="abyss-eyebrow">Knowledge Checks</p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Quiz Scores &amp; Attempts
                </h2>
              </div>
              <Link
                href="/learning"
                className="abyss-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/45 hover:text-white"
              >
                Open Learning Hub
              </Link>
            </div>

            {quizEntries.length === 0 ? (
              <p className="relative mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                No quizzes submitted yet. Complete a knowledge check inside any Learning
                Hub lesson or Guided Journey to record your scores here.
              </p>
            ) : (
              <ul className="relative mt-4 divide-y divide-[#A5A7C4]/10 rounded-2xl abyss-neumo-inset px-4">
                {quizEntries.map((rec) => {
                  const meta = resolveQuizMeta(rec.lessonId, rec.title);
                  const pct = Math.round((rec.bestScore / rec.totalQuestions) * 100);
                  return (
                    <li
                      key={rec.lessonId}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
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
                          <p className="truncate font-medium text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
                            {meta.title}
                          </p>
                          <p className="font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                            {meta.kindLabel} · {rec.attempts ?? 1}{' '}
                            {(rec.attempts ?? 1) === 1 ? 'attempt' : 'attempts'}
                          </p>
                        </div>
                      </Link>
                      <span className="font-mono text-xs text-[#50C6E8] tabular-nums shrink-0">
                        Best {rec.bestScore}/{rec.totalQuestions} ({pct}%)
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            {progress.quizAttempts.length > 0 && (
              <div className="relative mt-5 border-t border-[#A5A7C4]/12 pt-4">
                <p className="font-mono text-[11px] tracking-[0.1em] text-[#A5A7C4] uppercase">
                  Recent Quiz Activity
                </p>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {progress.quizAttempts.slice(0, 5).map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex items-center justify-between gap-2 rounded-xl abyss-glass-flat px-3 py-2 text-[#A5A7C4]"
                    >
                      <span className="truncate text-[#F5F4FF]/85">
                        {attempt.title}
                      </span>
                      <span className="font-mono text-[#50C6E8] tabular-nums shrink-0">
                        {attempt.score}/{attempt.totalQuestions}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
          </StaggerItem>

          {/* Completed Lessons Checklist */}
          <StaggerItem>
          <Card className="relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="abyss-eyebrow">Curriculum Milestones</p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Completed Lessons
                </h2>
              </div>
              <span className="abyss-pill rounded-full px-3 py-1.5 font-mono text-[11px] text-[#7FD8F0] tabular-nums">
                {progress.completedLessonIds.length} / {ASTRONOMY_LESSONS.length}
              </span>
            </div>

            {progress.completedLessonIds.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                No lessons marked complete yet. Open any topic in the Learning Hub to
                begin.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {progress.completedLessonIds.map((id) => {
                  const lesson = getLessonBySlug(id);
                  if (!lesson) return null;
                  return (
                    <Link
                      key={id}
                      href={`/learning/${lesson.id}`}
                      className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]/45 hover:text-[#7FD8F0]"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#50C6E8]"
                        aria-hidden="true"
                      />
                      <span>{lesson.title}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>
          </StaggerItem>
          </Stagger>
        </div>

        {/* Right: Recently Viewed Lessons, Recently Explored Objects & Saved Bookmarks */}
        <Stagger className="space-y-6 lg:col-span-5" delay={0.08}>
          <StaggerItem>
          <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#50C6E8]/12 blur-[95px]"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="abyss-neumo flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#7FD8F0]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Recently Viewed Lessons
                </h2>
              </div>
              <Link
                href="/learning"
                className="text-xs font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
              >
                All Lessons
              </Link>
            </div>

            {recentLessons.length === 0 ? (
              <p className="relative mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                Lessons you open in the Learning Hub will appear here for quick review.
              </p>
            ) : (
              <ul className="relative mt-4 space-y-2">
                {recentLessons.slice(0, 5).map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      href={`/learning/${lesson.id}`}
                      className="group flex items-center justify-between gap-2 rounded-2xl abyss-glass-flat px-3.5 py-3 text-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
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
          </Card>
          </StaggerItem>

          <StaggerItem>
          <Card className="relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/15 blur-[95px]"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="abyss-eyebrow">Exploration Log</p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Recently Explored Objects
                </h2>
              </div>
              <Link
                href="/explorer"
                className="text-xs font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
              >
                Explorer
              </Link>
            </div>
            <div className="relative mt-4 flex flex-wrap gap-2">
              {progress.exploredObjectIds.map((id) => {
                const item = resolveDisplayItem(id);
                return (
                  <Link
                    key={id}
                    href={item.href}
                    className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]/45 hover:text-[#7FD8F0]"
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </Card>
          </StaggerItem>

          <StaggerItem>
          <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-[#E5A952]/10 blur-[90px]"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="abyss-eyebrow">Saved Targets</p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Saved Bookmarks
                </h2>
              </div>
              <span className="abyss-pill rounded-full px-3 py-1.5 font-mono text-[11px] text-[#F0C377] tabular-nums">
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
                      className="flex items-center justify-between gap-3 rounded-2xl abyss-glass-flat px-3.5 py-3"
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
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          </StaggerItem>
        </Stagger>
      </div>
    </div>
  );
}
