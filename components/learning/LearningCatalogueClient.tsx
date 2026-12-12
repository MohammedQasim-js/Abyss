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
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/14 pb-6">
        <div>
          <p className="font-mono text-xs text-[#50C6E8]">
            Curated Astrophysics Curriculum
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F5F4FF]">
            Learning Hub
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
            Master core astronomy concepts across gravity, black holes, stars, galaxies,
            exoplanets, orbital mechanics, gravitational lensing, and space-time
            relativity—paired with interactive simulations and knowledge-check quizzes.
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 text-left sm:items-end sm:text-right">
          <p className="text-xs text-[#A5A7C4]">Curriculum Progress</p>
          <p className="font-mono text-lg font-semibold text-[#50C6E8] tabular-nums">
            {progress.completedLessonIds.length} / {lessons.length} lessons completed
          </p>
        </div>
      </header>

      {/* Search & Multi-Facet Filter Bar */}
      <section
        aria-label="Search and filter lessons"
        className="space-y-4 rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Field */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A5A7C4]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons, topics, or equations (e.g. lensing, gravity, orbits)"
              aria-label="Search learning lessons"
              className="h-11 w-full rounded-lg border border-[#A5A7C4]/22 bg-[#090B1B] pr-10 pl-10 text-sm text-[#F5F4FF] placeholder:text-[#A5A7C4]/65 focus:border-[#6D4AFF] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Difficulty Filter Segmented Tabs */}
          <div
            role="group"
            aria-label="Filter by difficulty level"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#090B1B] p-1"
          >
            {DIFFICULTY_OPTIONS.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={selectedDifficulty === level}
                onClick={() => setSelectedDifficulty(level)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  selectedDifficulty === level
                    ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                    : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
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
              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
              selectedCategory === 'All'
                ? 'border-[#50C6E8] bg-[#50C6E8]/15 text-[#50C6E8]'
                : 'border-[#A5A7C4]/18 bg-[#090B1B] text-[#A5A7C4] hover:border-[#A5A7C4]/35 hover:text-[#F5F4FF]'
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
                'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                selectedCategory === category
                  ? 'border-[#50C6E8] bg-[#50C6E8]/15 text-[#50C6E8]'
                  : 'border-[#A5A7C4]/18 bg-[#090B1B] text-[#A5A7C4] hover:border-[#A5A7C4]/35 hover:text-[#F5F4FF]'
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
          className="space-y-3"
        >
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
            <h2
              id="recent-lessons-heading"
              className="font-display text-lg font-semibold text-[#F5F4FF]"
            >
              Recently Viewed Lessons
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewedLessons.slice(0, 4).map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              const quizRec = progress.quizRecords[lesson.id];
              return (
                <Link
                  key={lesson.id}
                  href={`/learning/${lesson.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-4 transition-colors hover:border-[#6D4AFF]"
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
                    <h3 className="mt-1.5 font-display text-sm font-semibold text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
                      {lesson.title}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-2.5 text-[11px] text-[#A5A7C4]">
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
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Lessons (when browsing full catalogue) */}
      {!isFiltering && (
        <section aria-labelledby="featured-lessons-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
            <h2
              id="featured-lessons-heading"
              className="font-display text-xl font-semibold text-[#F5F4FF]"
            >
              Featured Lessons
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {featuredLessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              const quizRec = progress.quizRecords[lesson.id];
              return (
                <article
                  key={lesson.id}
                  data-testid={`featured-lesson-${lesson.id}`}
                  className="flex flex-col justify-between rounded-xl border border-[#6D4AFF]/30 bg-[#101329] p-5 transition-colors hover:border-[#6D4AFF]"
                >
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#A5A7C4]">
                      <span>{lesson.category}</span>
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
                      <h3 className="font-display text-lg font-semibold text-[#F5F4FF]">
                        {lesson.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                        {lesson.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4 text-xs">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                      <span>{lesson.readMinutes} min</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.quiz.length} questions</span>
                      {completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#50C6E8]">
                            {quizRec
                              ? `${quizRec.bestScore}/${quizRec.totalQuestions}`
                              : 'Done'}
                          </span>
                        </>
                      )}
                    </div>

                    <Link
                      href={`/learning/${lesson.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-3.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE] whitespace-nowrap shrink-0"
                    >
                      <span>Start Lesson</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Recommended Learning Content */}
      {!isFiltering && (
        <section
          aria-labelledby="recommended-lessons-heading"
          className="space-y-4 rounded-xl border border-[#A5A7C4]/15 bg-[#0D1023] p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <h2
                  id="recommended-lessons-heading"
                  className="font-display text-lg font-semibold text-[#F5F4FF]"
                >
                  Recommended Next for You
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#A5A7C4]">
                Tailored to your explored celestial objects and curriculum progression.
              </p>
            </div>
            <Link
              href="/progress"
              className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF] whitespace-nowrap"
            >
              View full progress
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {recommendedLessons.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/learning/${lesson.id}`}
                className="group flex flex-col justify-between rounded-lg border border-[#A5A7C4]/14 bg-[#101329] p-4 transition-colors hover:border-[#50C6E8]/60"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
                    <span className={difficultyTone(lesson.difficulty)}>
                      {lesson.difficulty}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.category}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#F5F4FF] group-hover:text-[#50C6E8] transition-colors">
                    {lesson.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                    {lesson.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-medium text-[#F5F4FF]">
                  <span className="font-mono text-[11px] text-[#A5A7C4]">
                    {lesson.readMinutes} min · {lesson.quiz.length} quiz questions
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#50C6E8] transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Full / Filtered Lesson Library */}
      <section aria-labelledby="all-lessons-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
            <h2
              id="all-lessons-heading"
              className="font-display text-xl font-semibold text-[#F5F4FF]"
            >
              {isFiltering ? 'Matching Lessons' : 'Complete Astronomy Library'}
            </h2>
            <span className="font-mono text-xs text-[#A5A7C4] tabular-nums">
              ({filteredLessons.length})
            </span>
          </div>

          {isFiltering && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredLessons.length === 0 ? (
          <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-8 text-center">
            <p className="font-display text-base font-semibold text-[#F5F4FF]">
              No lessons matched your current search or filter.
            </p>
            <p className="mt-1.5 text-xs text-[#A5A7C4]">
              Try searching for a broader astronomy topic or reset your active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#6D4AFF] px-4 text-xs font-medium text-[#F5F4FF] hover:bg-[#5B38EE]"
            >
              Show All {lessons.length} Lessons
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredLessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              const quizRec = progress.quizRecords[lesson.id];
              return (
                <article
                  key={lesson.id}
                  data-testid={`lesson-card-${lesson.id}`}
                  className="flex flex-col justify-between rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5 transition-colors hover:border-[#6D4AFF]/65"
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
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] hover:bg-[#1E2038] whitespace-nowrap shrink-0"
                    >
                      <span>{completed ? 'Review Lesson' : 'Open Lesson'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* NASA Daily Astronomy Picture of the Day & Reference Briefing */}
      <section
        aria-labelledby="learning-nasa-apod-heading"
        className="space-y-4 border-t border-[#A5A7C4]/14 pt-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs text-[#50C6E8]">
              Real Astronomy Imagery &amp; Daily Observation
            </p>
            <h2
              id="learning-nasa-apod-heading"
              className="mt-1 font-display text-xl font-semibold text-[#F5F4FF]"
            >
              NASA Observatory Highlight
            </h2>
          </div>
          <Link
            href="/learning/exoplanet-detection"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
          >
            <span>Explore Live Exoplanet Data in Curriculum</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <NasaApodCard compact />
      </section>
    </div>
  );
}
