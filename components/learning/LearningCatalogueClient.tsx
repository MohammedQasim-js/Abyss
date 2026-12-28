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
  { level: number; text: string; dot: string; border: string; chip: string }
> = {
  Beginner: {
    level: 1,
    text: 'text-[#50C6E8]',
    dot: 'bg-[#50C6E8]',
    border: 'border-[#50C6E8]/35',
    chip: 'bg-[#50C6E8]/10',
  },
  Intermediate: {
    level: 2,
    text: 'text-[#A78BFA]',
    dot: 'bg-[#A78BFA]',
    border: 'border-[#A78BFA]/35',
    chip: 'bg-[#A78BFA]/10',
  },
  Advanced: {
    level: 3,
    text: 'text-[#E5A952]',
    dot: 'bg-[#E5A952]',
    border: 'border-[#E5A952]/35',
    chip: 'bg-[#E5A952]/10',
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
              'w-1 rounded-full',
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3',
              step <= meta.level ? meta.dot : 'bg-[#A5A7C4]/20'
            )}
          />
        ))}
      </span>
      <span className={cn('font-mono text-[11px] font-medium tracking-[0.06em]', meta.text)}>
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
    accent: '#50C6E8',
  },
  {
    id: 'stars-and-worlds',
    title: 'Stars, Galaxies & Worlds',
    description:
      'Trace matter from stellar lifecycles to galactic structure and the detection of distant exoplanets.',
    lessonIds: ['stellar-evolution', 'galaxies-cosmic-web', 'exoplanet-detection'],
    accent: '#E5A952',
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
    accent: '#A78BFA',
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
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#A5A7C4]/12 pb-4">
        <div>
          <p className="abyss-eyebrow flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Lesson Library
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <h2
              id="all-lessons-heading"
              className="font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-[28px]"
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
            className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-medium text-[#C4B5FD] transition-colors hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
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
          <p className="relative mt-2 text-sm leading-relaxed text-[#A5A7C4]">
            Try searching for a broader astronomy topic or reset your active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="abyss-liquid relative mt-5 inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
          >
            Show All {lessons.length} Lessons
          </button>
        </div>
      ) : (
        <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredLessons.map((lesson) => {
            const completed = completedLessonSet.has(lesson.id);
            const quizRec = progress.quizRecords[lesson.id];
            const cover = LESSON_CATEGORY_IMAGES[lesson.category];
            return (
              <StaggerItem key={lesson.id} className="h-full">
                <article
                  data-testid={`lesson-card-${lesson.id}`}
                  className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[24px]"
                >
                  <div className="relative h-36 overflow-hidden bg-[#090B1B]">
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-70 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E22] via-[#0B0E22]/45 to-transparent" />
                    <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#070A1A]/70 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#C9CBE0] uppercase backdrop-blur-md">
                        {lesson.category}
                      </span>
                      {completed && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#50C6E8]/35 bg-[#50C6E8]/15 px-2.5 py-1 font-mono text-[10px] text-[#A7E9FA] backdrop-blur-md">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <DifficultyMeter difficulty={lesson.difficulty} />
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {lesson.readMinutes} min read
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-[#F5F4FF] sm:text-xl">
                      {lesson.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                      {lesson.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-[#A5A7C4]/10 pt-4 text-sm text-[#A5A7C4]">
                      {lesson.learningObjectives.slice(0, 2).map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8] shadow-[0_0_8px_rgba(80,198,232,0.8)]"
                          />
                          <span className="leading-relaxed">{obj}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4">
                      <span className="font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                        {lesson.quiz.length} quiz questions
                        {quizRec
                          ? ` · Best ${quizRec.bestScore}/${quizRec.totalQuestions}`
                          : ''}
                      </span>
                      <Link
                        href={`/learning/${lesson.id}`}
                        className="abyss-neumo abyss-neumo-hover inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-medium whitespace-nowrap text-[#F5F4FF] transition-colors hover:text-white"
                      >
                        <span>{completed ? 'Review Lesson' : 'Open Lesson'}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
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
        <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] px-6 py-10 shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)] sm:px-10 sm:py-12 lg:px-12">
          {featuredTopic && (
            <Image
              src={LESSON_CATEGORY_IMAGES[featuredTopic.category]}
              alt=""
              fill
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
              referrerPolicy="no-referrer"
              className="-z-20 object-cover opacity-40"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(105deg,#070A1A_18%,rgba(7,10,26,0.9)_44%,rgba(7,10,26,0.55)_74%,rgba(7,10,26,0.35)_100%)]"
          />
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-24 -left-20 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/30 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
          />

          {/* Corner instrument brackets */}
          <div aria-hidden="true" className="pointer-events-none absolute top-5 left-5 h-6 w-6 border-t border-l border-[#7FD8F0]/40" />
          <div aria-hidden="true" className="pointer-events-none absolute top-5 right-5 h-6 w-6 border-t border-r border-[#A78BFA]/40" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 h-6 w-6 border-b border-l border-[#A78BFA]/40" />
          <div aria-hidden="true" className="pointer-events-none absolute right-5 bottom-5 h-6 w-6 border-r border-b border-[#7FD8F0]/40" />

          <div className="relative z-10 grid grid-cols-1 gap-9 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                  </span>
                  Curated Astrophysics Library
                </p>
              </Reveal>

              <Reveal delay={0.08}>
                <h1 className="abyss-hero-title mt-6 text-[clamp(2.6rem,6vw,4.75rem)] text-[#F5F4FF]">
                  Learning
                  <span className="abyss-gradient-text mt-1 block pb-2">Hub.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#C5C7DF] sm:text-base">
                  A curated library of astronomy lessons — from gravity and orbital
                  mechanics to black holes, gravitational lensing, and the geometry of
                  spacetime. Every topic pairs readable scientific prose with diagrams,
                  deterministic simulations, and knowledge checks.
                </p>
              </Reveal>

              <Reveal delay={0.22}>
                <dl className="mt-7 flex flex-wrap gap-x-7 gap-y-3 font-mono text-xs text-[#A5A7C4]">
                  <div className="flex items-baseline gap-2">
                    <dt className="tracking-[0.12em] uppercase">Lessons</dt>
                    <dd className="text-base font-semibold text-[#F5F4FF] tabular-nums">
                      {lessons.length}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="tracking-[0.12em] uppercase">Topics</dt>
                    <dd className="text-base font-semibold text-[#F5F4FF] tabular-nums">
                      {activeTopicCount}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="tracking-[0.12em] uppercase">Reading Time</dt>
                    <dd className="text-base font-semibold text-[#F5F4FF] tabular-nums">
                      {totalReadMinutes} min
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="tracking-[0.12em] uppercase">Knowledge Checks</dt>
                    <dd className="text-base font-semibold text-[#F5F4FF] tabular-nums">
                      {totalQuizQuestions}
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>

            <Reveal delay={0.24} className="min-w-0 lg:col-span-5">
              <div className="overflow-hidden rounded-[26px] border border-white/10 bg-[#080A1B]/82 shadow-[0_30px_80px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl">
                <div className="space-y-3 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] tracking-[0.16em] text-[#A5A7C4] uppercase">
                      Curriculum Progress
                    </p>
                    <span className="font-mono text-sm font-semibold text-[#7FD8F0] tabular-nums">
                      {progressPercent}%
                    </span>
                  </div>
                  <p className="font-mono text-base font-semibold text-[#50C6E8] tabular-nums sm:text-lg">
                    {completedCount} / {lessons.length} lessons completed
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Curriculum completion"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-[#04060F] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_12px_rgba(109,74,255,0.65)] transition-all duration-500"
                      style={{
                        width: `${Math.max(progressPercent > 0 ? 5 : 0, progressPercent)}%`,
                      }}
                    />
                  </div>
                </div>

                {featuredTopic && (
                  <div className="border-t border-white/10 bg-[#0B0E22]/70 p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#E5A952] uppercase">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Featured Topic
                      </p>
                      <DifficultyMeter difficulty={featuredTopic.difficulty} />
                    </div>
                    <h2 className="mt-2.5 font-display text-lg leading-snug font-semibold tracking-tight text-[#F5F4FF]">
                      {featuredTopic.title}
                    </h2>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                        {featuredTopic.category} · {featuredTopic.readMinutes} min
                      </span>
                      <Link
                        href={`/learning/${featuredTopic.id}`}
                        className="abyss-liquid group inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <span>
                          {completedLessonSet.has(featuredTopic.id)
                            ? 'Review Topic'
                            : 'Open Topic'}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </header>
      </Reveal>

      {/* Search & Filter Console */}
      <section
        aria-label="Search and filter lessons"
        className="abyss-card abyss-border-glow relative overflow-hidden rounded-[24px] p-5 sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-48 w-48 rounded-full bg-[#50C6E8]/8 blur-[80px]"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-2xl flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 z-10 h-5 w-5 -translate-y-1/2 text-[#7FD8F0]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons, topics, or equations (e.g. lensing, gravity, orbits)"
              aria-label="Search learning lessons"
              className="abyss-field h-12 w-full rounded-xl pr-11 pl-12 text-sm text-[#F5F4FF] placeholder:text-[#A5A7C4]/60 focus:outline-none sm:text-[15px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#A5A7C4] transition-colors hover:bg-[#17182B]/80 hover:text-[#F5F4FF]"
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
            className="w-full justify-between gap-0.5 p-0.5 [&>button]:px-2 [&>button]:py-1.5 [&>button]:text-[11px] sm:w-auto sm:justify-start sm:gap-1 sm:p-1 sm:[&>button]:px-3.5 sm:[&>button]:py-1.5 sm:[&>button]:text-xs"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by topic category"
          className="relative mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#A5A7C4]/12 pt-4"
        >
          <span className="mr-1 font-mono text-[11px] tracking-[0.14em] text-[#A5A7C4] uppercase">
            Topics
          </span>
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
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="abyss-eyebrow flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Return to Reading
                  </p>
                  <h2
                    id="recent-lessons-heading"
                    className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF]"
                  >
                    Recently Viewed Lessons
                  </h2>
                </div>
              </div>

              <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyViewedLessons.slice(0, 4).map((lesson) => {
                  const completed = completedLessonSet.has(lesson.id);
                  const quizRec = progress.quizRecords[lesson.id];
                  return (
                    <StaggerItem key={lesson.id} className="h-full">
                      <Link
                        href={`/learning/${lesson.id}`}
                        className="abyss-card abyss-card-hover group flex h-full flex-col justify-between rounded-[22px] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#A5A7C4]">
                            <span className="truncate">{lesson.category}</span>
                            {completed && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-[#50C6E8]"
                                aria-label="Completed"
                              />
                            )}
                          </div>
                          <h3 className="mt-2 font-display text-base leading-snug font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                            {lesson.title}
                          </h3>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-3 text-xs text-[#A5A7C4]">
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
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-4">
                  <div>
                    <p className="abyss-eyebrow flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-[#E5A952]" aria-hidden="true" />
                      Editor&apos;s Picks
                    </p>
                    <h2
                      id="featured-lessons-heading"
                      className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-[28px]"
                    >
                      Featured Educational Topics
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
                      Foundational topics selected for their clarity, visual explanations,
                      and direct links to the Physics Lab.
                    </p>
                  </div>
                </div>
              </Reveal>

              <Stagger className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {numberedFeatured.map((lesson, index) => {
                  const completed = completedLessonSet.has(lesson.id);
                  const quizRec = progress.quizRecords[lesson.id];
                  const cover = LESSON_CATEGORY_IMAGES[lesson.category];
                  return (
                    <StaggerItem key={lesson.id} className="h-full">
                      <article
                        data-testid={`featured-lesson-${lesson.id}`}
                        className="abyss-card abyss-card-hover group relative flex h-full flex-col overflow-hidden rounded-[26px]"
                      >
                        <div className="relative h-52 overflow-hidden bg-[#090B1B]">
                          <Image
                            src={cover}
                            alt=""
                            fill
                            sizes="(max-width: 1024px) 100vw, 33vw"
                            referrerPolicy="no-referrer"
                            className="object-cover opacity-80 transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E22] via-[#0B0E22]/35 to-transparent" />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_75%_at_20%_20%,rgba(109,74,255,0.22),transparent_65%)]"
                          />
                          <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#070A1A]/70 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#C9CBE0] uppercase backdrop-blur-md">
                              Topic {String(index + 1).padStart(2, '0')}
                            </span>
                            {completed ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] text-emerald-200 backdrop-blur-md">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                Completed
                              </span>
                            ) : (
                              <span className="rounded-full border border-[#E5A952]/30 bg-[#070A1A]/70 px-2.5 py-1 font-mono text-[10px] text-[#F0C377] backdrop-blur-md">
                                Featured
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="relative flex flex-1 flex-col p-5 sm:p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] tracking-[0.08em] text-[#C4B5FD] uppercase">
                              {lesson.category}
                            </span>
                            <DifficultyMeter difficulty={lesson.difficulty} />
                          </div>

                          <h3 className="mt-2.5 font-display text-xl leading-snug font-semibold tracking-tight text-[#F5F4FF]">
                            {lesson.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                            {lesson.summary}
                          </p>

                          {lesson.learningObjectives[0] && (
                            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-[#A5A7C4]/10 bg-[#090B1B]/45 px-3.5 py-3 text-sm leading-relaxed text-[#D7D9EC]">
                              <Target
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]"
                                aria-hidden="true"
                              />
                              <span>{lesson.learningObjectives[0]}</span>
                            </p>
                          )}

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4">
                            <div className="flex items-center gap-2 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                              <span>{lesson.readMinutes} min</span>
                              <span aria-hidden="true">·</span>
                              <span>{lesson.quiz.length} questions</span>
                              {quizRec && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#7FD8F0]">
                                    {quizRec.bestScore}/{quizRec.totalQuestions}
                                  </span>
                                </>
                              )}
                            </div>

                            <Link
                              href={`/learning/${lesson.id}`}
                              className="abyss-liquid group/btn inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5"
                            >
                              <span>{completed ? 'Review Lesson' : 'Start Lesson'}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5"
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
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Guided Sequences
                  </p>
                  <h2
                    id="learning-paths-heading"
                    className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-[28px]"
                  >
                    Learning Paths
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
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
                      className="abyss-card abyss-card-hover group relative flex h-full flex-col overflow-hidden rounded-[26px]"
                    >
                      <div className="relative h-28 overflow-hidden bg-[#090B1B]">
                        <Image
                          src={cover}
                          alt=""
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          referrerPolicy="no-referrer"
                          className="object-cover opacity-55 transition-transform duration-[900ms] group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0E22] via-[#0B0E22]/65 to-transparent" />
                        <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase backdrop-blur-md"
                            style={{
                              borderColor: `${path.accent}55`,
                              backgroundColor: `${path.accent}1A`,
                              color: path.accent,
                            }}
                          >
                            <Layers className="h-3 w-3" aria-hidden="true" />
                            Path {String(pathIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="font-mono text-[11px] text-[#C9CBE0] tabular-nums">
                            {done}/{pathLessons.length} complete
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <h3 className="font-display text-xl leading-snug font-semibold tracking-tight text-[#F5F4FF]">
                          {path.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                          {path.description}
                        </p>

                        <ol className="mt-4 space-y-2 border-t border-[#A5A7C4]/10 pt-4">
                          {pathLessons.map((lesson, stepIndex) => {
                            const stepDone = completedLessonSet.has(lesson.id);
                            return (
                              <li key={lesson.id} className="flex items-start gap-2.5">
                                <span
                                  className={cn(
                                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold',
                                    stepDone
                                      ? 'bg-[#50C6E8]/15 text-[#7FD8F0]'
                                      : 'bg-[#090B1B] text-[#A5A7C4] shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)]'
                                  )}
                                >
                                  {stepDone ? (
                                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    stepIndex + 1
                                  )}
                                </span>
                                <Link
                                  href={`/learning/${lesson.id}`}
                                  className="text-sm leading-snug text-[#D7D9EC] transition-colors hover:text-[#C4B5FD]"
                                >
                                  {lesson.title}
                                </Link>
                              </li>
                            );
                          })}
                        </ol>

                        <div className="mt-auto space-y-3 border-t border-[#A5A7C4]/12 pt-4">
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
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
                            className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]"
                          >
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_10px_rgba(109,74,255,0.55)] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <Link
                            href={`/learning/${nextLesson.id}`}
                            className="abyss-neumo abyss-neumo-hover group/btn inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-medium text-[#F5F4FF] transition-colors hover:text-white"
                          >
                            <span>
                              {done === pathLessons.length
                                ? 'Review Path'
                                : done > 0
                                  ? 'Continue Path'
                                  : 'Start Path'}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover/btn:translate-x-0.5"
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
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-4">
                <div>
                  <p className="abyss-eyebrow flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Curated Shelves
                  </p>
                  <h2
                    id="lesson-collections-heading"
                    className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-[28px]"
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
                      className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[26px]"
                    >
                      <div className="relative h-36 overflow-hidden bg-[#090B1B]">
                        <Image
                          src={cover}
                          alt=""
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          referrerPolicy="no-referrer"
                          className="object-cover opacity-65 transition-transform duration-[1000ms] group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E22] via-[#0B0E22]/40 to-transparent" />
                        <div className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] tracking-[0.14em] text-[#C9CBE0] uppercase">
                            Collection
                          </span>
                          <span className="rounded-full border border-white/12 bg-[#070A1A]/70 px-2.5 py-1 font-mono text-[10px] text-[#7FD8F0] tabular-nums backdrop-blur-md">
                            {collectionLessons.length} lessons · {minutes} min
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <h3 className="font-display text-xl leading-snug font-semibold tracking-tight text-[#F5F4FF]">
                          {collection.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                          {collection.description}
                        </p>

                        <ul className="mt-4 divide-y divide-[#A5A7C4]/10 border-t border-[#A5A7C4]/10">
                          {collectionLessons.map((lesson) => {
                            const isDone = completedLessonSet.has(lesson.id);
                            return (
                              <li key={lesson.id}>
                                <Link
                                  href={`/learning/${lesson.id}`}
                                  className="group/item flex items-center justify-between gap-3 py-3 text-sm text-[#D7D9EC] transition-colors hover:text-[#C4B5FD]"
                                >
                                  <span className="flex min-w-0 items-center gap-2.5">
                                    {isDone ? (
                                      <CheckCircle2
                                        className="h-4 w-4 shrink-0 text-[#50C6E8]"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <BookOpen
                                        className="h-4 w-4 shrink-0 text-[#A5A7C4]"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="leading-snug">{lesson.title}</span>
                                  </span>
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0 text-[#A78BFA] transition-transform duration-300 group-hover/item:translate-x-0.5"
                                    aria-hidden="true"
                                  />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="mt-auto space-y-2 border-t border-[#A5A7C4]/12 pt-4">
                          <div className="flex items-center justify-between font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                            <span>
                              {done} of {collectionLessons.length} completed
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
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
              className="abyss-border-glow abyss-glass relative space-y-5 overflow-hidden rounded-[28px] p-6 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-20 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -bottom-24 h-56 w-56 rounded-full bg-[#6D4AFF]/16 blur-[90px]"
              />
              <div className="relative flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Personalized Path
                  </p>
                  <h2
                    id="recommended-lessons-heading"
                    className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-[28px]"
                  >
                    Recommended Next for You
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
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
                          <span className={DIFFICULTY_META[lesson.difficulty].text}>
                            {lesson.difficulty}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{lesson.category}</span>
                        </div>
                        <h3 className="mt-2 font-display text-lg leading-snug font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                          {lesson.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                          {lesson.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/10 pt-3 text-xs font-medium text-[#F5F4FF]">
                        <span className="font-mono text-[11px] text-[#A5A7C4]">
                          {lesson.readMinutes} min · {lesson.quiz.length} quiz questions
                        </span>
                        <span className="abyss-neumo flex h-8 w-8 items-center justify-center rounded-lg transition-colors group-hover:border-[#A78BFA]/45">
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

          {renderLibrary()}
        </>
      )}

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
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-[28px]"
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
