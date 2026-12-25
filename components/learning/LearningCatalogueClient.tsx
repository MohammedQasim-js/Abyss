'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import LessonIllustration from '@/components/learning/LessonIllustration';
import NasaApodCard from '@/components/nasa/NasaApodCard';
import { useAbyss } from '@/components/providers/AbyssProvider';
import {
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';
import {
  ASTRONOMY_LESSONS,
  LESSON_TOPIC_CATEGORIES,
} from '@/lib/data/curriculum';
import {
  filterLessons,
  getRecommendedLessons,
} from '@/lib/learning/recommendations';
import type {
  AstronomyLesson,
  LearningDifficulty,
  LessonTopicCategory,
} from '@/lib/types';
import { cn } from '@/lib/utils';

const DIFFICULTY_OPTIONS: ReadonlyArray<LearningDifficulty | 'All'> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

function difficultyTone(difficulty: LearningDifficulty): string {
  if (difficulty === 'Beginner') return 'text-[#50C6E8]';
  if (difficulty === 'Intermediate') return 'text-[#A78BFA]';
  return 'text-[#E5A952]';
}

export default function LearningCatalogueClient({
  lessons = ASTRONOMY_LESSONS,
}: {
  lessons?: readonly AstronomyLesson[];
}) {
  const { progress } = useAbyss();
  const [query, setQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<
    LessonTopicCategory | 'All'
  >('All');
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<
    LearningDifficulty | 'All'
  >('All');

  const isFiltering =
    query.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All';

  const filteredLessons = React.useMemo(
    () =>
      filterLessons(lessons, {
        query,
        category: selectedCategory,
        difficulty: selectedDifficulty,
      }),
    [lessons, query, selectedCategory, selectedDifficulty]
  );

  const featuredLessons = React.useMemo(
    () => lessons.filter((l) => l.featured),
    [lessons]
  );

  const recentlyViewedLessons = React.useMemo(
    () =>
      progress.recentlyViewedLessonIds
        .map((id) => lessons.find((l) => l.id === id))
        .filter((l): l is AstronomyLesson => Boolean(l)),
    [lessons, progress.recentlyViewedLessonIds]
  );

  const recommendedLessons = React.useMemo(
    () => getRecommendedLessons(lessons, progress, 3),
    [lessons, progress]
  );

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Header */}
      <Reveal>
        <header className="abyss-border-glow relative isolate flex flex-wrap items-end justify-between gap-7 overflow-hidden rounded-[28px] bg-[#0B0E22] px-6 py-9 shadow-[0_40px_100px_-50px_rgba(1,3,10,0.95)] sm:px-9 sm:py-11">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-28 -left-16 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/30 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-20 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-[#50C6E8]/12 blur-[100px]"
          />

          <div className="max-w-2xl">
            <p className="abyss-eyebrow">Curated Astrophysics Curriculum</p>
            <h1 className="abyss-hero-title mt-4 text-[clamp(2.2rem,5vw,3.6rem)] text-[#F5F4FF]">
              Learning <span className="abyss-gradient-text">Hub</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#B9BBD4] sm:text-[15px]">
              Master core astronomy concepts across gravity, black holes, stars, galaxies,
              exoplanets, orbital mechanics, gravitational lensing, and space-time
              relativity—paired with interactive simulations and knowledge-check quizzes.
            </p>
          </div>

          <div className="abyss-glass flex w-full flex-col gap-2.5 rounded-2xl px-5 py-4 text-left sm:w-auto sm:min-w-[260px] sm:text-right">
            <p className="text-[11px] tracking-[0.04em] text-[#A5A7C4]">
              Curriculum Progress
            </p>
            <p className="font-mono text-lg font-semibold text-[#7FD8F0] tabular-nums">
              {progress.completedLessonIds.length} / {lessons.length} lessons completed
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_12px_rgba(109,74,255,0.65)] transition-all duration-500"
                style={{
                  width: `${lessons.length ? Math.round((progress.completedLessonIds.length / lessons.length) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </header>
      </Reveal>

      {/* Search & Multi-Facet Filter Bar */}
      <section
        aria-label="Search and filter lessons"
        className="abyss-card space-y-4 rounded-[24px] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Field */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-[#7FD8F0]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons, topics, or equations (e.g. lensing, gravity, orbits)"
              aria-label="Search learning lessons"
              className="abyss-field h-11 w-full rounded-xl pr-10 pl-10 text-sm text-[#F5F4FF] placeholder:text-[#A5A7C4]/60 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#A5A7C4] transition-colors hover:bg-[#17182B]/80 hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Difficulty Filter Segmented Tabs */}
          <div
            role="group"
            aria-label="Filter by difficulty level"
            className="abyss-neumo-inset inline-flex flex-wrap items-center gap-1 rounded-[14px] p-1"
          >
            {DIFFICULTY_OPTIONS.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={selectedDifficulty === level}
                onClick={() => setSelectedDifficulty(level)}
                className={cn(
                  'shrink-0 rounded-[10px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                  selectedDifficulty === level
                    ? 'abyss-liquid text-[#F5F4FF]'
                    : 'text-[#A5A7C4] hover:bg-[#17182B]/60 hover:text-[#F5F4FF]'
                )}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Categories Bar */}
        <div
          role="group"
          aria-label="Filter by topic category"
          className="flex flex-wrap items-center gap-1.5 border-t border-[#A5A7C4]/12 pt-4"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={cn(
              'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
              selectedCategory === 'All'
                ? 'border-[#A78BFA]/50 bg-gradient-to-r from-[#6D4AFF]/35 to-[#50C6E8]/20 text-[#F5F4FF] shadow-[0_0_22px_-10px_rgba(109,74,255,0.9),inset_0_1px_0_rgba(255,255,255,0.1)]'
                : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
            )}
          >
            All Topics
          </button>
          {LESSON_TOPIC_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                selectedCategory === category
                  ? 'border-[#A78BFA]/50 bg-gradient-to-r from-[#6D4AFF]/35 to-[#50C6E8]/20 text-[#F5F4FF] shadow-[0_0_22px_-10px_rgba(109,74,255,0.9),inset_0_1px_0_rgba(255,255,255,0.1)]'
                  : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Recently Viewed Lessons (shown once user opens any lesson) */}
      {recentlyViewedLessons.length > 0 && !isFiltering && (
        <section
          data-testid="recently-viewed-lessons"
          aria-labelledby="recent-lessons-heading"
          className="space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="abyss-neumo flex h-8 w-8 items-center justify-center rounded-xl">
              <Clock className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
            </span>
            <h2
              id="recent-lessons-heading"
              className="font-display text-xl font-semibold tracking-tight text-[#F5F4FF]"
            >
              Recently Viewed Lessons
            </h2>
          </div>

          <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewedLessons.slice(0, 4).map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              const quizRec = progress.quizRecords[lesson.id];
              return (
                <StaggerItem key={lesson.id} className="h-full">
                  <Link
                    href={`/learning/${lesson.id}`}
                    className="abyss-card abyss-card-hover group flex h-full flex-col justify-between rounded-[22px] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#A5A7C4]">
                        <span>{lesson.category}</span>
                        {completed && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-[#50C6E8]"
                            aria-label="Completed"
                          />
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                        {lesson.title}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-3 text-[11px] text-[#A5A7C4]">
                      <span className={difficultyTone(lesson.difficulty)}>
                        {lesson.difficulty}
                      </span>
                      <span className="font-mono tabular-nums">
                        {quizRec
                          ? `Quiz ${quizRec.bestScore}/${quizRec.totalQuestions}`
                          : 'Continue reading'}
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      )}

      {/* Featured Lessons (when browsing full catalogue) */}
      {!isFiltering && (
        <section aria-labelledby="featured-lessons-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-4">
            <div>
              <p className="abyss-eyebrow flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#E5A952]" aria-hidden="true" />
                Editor&apos;s Picks
              </p>
              <h2
                id="featured-lessons-heading"
                className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF]"
              >
                Featured Lessons
              </h2>
            </div>
          </div>

          <Stagger className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {featuredLessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              const quizRec = progress.quizRecords[lesson.id];
              return (
                <StaggerItem key={lesson.id} className="h-full">
                  <article
                    data-testid={`featured-lesson-${lesson.id}`}
                    className="abyss-card abyss-card-hover relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-5 sm:p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[#6D4AFF]/14 blur-[80px]"
                    />
                    <div className="relative space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#A5A7C4]">
                        <span className="rounded-full border border-[#A78BFA]/20 bg-[#6D4AFF]/10 px-2.5 py-1 text-[11px] text-[#C4B5FD]">
                          {lesson.category}
                        </span>
                        <span className={difficultyTone(lesson.difficulty)}>
                          {lesson.difficulty}
                        </span>
                      </div>

                      <LessonIllustration
                        illustrationKey={lesson.illustrationKey}
                        caption={lesson.illustrationCaption}
                        basis={lesson.illustrationBasis}
                        compact
                      />

                      <div>
                        <h3 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                          {lesson.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                          {lesson.summary}
                        </p>
                      </div>
                    </div>

                    <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4 text-xs">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                        <span>{lesson.readMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.quiz.length} questions</span>
                        {completed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#7FD8F0]">
                              {quizRec
                                ? `${quizRec.bestScore}/${quizRec.totalQuestions}`
                                : 'Done'}
                            </span>
                          </>
                        )}
                      </div>

                      <Link
                        href={`/learning/${lesson.id}`}
                        className="abyss-liquid group inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <span>Start Lesson</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      )}

      {/* Recommended Learning Content */}
      {!isFiltering && (
        <section
          aria-labelledby="recommended-lessons-heading"
          className="abyss-border-glow abyss-glass relative space-y-5 overflow-hidden rounded-[26px] p-6 sm:p-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-20 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[90px]"
          />
          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="abyss-eyebrow flex items-center gap-2">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Personalized Path
              </p>
              <h2
                id="recommended-lessons-heading"
                className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF]"
              >
                Recommended Next for You
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                Tailored to your explored celestial objects and curriculum progression.
              </p>
            </div>
            <Link
              href="/progress"
              className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
            >
              <span>View full progress</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <Stagger className="relative grid grid-cols-1 gap-4 md:grid-cols-3">
            {recommendedLessons.map((lesson) => (
              <StaggerItem key={lesson.id} className="h-full">
                <Link
                  href={`/learning/${lesson.id}`}
                  className="abyss-card abyss-card-hover group flex h-full flex-col justify-between rounded-[22px] p-5"
                >
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
                      <span className={difficultyTone(lesson.difficulty)}>
                        {lesson.difficulty}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.category}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                      {lesson.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                      {lesson.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-3 text-xs font-medium text-[#F5F4FF]">
                    <span className="font-mono text-[11px] text-[#A5A7C4]">
                      {lesson.readMinutes} min · {lesson.quiz.length} quiz questions
                    </span>
                    <span className="abyss-neumo flex h-7 w-7 items-center justify-center rounded-lg transition-colors group-hover:border-[#A78BFA]/45">
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#7FD8F0] transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Full / Filtered Lesson Library */}
      <section aria-labelledby="all-lessons-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
          <div>
            <p className="abyss-eyebrow flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Lesson Library
            </p>
            <div className="mt-2 flex items-center gap-2.5">
              <h2
                id="all-lessons-heading"
                className="font-display text-2xl font-semibold tracking-tight text-[#F5F4FF]"
              >
                {isFiltering ? 'Matching Lessons' : 'Complete Astronomy Library'}
              </h2>
              <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                ({filteredLessons.length})
              </span>
            </div>
          </div>

          {isFiltering && (
            <button
              type="button"
              onClick={resetFilters}
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center rounded-xl px-3.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:text-white"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredLessons.length === 0 ? (
          <div className="abyss-card relative overflow-hidden rounded-[24px] p-10 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D4AFF]/16 blur-[80px]"
            />
            <p className="relative font-display text-lg font-semibold text-[#F5F4FF]">
              No lessons matched your current search or filter.
            </p>
            <p className="relative mt-2 text-xs leading-relaxed text-[#A5A7C4]">
              Try searching for a broader astronomy topic or reset your active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="abyss-liquid relative mt-5 inline-flex h-10 items-center rounded-xl px-5 text-xs font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              Show All {lessons.length} Lessons
            </button>
          </div>
        ) : (
          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredLessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              const quizRec = progress.quizRecords[lesson.id];
              return (
                <StaggerItem key={lesson.id} className="h-full">
                  <article
                    data-testid={`lesson-card-${lesson.id}`}
                    className="abyss-card abyss-card-hover flex h-full flex-col justify-between rounded-[24px] p-5 sm:p-6"
                  >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#A5A7C4]">
                      <div className="flex items-center gap-2">
                        <span className={difficultyTone(lesson.difficulty)}>
                          {lesson.difficulty}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.category}</span>
                      </div>
                      {completed && (
                        <span className="inline-flex items-center gap-1 text-[#50C6E8]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Completed
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F5F4FF]">
                        {lesson.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                        {lesson.summary}
                      </p>
                    </div>

                    <ul className="space-y-1 border-t border-[#A5A7C4]/10 pt-3 text-xs text-[#A5A7C4]">
                      {lesson.learningObjectives.slice(0, 2).map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8]"
                          />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4 text-xs">
                    <span className="font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                      {lesson.readMinutes} min read · {lesson.quiz.length} quiz questions
                      {quizRec
                        ? ` · Best ${quizRec.bestScore}/${quizRec.totalQuestions}`
                        : ''}
                    </span>

                    <Link
                      href={`/learning/${lesson.id}`}
                      className="abyss-neumo abyss-neumo-hover inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-medium whitespace-nowrap text-[#F5F4FF] transition-colors hover:text-white"
                    >
                      <span>{completed ? 'Review Lesson' : 'Open Lesson'}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#A78BFA]"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </section>

      {/* NASA Daily Astronomy Picture of the Day & Reference Briefing */}
      <section
        aria-labelledby="learning-nasa-apod-heading"
        className="abyss-border-glow relative space-y-5 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#101329]/90 via-[#0D1023]/85 to-[#090B1B]/90 p-6 shadow-[0_30px_80px_-40px_rgba(1,3,10,0.95)] sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#50C6E8]/10 blur-[100px]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="abyss-eyebrow">
              Real Astronomy Imagery &amp; Daily Observation
            </p>
            <h2
              id="learning-nasa-apod-heading"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF]"
            >
              NASA Observatory Highlight
            </h2>
          </div>
          <Link
            href="/learning/exoplanet-detection"
            className="abyss-pill group inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#E4DDFF] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
          >
            <span>Explore Live Exoplanet Data in Curriculum</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#7FD8F0] transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="relative">
          <NasaApodCard compact />
        </div>
      </section>
    </div>
  );
}
