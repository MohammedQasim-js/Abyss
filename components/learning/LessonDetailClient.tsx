'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  MessageSquare,
  Sparkles,
  Target,
} from 'lucide-react';
import LessonIllustration from '@/components/learning/LessonIllustration';
import QuizWidget from '@/components/learning/QuizWidget';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import NasaMediaGallerySection from '@/components/nasa/NasaMediaGallerySection';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import { LESSON_CATEGORY_IMAGES } from '@/lib/data/media-assets';
import { getExplorerObjectBySlug } from '@/lib/data/explorer-objects';
import type { AstronomyLesson, LearningDifficulty } from '@/lib/types';
import { cn } from '@/lib/utils';

interface LessonDetailClientProps {
  lesson: AstronomyLesson;
  lessons?: readonly AstronomyLesson[];
}

const DIFFICULTY_TEXT: Record<LearningDifficulty, string> = {
  Beginner: 'text-[#50C6E8]',
  Intermediate: 'text-[#A78BFA]',
  Advanced: 'text-[#E5A952]',
};

export default function LessonDetailClient({
  lesson,
  lessons = ASTRONOMY_LESSONS,
}: LessonDetailClientProps) {
  const {
    progress,
    markLessonViewed,
    completeLesson,
    recordQuiz,
    openCompanion,
    setPageContext,
  } = useAbyss();

  // Record this lesson in Recently Viewed Lessons on mount
  React.useEffect(() => {
    markLessonViewed(lesson.id);
  }, [lesson.id, markLessonViewed]);

  const isCompleted = progress.completedLessonIds.includes(lesson.id);
  const existingQuiz = progress.quizRecords[lesson.id];

  const nextLesson = React.useMemo(() => {
    const idx = lessons.findIndex((l) => l.id === lesson.id);
    if (idx === -1) return lessons[0];
    return lessons[(idx + 1) % lessons.length];
  }, [lesson.id, lessons]);

  const nextLessonCover = nextLesson
    ? LESSON_CATEGORY_IMAGES[nextLesson.category]
    : undefined;

  const relatedObjects = React.useMemo(
    () =>
      (lesson.relatedExplorerSlugs ?? [])
        .map((slug) => getExplorerObjectBySlug(slug))
        .filter((obj): obj is NonNullable<typeof obj> => Boolean(obj)),
    [lesson.relatedExplorerSlugs]
  );

  const lessonCompanionContext = React.useMemo(
    () => ({
      sourceModule: 'hub' as const,
      currentPage: `/learning/${lesson.id}`,
      title: `Lesson: ${lesson.title}`,
      summary: `${lesson.summary} ${lesson.introExplanation}`,
      currentLesson: {
        id: lesson.id,
        title: lesson.title,
        category: lesson.category,
        difficulty: lesson.difficulty,
      },
      scientificFacts: [
        ...lesson.learningObjectives,
        ...lesson.sections
          .filter((s) => s.formula)
          .map((s) => `${s.formulaLabel ?? s.heading}: ${s.formula}`),
      ],
      suggestedPrompts: [
        `Can you break down the intuition behind "${lesson.title}"?`,
        'Give me an everyday analogy for the core formula in this lesson.',
      ],
    }),
    [lesson]
  );

  React.useEffect(() => {
    setPageContext(lessonCompanionContext);
    return () => setPageContext(null);
  }, [lessonCompanionContext, setPageContext]);

  const handleAskCompanion = () => {
    openCompanion(lessonCompanionContext);
  };

  const cover = LESSON_CATEGORY_IMAGES[lesson.category];
  const totalMinutes = lesson.readMinutes;

  return (
    <article
      data-testid={`lesson-detail-${lesson.id}`}
      className="mx-auto max-w-[1240px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/learning"
          className="group abyss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-[#A5A7C4] transition-colors hover:border-[#A78BFA]/40 hover:text-[#F5F4FF]"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to Learning Hub</span>
        </Link>
        <span className="font-mono text-[11px] tracking-[0.14em] text-[#A5A7C4] uppercase">
          {lesson.category} · Lesson Dossier
        </span>
      </div>

      {/* Editorial Lesson Hero */}
      <Reveal>
        <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] px-6 py-9 shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)] sm:px-10 sm:py-12">
          <Image
            src={cover}
            alt=""
            fill
            priority
            sizes="(max-width: 1240px) 100vw, 1240px"
            referrerPolicy="no-referrer"
            className="-z-20 object-cover opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(105deg,#070A1A_20%,rgba(7,10,26,0.9)_50%,rgba(7,10,26,0.5)_100%)]"
          />
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-28 -left-16 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/30 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
          />

          <div aria-hidden="true" className="pointer-events-none absolute top-5 left-5 h-6 w-6 border-t border-l border-[#7FD8F0]/40" />
          <div aria-hidden="true" className="pointer-events-none absolute top-5 right-5 h-6 w-6 border-t border-r border-[#A78BFA]/40" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 h-6 w-6 border-b border-l border-[#A78BFA]/40" />
          <div aria-hidden="true" className="pointer-events-none absolute right-5 bottom-5 h-6 w-6 border-r border-b border-[#7FD8F0]/40" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <p className="abyss-eyebrow">{lesson.category}</p>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#C9CBE0]">
                <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      lesson.difficulty === 'Beginner'
                        ? 'bg-[#50C6E8]'
                        : lesson.difficulty === 'Intermediate'
                          ? 'bg-[#A78BFA]'
                          : 'bg-[#E5A952]'
                    )}
                  />
                  <span className={DIFFICULTY_TEXT[lesson.difficulty]}>
                    {lesson.difficulty}
                  </span>
                </span>
                <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                  <Clock className="h-3 w-3 text-[#7FD8F0]" aria-hidden="true" />
                  {totalMinutes} min read
                </span>
                <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                  <Target className="h-3 w-3 text-[#A78BFA]" aria-hidden="true" />
                  {lesson.quiz.length} knowledge checks
                </span>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-emerald-200">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Completed
                  </span>
                )}
              </div>

              <h1 className="abyss-hero-title text-[clamp(2rem,4.6vw,3.4rem)] text-[#F5F4FF]">
                {lesson.title}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-[#C5C7DF] sm:text-base">
                {lesson.summary}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleAskCompanion}
                className="abyss-neumo abyss-neumo-hover inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium whitespace-nowrap text-[#F5F4FF] transition-colors hover:text-white"
              >
                <MessageSquare className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                <span>Ask Abyss AI</span>
              </button>

              <button
                type="button"
                onClick={() => completeLesson(lesson.id)}
                data-testid="mark-lesson-complete-btn"
                className={cn(
                  'inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-200 whitespace-nowrap',
                  isCompleted
                    ? 'border border-emerald-400/45 bg-emerald-500/12 text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                    : 'abyss-liquid text-white hover:-translate-y-0.5'
                )}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
              </button>
            </div>
          </div>
        </header>
      </Reveal>

      {/* Main Content Split: Core Lesson Prose + Related Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-8 lg:col-span-8">
          {/* Learning Objectives */}
          <Reveal>
            <section
              aria-labelledby="objectives-heading"
              className="abyss-glass abyss-border-glow relative overflow-hidden rounded-[26px] p-5 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-[#50C6E8]/10 blur-[70px]"
              />
              <div className="relative flex items-center gap-3">
                <span className="abyss-liquid flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="abyss-eyebrow">What You Will Learn</p>
                  <h2
                    id="objectives-heading"
                    className="mt-1 font-display text-xl font-semibold tracking-tight text-[#F5F4FF]"
                  >
                    Learning Objectives
                  </h2>
                </div>
              </div>
              <ul className="relative mt-5 grid grid-cols-1 gap-3">
                {lesson.learningObjectives.map((objective, index) => (
                  <li
                    key={objective}
                    className="flex items-start gap-3 rounded-2xl border border-[#A5A7C4]/10 bg-[#090B1B]/40 px-4 py-3"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#50C6E8]/10 font-mono text-[11px] font-semibold text-[#7FD8F0]"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm leading-relaxed text-[#E9E7FA] sm:text-[15px]">
                      {objective}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>

          {/* Introductory Explanation */}
          <Reveal>
            <section
              aria-labelledby="intro-heading"
              className="abyss-card relative overflow-hidden rounded-[26px] p-5 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 h-44 w-44 rounded-full bg-[#6D4AFF]/12 blur-[80px]"
              />
              <p id="intro-heading" className="abyss-eyebrow">
                Introduction
              </p>
              <p className="relative mt-3 text-base leading-[1.8] text-[#F5F4FF]/92">
                {lesson.introExplanation}
              </p>
            </section>
          </Reveal>

          {/* Scientific Illustration */}
          <Reveal>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="abyss-neumo flex h-8 w-8 items-center justify-center rounded-xl">
                  <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
                </span>
                <h2 className="font-display text-xl font-semibold tracking-tight text-[#F5F4FF]">
                  Visual Explanation
                </h2>
              </div>
              <LessonIllustration
                illustrationKey={lesson.illustrationKey}
                caption={lesson.illustrationCaption}
                basis={lesson.illustrationBasis}
              />
            </div>
          </Reveal>

          {/* Main Lesson Sections */}
          <section aria-label="Main lesson content" className="space-y-5">
            <Stagger className="space-y-5">
              {lesson.sections.map((section, index) => (
                <StaggerItem key={section.heading}>
                  <div className="abyss-card relative space-y-4 overflow-hidden rounded-[26px] p-5 sm:p-7">
                    <div className="flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#7FD8F0]"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="font-display text-xl leading-snug font-semibold tracking-tight text-[#F5F4FF] sm:text-[22px]">
                        {section.heading}
                      </h2>
                    </div>
                    <p className="text-base leading-[1.8] text-[#F5F4FF]/88">
                      {section.body}
                    </p>

                    {section.formula && (
                      <div className="abyss-neumo-inset rounded-2xl px-4 py-4 sm:px-5">
                        <p className="font-mono text-sm font-semibold tracking-wide text-[#7FD8F0] sm:text-[15px]">
                          {section.formula}
                        </p>
                        {section.formulaLabel && (
                          <p className="mt-1.5 text-sm leading-relaxed text-[#A5A7C4]">
                            {section.formulaLabel}
                          </p>
                        )}
                      </div>
                    )}

                    {section.keyPoint && (
                      <p className="rounded-2xl border border-[#E5A952]/25 bg-[#E5A952]/8 px-4 py-3.5 text-sm leading-relaxed font-medium text-[#F0C377]">
                        Key takeaway: {section.keyPoint}
                      </p>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <p className="font-mono text-xs leading-relaxed text-[#A5A7C4]">
              Scientific Reference: {lesson.sourceCitation}
            </p>
          </section>

          <NasaMediaGallerySection
            targetType="lesson"
            targetKey={lesson.id}
            limit={2}
          />

          {lesson.id === 'exoplanet-detection' && <NasaExoplanetPanel compact />}

          {/* Knowledge-Check Quiz */}
          <QuizWidget
            quizId={lesson.id}
            title="Knowledge Check"
            subtitle="Test your understanding immediately—each option explains why it is right or why it is incorrect."
            questions={lesson.quiz}
            existingRecord={existingQuiz}
            onComplete={(score, total) =>
              recordQuiz(lesson.id, score, total, {
                kind: 'lesson',
                title: lesson.title,
              })
            }
          />

          {/* Completion & Next Lesson Footer */}
          {nextLesson && (
            <div className="abyss-border-glow relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#1D2038]/90 via-[#17182B]/85 to-[#101329]/90 p-5 shadow-[0_28px_64px_-32px_rgba(2,4,14,0.95)] sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-12 h-48 w-48 rounded-full bg-[#6D4AFF]/20 blur-[80px]"
              />
              <div className="relative flex min-w-0 items-center gap-4">
                {nextLessonCover && (
                  <div className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#090B1B] sm:block">
                    <Image
                      src={nextLessonCover}
                      alt=""
                      fill
                      sizes="96px"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-75"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="abyss-eyebrow">Up Next in Learning Hub</p>
                  <p className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                    {nextLesson.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    {nextLesson.category} · {nextLesson.readMinutes} min read
                  </p>
                </div>
              </div>

              <div className="relative flex flex-wrap items-center gap-2.5">
                {!isCompleted && (
                  <button
                    type="button"
                    onClick={() => completeLesson(lesson.id)}
                    className="abyss-neumo abyss-neumo-hover inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium whitespace-nowrap text-[#F5F4FF] transition-colors hover:text-white"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#7FD8F0]" aria-hidden="true" />
                    <span>Mark Complete</span>
                  </button>
                )}
                <Link
                  href={`/learning/${nextLesson.id}`}
                  className="abyss-liquid group inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span>Next Lesson</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Related Physics Simulations & Celestial Targets */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <div className="abyss-card abyss-border-glow relative overflow-hidden rounded-[26px] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full bg-[#6D4AFF]/12 blur-[70px]"
            />
            <div className="relative flex items-center gap-2.5">
              <span className="abyss-neumo flex h-9 w-9 items-center justify-center rounded-xl">
                <FlaskConical className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                Related Simulations
              </h2>
            </div>
            <p className="relative mt-2 text-sm leading-relaxed text-[#A5A7C4]">
              Experiment with the deterministic equations from this lesson live in the
              Physics Lab.
            </p>

            <div className="relative mt-4 space-y-3">
              {lesson.relatedSimulations.map((sim) => (
                <Link
                  key={`${sim.labId}-${sim.title}`}
                  href={`/physics-lab?lab=${sim.labId}${
                    sim.presetId ? `&preset=${sim.presetId}` : ''
                  }`}
                  className="abyss-neumo abyss-neumo-hover group block rounded-2xl p-4"
                >
                  <p className="text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                    {sim.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A5A7C4]">
                    {sim.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7FD8F0]">
                    Launch Simulation
                    <ArrowRight
                      className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {relatedObjects.length > 0 && (
            <div className="abyss-card relative overflow-hidden rounded-[26px] p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="abyss-neumo flex h-9 w-9 items-center justify-center rounded-xl">
                  <Compass className="h-4 w-4 text-[#7FD8F0]" aria-hidden="true" />
                </span>
                <h2 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Related Celestial Objects
                </h2>
              </div>
              <ul className="mt-4 space-y-2">
                {relatedObjects.map((obj) => (
                  <li key={obj.slug}>
                    <Link
                      href={`/explorer/${obj.slug}`}
                      className="group abyss-neumo abyss-neumo-hover flex items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                          {obj.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#A5A7C4]">
                          {obj.classification}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#7FD8F0] transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Featured Journey Cross-Link */}
          <div className="abyss-border-glow relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#1D2038]/85 via-[#17182B]/85 to-[#101329]/90 p-5 shadow-[0_24px_54px_-30px_rgba(2,4,14,0.95)] sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-16 h-44 w-44 rounded-full bg-[#E5A952]/10 blur-[80px]"
            />
            <p className="abyss-eyebrow relative !text-[#E5A952]">Guided Expedition</p>
            <h2 className="relative mt-2 font-display text-lg leading-snug font-semibold tracking-tight text-[#F5F4FF]">
              Into the Abyss: A Journey Around a Black Hole
            </h2>
            <p className="relative mt-2 text-sm leading-relaxed text-[#A5A7C4]">
              Experience relativistic light bending, time dilation, and the event horizon
              across 5 interactive stages.
            </p>
            <Link
              href="/journeys/into-the-abyss"
              className="abyss-liquid group relative mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>Open Journey</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
