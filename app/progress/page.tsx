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
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/14 pb-6">
        <div>
          <p className="font-mono text-xs text-[#50C6E8]">
            Explore · Understand · Experiment · Learn
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F5F4FF]">
            My Progress
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
            Track completed lessons, guided journeys, quiz attempts and scores, recently
            explored objects, and saved observatory bookmarks.
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 text-left sm:items-end sm:text-right">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A5A7C4]">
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
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] transition-colors hover:text-[#F5F4FF]"
          >
            <span>Manage profile &amp; data in Settings</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {!user && (
        <Card
          variant="elevated"
          className="flex flex-col items-start justify-between gap-4 border-[#6D4AFF]/30 p-5 sm:flex-row sm:items-center"
        >
          <div>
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
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-[#6D4AFF] px-4 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5C39F0] whitespace-nowrap"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign In to Sync</span>
          </Link>
        </Card>
      )}

      {/* Mastery Banner & Tracked Counters */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#A5A7C4]">Overall Observatory Mastery</p>
            <p
              data-testid="progress-mastery-pct"
              className="mt-1 font-mono text-3xl font-bold text-[#F5F4FF] tabular-nums"
            >
              {masteryPercent}%
            </p>
          </div>
          <p className="font-mono text-xs text-[#50C6E8]">
            Rank:{' '}
            {masteryPercent >= 80
              ? 'Senior Observer'
              : masteryPercent >= 35
                ? 'Active Investigator'
                : 'New Explorer'}
          </p>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#090B1B]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#50C6E8] transition-all duration-300"
            style={{ width: `${Math.max(4, masteryPercent)}%` }}
          />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#A5A7C4]">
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

          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#A5A7C4]">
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

          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#A5A7C4]">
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

          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#A5A7C4]">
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

          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#A5A7C4]">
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

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Journeys + Quiz Scores & Attempt Log */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                Guided Journeys
              </h2>
              <Link
                href="/journeys"
                className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
              >
                Browse Journeys
              </Link>
            </div>
            <div className="mt-4 space-y-3.5">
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
                    className="block rounded-lg border border-[#A5A7C4]/12 bg-[#090B1B]/60 p-4 transition-colors hover:border-[#6D4AFF]/55"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#F5F4FF]">
                        {journey.title}
                      </p>
                      <span className="font-mono text-xs text-[#50C6E8] tabular-nums">
                        {done} / {journey.chapters.length} stages · {statusLabel}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#17182B]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#50C6E8] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>

          {/* Quiz Scores & Attempts */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                Quiz Scores &amp; Attempts
              </h2>
              <Link
                href="/learning"
                className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
              >
                Open Learning Hub
              </Link>
            </div>

            {quizEntries.length === 0 ? (
              <p className="mt-4 text-sm text-[#A5A7C4]">
                No quizzes submitted yet. Complete a knowledge check inside any Learning
                Hub lesson or Guided Journey to record your scores here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#A5A7C4]/12">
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
              <div className="mt-5 border-t border-[#A5A7C4]/12 pt-4">
                <p className="font-mono text-xs text-[#A5A7C4]">
                  Recent Quiz Activity
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  {progress.quizAttempts.slice(0, 5).map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex items-center justify-between gap-2 text-[#A5A7C4]"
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

          {/* Completed Lessons Checklist */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                Completed Lessons
              </h2>
              <span className="font-mono text-xs text-[#A5A7C4] tabular-nums">
                {progress.completedLessonIds.length} / {ASTRONOMY_LESSONS.length}
              </span>
            </div>

            {progress.completedLessonIds.length === 0 ? (
              <p className="mt-4 text-sm text-[#A5A7C4]">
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#50C6E8]/30 bg-[#17182B] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]"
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
        </div>

        {/* Right: Recently Viewed Lessons, Recently Explored Objects & Saved Bookmarks */}
        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                  Recently Viewed Lessons
                </h2>
              </div>
              <Link
                href="/learning"
                className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
              >
                All Lessons
              </Link>
            </div>

            {recentLessons.length === 0 ? (
              <p className="mt-4 text-sm text-[#A5A7C4]">
                Lessons you open in the Learning Hub will appear here for quick review.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {recentLessons.slice(0, 5).map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      href={`/learning/${lesson.id}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#A5A7C4]/12 bg-[#090B1B]/60 px-3.5 py-2.5 text-xs transition-colors hover:border-[#6D4AFF]/55"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F5F4FF]">
                          {lesson.title}
                        </p>
                        <p className="text-[11px] text-[#A5A7C4]">
                          {lesson.category} · {lesson.difficulty}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#50C6E8]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                Recently Explored Objects
              </h2>
              <Link
                href="/explorer"
                className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
              >
                Explorer
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {progress.exploredObjectIds.map((id) => {
                const item = resolveDisplayItem(id);
                return (
                  <Link
                    key={id}
                    href={item.href}
                    className="rounded-lg border border-[#A5A7C4]/16 bg-[#17182B] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]/60 hover:text-[#50C6E8]"
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                Saved Bookmarks
              </h2>
              <span className="font-mono text-xs text-[#A5A7C4] tabular-nums">
                {progress.bookmarkedObjectIds.length} saved
              </span>
            </div>

            {progress.bookmarkedObjectIds.length === 0 ? (
              <p className="mt-4 text-sm text-[#A5A7C4]">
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
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#A5A7C4]/12 bg-[#090B1B]/60 px-3.5 py-2.5"
                    >
                      <Link href={item.href} className="group min-w-0 flex-1">
                        <p className="flex items-center gap-2 text-sm font-medium text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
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
                        className="rounded-md p-1.5 text-[#A5A7C4] transition-colors hover:bg-[#17182B] hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
