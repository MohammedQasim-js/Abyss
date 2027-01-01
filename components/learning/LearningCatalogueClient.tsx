'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import NasaApodCard from '@/components/nasa/NasaApodCard';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { SegmentedControl } from '@/components/ui';
import {
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';
import {
  ASTRONOMY_LESSONS,
  LESSON_TOPIC_CATEGORIES,
} from '@/lib/data/curriculum';
import { LESSON_CATEGORY_IMAGES } from '@/lib/data/media-assets';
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

const DIFFICULTY_META: Record<
  LearningDifficulty,
  { level: number; text: string; dot: string }
> = {
  Beginner: {
    level: 1,
    text: 'text-[#8AD6E2]',
    dot: 'bg-[#62C7D6]',
  },
  Intermediate: {
    level: 2,
    text: 'text-[#E8BE7E]',
    dot: 'bg-[#E3A64B]',
  },
  Advanced: {
    level: 3,
    text: 'text-[#E8BE7E]',
    dot: 'bg-[#E3A64B]',
  },
};

function DifficultyMeter({
  difficulty,
  className,
}: {
  difficulty: LearningDifficulty;
  className?: string;
}) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      aria-label={`Difficulty: ${difficulty}`}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn(
              'w-1',
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3',
              step <= meta.level ? meta.dot : 'bg-[#96A1AA]/20'
            )}
          />
        ))}
      </span>
      <span className={cn('font-mono text-[11px] tracking-[0.06em]', meta.text)}>
        {difficulty}
      </span>
    </span>
  );
}

interface LessonPathDefinition {
  id: string;
  title: string;
  description: string;
  lessonIds: readonly string[];
  accent: string;
}

const LESSON_PATHS: readonly LessonPathDefinition[] = [
  {
    id: 'gravity-and-orbits',
    title: 'Gravity & Orbits',
    description:
      'Begin with universal gravitation, then follow how it shapes Kepler’s laws and planetary trajectories.',
    lessonIds: ['gravity-foundations', 'kepler-laws'],
    accent: '#62C7D6',
  },
  {
    id: 'stars-and-worlds',
    title: 'Stars, Galaxies & Worlds',
    description:
      'Trace matter from stellar lifecycles to galactic structure and the detection of distant exoplanets.',
    lessonIds: ['stellar-evolution', 'galaxies-cosmic-web', 'exoplanet-detection'],
    accent: '#E3A64B',
  },
  {
    id: 'relativity-and-lensing',
    title: 'Relativity & the Invisible Universe',
    description:
      'Use gravitational lensing to probe curved spacetime, then descend into black holes and time dilation.',
    lessonIds: [
      'gravitational-lensing-optics',
      'black-holes-relativity',
      'spacetime-relativity',
    ],
    accent: '#E3A64B',
  },
];

interface LessonCollectionDefinition {
  id: string;
  title: string;
  description: string;
  categories: readonly LessonTopicCategory[];
  imageCategory: LessonTopicCategory;
}

const LESSON_COLLECTIONS: readonly LessonCollectionDefinition[] = [
  {
    id: 'gravity-orbits',
    title: 'Gravity & Orbital Dynamics',
    description: 'Classical gravity and the geometry of orbits across the solar system.',
    categories: ['Gravity', 'Orbital Mechanics'],
    imageCategory: 'Orbital Mechanics',
  },
  {
    id: 'stars-galaxies-worlds',
    title: 'Stars, Galaxies & Exoplanets',
    description: 'Stellar evolution, galactic structure, and how we find distant worlds.',
    categories: ['Stars & Stellar Evolution', 'Galaxies', 'Exoplanets'],
    imageCategory: 'Galaxies',
  },
  {
    id: 'relativity-lensing',
    title: 'Relativity, Lensing & Black Holes',
    description: 'Curved spacetime, cosmic lenses, and the physics of event horizons.',
    categories: ['Gravitational Lensing', 'Black Holes', 'Space-Time & Relativity'],
    imageCategory: 'Black Holes',
  },
];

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

  const featuredTopic = featuredLessons[0] ?? lessons[0];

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

  const completedLessonSet = React.useMemo(
    () => new Set(progress.completedLessonIds),
    [progress.completedLessonIds]
  );

  const completedCount = lessons.filter((lesson) =>
    completedLessonSet.has(lesson.id)
  ).length;
  const progressPercent = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0;
  const totalReadMinutes = lessons.reduce((sum, l) => sum + l.readMinutes, 0);
  const totalQuizQuestions = lessons.reduce((sum, l) => sum + l.quiz.length, 0);
  const activeTopicCount = new Set(lessons.map((l) => l.category)).size;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
  };

  const numberedFeatured = featuredLessons.length > 0 ? featuredLessons : lessons.slice(0, 3);

  const renderLibrary = () => (
    <section aria-labelledby="all-lessons-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#F1E9D8]/12 pb-4">
        <div>
          <p className="atlas-kicker flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Lesson Library
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <h2
              id="all-lessons-heading"
              className="font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
            >
              {isFiltering ? 'Matching Lessons' : 'Complete Astronomy Library'}
            </h2>
            <span className="font-mono text-[11px] text-[#96A1AA] tabular-nums">
              ({filteredLessons.length})
            </span>
          </div>
        </div>

        {isFiltering && (
          <button
            type="button"
            onClick={resetFilters}
            className="atlas-cta atlas-cta-outline !min-h-9 !px-3.5 !text-xs"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {filteredLessons.length === 0 ? (
        <div className="atlas-panel p-8 text-center sm:p-12">
          <p className="font-display text-xl font-normal text-[#F1E9D8]">
            No lessons matched your current search or filter.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#96A1AA]">
            Try searching for a broader astronomy topic or reset your active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="atlas-cta mt-5"
          >
            Show All {lessons.length} Lessons
          </button>
        </div>
      ) : (
        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredLessons.map((lesson) => {
            const completed = completedLessonSet.has(lesson.id);
            const quizRec = progress.quizRecords[lesson.id];
            const cover = LESSON_CATEGORY_IMAGES[lesson.category];
            return (
              <StaggerItem key={lesson.id} className="h-full">
                <article
                  data-testid={`lesson-card-${lesson.id}`}
                  className="atlas-panel group flex h-full flex-col overflow-hidden transition-colors hover:border-[#E3A64B]/45"
                >
                  <div className="atlas-figure relative h-36 border-b border-[#F1E9D8]/10">
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-65"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070B0F] via-[#070B0F]/25 to-transparent" />
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center border border-[#F1E9D8]/16 bg-[#05080B]/85 px-2 py-1 font-mono text-[11px] tracking-[0.08em] text-[#C9C6B8] uppercase">
                        {lesson.category}
                      </span>
                      {completed && (
                        <span className="inline-flex items-center gap-1 border border-[#7FC8A4]/40 bg-[#05080B]/85 px-2 py-1 font-mono text-[11px] text-[#7FC8A4]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <DifficultyMeter difficulty={lesson.difficulty} />
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#96A1AA] tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {lesson.readMinutes} min read
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-[1.25rem] leading-[1.25] font-normal tracking-[-0.01em] text-[#F1E9D8]">
                      {lesson.title}
                    </h3>
                    <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                      {lesson.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-[#F1E9D8]/8 pt-4 text-[0.8125rem] text-[#C9C6B8]">
                      {lesson.learningObjectives.slice(0, 2).map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-[7px] h-1 w-1 shrink-0 bg-[#62C7D6]"
                          />
                          <span className="leading-relaxed">{obj}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E9D8]/10 pt-4">
                      <span className="font-mono text-[11px] text-[#96A1AA] tabular-nums">
                        {lesson.quiz.length} quiz questions
                        {quizRec
                          ? ` · Best ${quizRec.bestScore}/${quizRec.totalQuestions}`
                          : ''}
                      </span>
                      <Link
                        href={`/learning/${lesson.id}`}
                        className="atlas-link whitespace-nowrap"
                      >
                        <span>{completed ? 'Review Lesson' : 'Open Lesson'}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </section>
  );

  return (
    <div className="mx-auto max-w-[1320px] space-y-10 px-4 py-6 sm:px-6 lg:space-y-12 lg:px-8 lg:py-8">
      {/* Editorial Library Hero */}
      <Reveal>
        <header className="atlas-frame grid grid-cols-1 gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-12 lg:items-end lg:px-12">
          {featuredTopic && (
            <Image
              src={LESSON_CATEGORY_IMAGES[featuredTopic.category]}
              alt=""
              fill
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
              referrerPolicy="no-referrer"
              className="-z-20 object-cover opacity-25"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(100deg,#070B0F_22%,rgba(7,11,15,0.88)_52%,rgba(7,11,15,0.55)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(rgba(241,233,216,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(241,233,216,0.06)_1px,transparent_1px)] [background-size:64px_64px]"
          />

          <div className="relative z-10 lg:col-span-7">
            <Reveal>
              <p className="atlas-kicker flex items-center gap-2.5 text-[#8AD6E2]">
                <span className="h-1.5 w-1.5 bg-[#62C7D6]" aria-hidden="true" />
                Curated Astrophysics Library
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <h1 className="mt-5 font-display text-[clamp(2.5rem,5.6vw,4.5rem)] leading-[1.02] font-normal tracking-[-0.02em] text-[#F1E9D8]">
                Learning <span className="text-[#E3A64B]">Hub.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-[0.9375rem] leading-[1.68] text-[#C9C6B8]">
                A curated library of astronomy lessons — from gravity and orbital
                mechanics to black holes, gravitational lensing, and the geometry of
                spacetime. Every topic pairs readable scientific prose with diagrams,
                deterministic simulations, and knowledge checks.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <dl className="mt-7 grid max-w-2xl grid-cols-2 gap-px border border-[#F1E9D8]/10 bg-[#F1E9D8]/10 sm:grid-cols-4">
                {[
                  ['Lessons', String(lessons.length)],
                  ['Topics', String(activeTopicCount)],
                  ['Reading', `${totalReadMinutes} min`],
                  ['Checks', String(totalQuizQuestions)],
                ].map(([label, value]) => (
                  <div key={label} className="bg-[#070B0F]/85 px-3.5 py-2.5">
                    <dt className="atlas-kicker">{label}</dt>
                    <dd className="mt-1 font-mono text-base text-[#F1E9D8] tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="relative z-10 min-w-0 lg:col-span-5">
            <div className="atlas-panel bg-[#0D1318]/95 p-5 sm:p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="atlas-kicker">Curriculum Progress</p>
                  <span className="font-mono text-sm text-[#8AD6E2] tabular-nums">
                    {progressPercent}%
                  </span>
                </div>
                <p className="font-mono text-base text-[#62C7D6] tabular-nums">
                  {completedCount} / {lessons.length} lessons completed
                </p>
                <div
                  role="progressbar"
                  aria-label="Curriculum completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPercent}
                  className="atlas-progress"
                >
                  <span
                    style={{
                      width: `${Math.max(progressPercent > 0 ? 3 : 0, progressPercent)}%`,
                    }}
                  />
                </div>
              </div>

              {featuredTopic && (
                <div className="mt-5 border-t border-[#F1E9D8]/12 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="atlas-kicker flex items-center gap-2 text-[#E8BE7E]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Featured Topic
                    </p>
                    <DifficultyMeter difficulty={featuredTopic.difficulty} />
                  </div>
                  <h2 className="mt-2.5 font-display text-[1.25rem] leading-[1.25] font-normal tracking-[-0.01em] text-[#F1E9D8]">
                    {featuredTopic.title}
                  </h2>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-[#96A1AA] tabular-nums">
                      {featuredTopic.category} · {featuredTopic.readMinutes} min
                    </span>
                    <Link
                      href={`/learning/${featuredTopic.id}`}
                      className="atlas-cta group !min-h-10 !px-4 !text-sm"
                    >
                      <span>
                        {completedLessonSet.has(featuredTopic.id)
                          ? 'Review Topic'
                          : 'Open Topic'}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </header>
      </Reveal>

      {/* Search & Filter Console */}
      <section
        aria-label="Search and filter lessons"
        className="atlas-panel p-4 sm:p-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-2xl flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-[#8AD6E2]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons, topics, or equations (e.g. lensing, gravity, orbits)"
              aria-label="Search learning lessons"
              className="abyss-field h-11 w-full rounded-[3px] pr-10 pl-10 text-sm text-[#F1E9D8] placeholder:text-[#96A1AA] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#96A1AA] transition-colors hover:bg-[#1B242E] hover:text-[#F1E9D8]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <SegmentedControl
            label="Filter by difficulty level"
            value={selectedDifficulty}
            onValueChange={(next) => setSelectedDifficulty(next)}
            options={DIFFICULTY_OPTIONS.map((level) => ({
              value: level,
              label: level,
            }))}
            className="w-full justify-between sm:w-auto sm:justify-start"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by topic category"
          className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#F1E9D8]/10 pt-4"
        >
          <span className="atlas-kicker mr-1">Topics</span>
          {(['All', ...LESSON_TOPIC_CATEGORIES] as const).map((category) => {
            const isAll = category === 'All';
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className="atlas-chip"
              >
                {isAll ? 'All Topics' : category}
              </button>
            );
          })}
        </div>
      </section>

      {isFiltering ? (
        renderLibrary()
      ) : (
        <>
          {/* Recently Viewed Lessons */}
          {recentlyViewedLessons.length > 0 && (
            <section
              data-testid="recently-viewed-lessons"
              aria-labelledby="recent-lessons-heading"
              className="space-y-4"
            >
              <div className="flex items-end justify-between gap-4 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Return to Reading
                  </p>
                  <h2
                    id="recent-lessons-heading"
                    className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Recently Viewed Lessons
                  </h2>
                </div>
              </div>

              <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyViewedLessons.slice(0, 4).map((lesson) => {
                  const completed = completedLessonSet.has(lesson.id);
                  const quizRec = progress.quizRecords[lesson.id];
                  return (
                    <StaggerItem key={lesson.id} className="h-full">
                      <Link
                        href={`/learning/${lesson.id}`}
                        className="atlas-panel-soft group flex h-full flex-col justify-between p-4 transition-colors hover:border-[#E3A64B]/45"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#96A1AA]">
                            <span className="truncate">{lesson.category}</span>
                            {completed && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-[#7FC8A4]"
                                aria-label="Completed"
                              />
                            )}
                          </div>
                          <h3 className="mt-2 font-display text-base leading-snug font-normal text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                            {lesson.title}
                          </h3>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#F1E9D8]/10 pt-3 text-xs text-[#96A1AA]">
                          <DifficultyMeter difficulty={lesson.difficulty} />
                          <span className="font-mono text-[11px] tabular-nums">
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

          {/* Featured Educational Topics */}
          {numberedFeatured.length > 0 && (
            <section aria-labelledby="featured-lessons-heading" className="space-y-5">
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F1E9D8]/12 pb-4">
                  <div>
                    <p className="atlas-kicker flex items-center gap-2 text-[#E8BE7E]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Editor&apos;s Picks
                    </p>
                    <h2
                      id="featured-lessons-heading"
                      className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
                    >
                      Featured Educational Topics
                    </h2>
                    <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                      Foundational topics selected for their clarity, visual explanations,
                      and direct links to the Physics Lab.
                    </p>
                  </div>
                </div>
              </Reveal>

              <Stagger className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {numberedFeatured.map((lesson, index) => {
                  const completed = completedLessonSet.has(lesson.id);
                  const quizRec = progress.quizRecords[lesson.id];
                  const cover = LESSON_CATEGORY_IMAGES[lesson.category];
                  return (
                    <StaggerItem key={lesson.id} className="h-full">
                      <article
                        data-testid={`featured-lesson-${lesson.id}`}
                        className="atlas-panel group relative flex h-full flex-col overflow-hidden transition-colors hover:border-[#E3A64B]/45"
                      >
                        <div className="atlas-figure relative h-48 border-b border-[#F1E9D8]/10">
                          <Image
                            src={cover}
                            alt=""
                            fill
                            sizes="(max-width: 1024px) 100vw, 33vw"
                            referrerPolicy="no-referrer"
                            className="object-cover opacity-70"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#070B0F] via-[#070B0F]/30 to-transparent" />
                          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center border border-[#F1E9D8]/16 bg-[#05080B]/85 px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-[#C9C6B8] uppercase">
                              Topic {String(index + 1).padStart(2, '0')}
                            </span>
                            {completed ? (
                              <span className="inline-flex items-center gap-1 border border-[#7FC8A4]/40 bg-[#05080B]/85 px-2 py-1 font-mono text-[11px] text-[#7FC8A4]">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                Completed
                              </span>
                            ) : (
                              <span className="border border-[#E3A64B]/35 bg-[#05080B]/85 px-2 py-1 font-mono text-[11px] text-[#E8BE7E]">
                                Featured
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="relative flex flex-1 flex-col p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] tracking-[0.08em] text-[#E8BE7E] uppercase">
                              {lesson.category}
                            </span>
                            <DifficultyMeter difficulty={lesson.difficulty} />
                          </div>

                          <h3 className="mt-2.5 font-display text-[1.25rem] leading-[1.25] font-normal tracking-[-0.01em] text-[#F1E9D8]">
                            {lesson.title}
                          </h3>
                          <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                            {lesson.summary}
                          </p>

                          {lesson.learningObjectives[0] && (
                            <p className="mt-4 flex items-start gap-2 border-l-2 border-[#62C7D6]/50 bg-[#070B0F] px-3.5 py-3 text-[0.8125rem] leading-relaxed text-[#C9C6B8]">
                              <Target
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#62C7D6]"
                                aria-hidden="true"
                              />
                              <span>{lesson.learningObjectives[0]}</span>
                            </p>
                          )}

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E9D8]/10 pt-4">
                            <div className="flex items-center gap-2 font-mono text-[11px] text-[#96A1AA] tabular-nums">
                              <span>{lesson.readMinutes} min</span>
                              <span aria-hidden="true">·</span>
                              <span>{lesson.quiz.length} questions</span>
                              {quizRec && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#8AD6E2]">
                                    {quizRec.bestScore}/{quizRec.totalQuestions}
                                  </span>
                                </>
                              )}
                            </div>

                            <Link
                              href={`/learning/${lesson.id}`}
                              className="atlas-cta atlas-cta-outline group/btn !min-h-10 !px-4 !text-sm"
                            >
                              <span>{completed ? 'Review Lesson' : 'Start Lesson'}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 text-[#E3A64B] transition-transform duration-200 group-hover/btn:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            </section>
          )}

          {/* Learning Paths */}
          <section aria-labelledby="learning-paths-heading" className="space-y-5">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Guided Sequences
                  </p>
                  <h2
                    id="learning-paths-heading"
                    className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Learning Paths
                  </h2>
                  <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                    Ordered lesson sequences that build from one concept to the next.
                  </p>
                </div>
              </div>
            </Reveal>

            <Stagger className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {LESSON_PATHS.map((path, pathIndex) => {
                const pathLessons = path.lessonIds
                  .map((id) => lessons.find((l) => l.id === id))
                  .filter((l): l is AstronomyLesson => Boolean(l));
                if (pathLessons.length === 0) return null;

                const done = pathLessons.filter((l) =>
                  completedLessonSet.has(l.id)
                ).length;
                const pct = Math.round((done / pathLessons.length) * 100);
                const nextLesson =
                  pathLessons.find((l) => !completedLessonSet.has(l.id)) ??
                  pathLessons[0];
                const minutes = pathLessons.reduce((sum, l) => sum + l.readMinutes, 0);
                const cover = LESSON_CATEGORY_IMAGES[pathLessons[0].category];

                return (
                  <StaggerItem key={path.id} className="h-full">
                    <article
                      data-testid={`learning-path-${path.id}`}
                      className="atlas-panel group relative flex h-full flex-col overflow-hidden transition-colors hover:border-[#E3A64B]/45"
                    >
                      <div className="atlas-figure relative h-24 border-b border-[#F1E9D8]/10">
                        <Image
                          src={cover}
                          alt=""
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          referrerPolicy="no-referrer"
                          className="object-cover opacity-45"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#070B0F] via-[#070B0F]/60 to-transparent" />
                        <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[11px] tracking-[0.12em] uppercase"
                            style={{
                              borderColor: `${path.accent}66`,
                              color: path.accent,
                            }}
                          >
                            <Layers className="h-3 w-3" aria-hidden="true" />
                            Path {String(pathIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="font-mono text-[11px] text-[#C9C6B8] tabular-nums">
                            {done}/{pathLessons.length} complete
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-[1.25rem] leading-[1.25] font-normal tracking-[-0.01em] text-[#F1E9D8]">
                          {path.title}
                        </h3>
                        <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                          {path.description}
                        </p>

                        <ol className="mt-4 space-y-2 border-t border-[#F1E9D8]/10 pt-4">
                          {pathLessons.map((lesson, stepIndex) => {
                            const stepDone = completedLessonSet.has(lesson.id);
                            return (
                              <li key={lesson.id} className="flex items-start gap-2.5">
                                <span
                                  className={cn(
                                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-[11px]',
                                    stepDone
                                      ? 'border-[#7FC8A4]/40 bg-[#7FC8A4]/10 text-[#7FC8A4]'
                                      : 'border-[#F1E9D8]/12 text-[#96A1AA]'
                                  )}
                                >
                                  {stepDone ? (
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  ) : (
                                    stepIndex + 1
                                  )}
                                </span>
                                <Link
                                  href={`/learning/${lesson.id}`}
                                  className="text-[0.8125rem] leading-snug text-[#C9C6B8] transition-colors hover:text-[#E8BE7E]"
                                >
                                  {lesson.title}
                                </Link>
                              </li>
                            );
                          })}
                        </ol>

                        <div className="mt-auto space-y-3 border-t border-[#F1E9D8]/10 pt-4">
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#96A1AA] tabular-nums">
                            <span>
                              {pathLessons.length} lessons · {minutes} min
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div
                            role="progressbar"
                            aria-label={`${path.title} completion`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={pct}
                            className="atlas-progress"
                          >
                            <span style={{ width: `${pct}%` }} />
                          </div>
                          <Link
                            href={`/learning/${nextLesson.id}`}
                            className="atlas-cta atlas-cta-outline group/btn w-full !min-h-10 !px-4 !text-sm"
                          >
                            <span>
                              {done === pathLessons.length
                                ? 'Review Path'
                                : done > 0
                                  ? 'Continue Path'
                                  : 'Start Path'}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#E3A64B] transition-transform duration-200 group-hover/btn:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </section>

          {/* Lesson Collections */}
          <section aria-labelledby="lesson-collections-heading" className="space-y-5">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F1E9D8]/12 pb-4">
                <div>
                  <p className="atlas-kicker flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Curated Shelves
                  </p>
                  <h2
                    id="lesson-collections-heading"
                    className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Lesson Collections
                  </h2>
                </div>
              </div>
            </Reveal>

            <Stagger className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {LESSON_COLLECTIONS.map((collection) => {
                const collectionLessons = lessons.filter((lesson) =>
                  collection.categories.includes(lesson.category)
                );
                if (collectionLessons.length === 0) return null;
                const done = collectionLessons.filter((l) =>
                  completedLessonSet.has(l.id)
                ).length;
                const pct = Math.round((done / collectionLessons.length) * 100);
                const minutes = collectionLessons.reduce(
                  (sum, l) => sum + l.readMinutes,
                  0
                );
                const cover = LESSON_CATEGORY_IMAGES[collection.imageCategory];

                return (
                  <StaggerItem key={collection.id} className="h-full">
                    <article
                      data-testid={`lesson-collection-${collection.id}`}
                      className="atlas-panel group flex h-full flex-col overflow-hidden transition-colors hover:border-[#E3A64B]/45"
                    >
                      <div className="atlas-figure relative h-32 border-b border-[#F1E9D8]/10">
                        <Image
                          src={cover}
                          alt=""
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          referrerPolicy="no-referrer"
                          className="object-cover opacity-55"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#070B0F] via-[#070B0F]/25 to-transparent" />
                        <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] tracking-[0.12em] text-[#C9C6B8] uppercase">
                            Collection
                          </span>
                          <span className="border border-[#F1E9D8]/14 bg-[#05080B]/85 px-2 py-0.5 font-mono text-[11px] text-[#8AD6E2] tabular-nums">
                            {collectionLessons.length} lessons · {minutes} min
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-[1.25rem] leading-[1.25] font-normal tracking-[-0.01em] text-[#F1E9D8]">
                          {collection.title}
                        </h3>
                        <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                          {collection.description}
                        </p>

                        <ul className="mt-4 divide-y divide-[#F1E9D8]/8 border-t border-[#F1E9D8]/10">
                          {collectionLessons.map((lesson) => {
                            const isDone = completedLessonSet.has(lesson.id);
                            return (
                              <li key={lesson.id}>
                                <Link
                                  href={`/learning/${lesson.id}`}
                                  className="group/item flex items-center justify-between gap-3 py-2.5 text-[0.8125rem] text-[#C9C6B8] transition-colors hover:text-[#E8BE7E]"
                                >
                                  <span className="flex min-w-0 items-center gap-2.5">
                                    {isDone ? (
                                      <CheckCircle2
                                        className="h-3.5 w-3.5 shrink-0 text-[#7FC8A4]"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <BookOpen
                                        className="h-3.5 w-3.5 shrink-0 text-[#96A1AA]"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="leading-snug">{lesson.title}</span>
                                  </span>
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0 text-[#E3A64B] transition-transform duration-200 group-hover/item:translate-x-0.5"
                                    aria-hidden="true"
                                  />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="mt-auto space-y-2 border-t border-[#F1E9D8]/10 pt-4">
                          <div className="flex items-center justify-between font-mono text-[11px] text-[#96A1AA] tabular-nums">
                            <span>
                              {done} of {collectionLessons.length} completed
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="atlas-progress">
                            <span style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </section>

          {/* Recommended Learning Content */}
          {recommendedLessons.length > 0 && (
            <section
              aria-labelledby="recommended-lessons-heading"
              className="atlas-panel space-y-5 p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#F1E9D8]/10 pb-4">
                <div>
                  <p className="atlas-kicker flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Personalized Path
                  </p>
                  <h2
                    id="recommended-lessons-heading"
                    className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Recommended Next for You
                  </h2>
                  <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                    Tailored to your explored celestial objects and curriculum progression.
                  </p>
                </div>
                <Link
                  href="/progress"
                  className="atlas-link whitespace-nowrap !text-[#E8BE7E]"
                >
                  <span>View full progress</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {recommendedLessons.map((lesson) => (
                  <StaggerItem key={lesson.id} className="h-full">
                    <Link
                      href={`/learning/${lesson.id}`}
                      className="atlas-panel-soft group flex h-full flex-col justify-between p-5 transition-colors hover:border-[#E3A64B]/45"
                    >
                      <div>
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#96A1AA]">
                          <span className={DIFFICULTY_META[lesson.difficulty].text}>
                            {lesson.difficulty}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{lesson.category}</span>
                        </div>
                        <h3 className="mt-2 font-display text-[1.25rem] leading-[1.25] font-normal text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                          {lesson.title}
                        </h3>
                        <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                          {lesson.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#F1E9D8]/10 pt-3 text-xs font-medium text-[#F1E9D8]">
                        <span className="font-mono text-[11px] text-[#96A1AA]">
                          {lesson.readMinutes} min · {lesson.quiz.length} quiz questions
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center border border-[#F1E9D8]/14 transition-colors group-hover:border-[#E3A64B]/45">
                          <ArrowRight
                            className="h-3.5 w-3.5 text-[#8AD6E2] transition-transform group-hover:translate-x-0.5"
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

          {renderLibrary()}
        </>
      )}

      {/* NASA Daily Astronomy Picture of the Day & Reference Briefing */}
      <section
        aria-labelledby="learning-nasa-apod-heading"
        className="atlas-panel space-y-5 p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#F1E9D8]/10 pb-4">
          <div>
            <p className="atlas-kicker">
              Real Astronomy Imagery &amp; Daily Observation
            </p>
            <h2
              id="learning-nasa-apod-heading"
              className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#F1E9D8]"
            >
              NASA Observatory Highlight
            </h2>
          </div>
          <Link
            href="/learning/exoplanet-detection"
            className="atlas-link group"
          >
            <span>Explore Live Exoplanet Data in Curriculum</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div>
          <NasaApodCard compact />
        </div>
      </section>
    </div>
  );
}
