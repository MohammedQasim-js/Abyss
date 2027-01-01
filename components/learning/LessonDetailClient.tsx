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
  Beginner: 'text-[#8AD6E2]',
  Intermediate: 'text-[#E8BE7E]',
  Advanced: 'text-[#E8BE7E]',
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E9D8]/10 pb-4">
        <Link href="/learning" className="atlas-link group min-h-10 text-[#C9C6B8]">
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to Learning Hub</span>
        </Link>
        <span className="font-mono text-[11px] tracking-[0.12em] text-[#96A1AA] uppercase">
          {lesson.category} · Lesson Dossier
        </span>
      </div>

      {/* Editorial Lesson Hero */}
      <Reveal>
        <header className="atlas-frame grid grid-cols-1 gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-12 lg:px-12">
          <Image
            src={cover}
            alt=""
            fill
            priority
            sizes="(max-width: 1240px) 100vw, 1240px"
            referrerPolicy="no-referrer"
            className="-z-20 object-cover opacity-25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(100deg,#070B0F_22%,rgba(7,11,15,0.88)_55%,rgba(7,11,15,0.62)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(rgba(241,233,216,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(241,233,216,0.06)_1px,transparent_1px)] [background-size:64px_64px]"
          />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:col-span-7">
            <div>
              <p className="atlas-kicker text-[#E8BE7E]">{lesson.category}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#C9C6B8]">
                <span className="inline-flex items-center gap-1.5 border border-[#F1E9D8]/14 px-2.5 py-1">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-1.5 w-1.5',
                      lesson.difficulty === 'Beginner'
                        ? 'bg-[#62C7D6]'
                        : 'bg-[#E3A64B]'
                    )}
                  />
                  <span className={DIFFICULTY_TEXT[lesson.difficulty]}>
                    {lesson.difficulty}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[#F1E9D8]/14 px-2.5 py-1">
                  <Clock className="h-3 w-3 text-[#8AD6E2]" aria-hidden="true" />
                  {totalMinutes} min read
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[#F1E9D8]/14 px-2.5 py-1">
                  <Target className="h-3 w-3 text-[#E3A64B]" aria-hidden="true" />
                  {lesson.quiz.length} knowledge checks
                </span>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1.5 border border-[#7FC8A4]/40 bg-[#7FC8A4]/10 px-2.5 py-1 text-[#7FC8A4]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Completed
                  </span>
                )}
              </div>

              <h1 className="mt-5 max-w-2xl font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.06] font-normal tracking-[-0.015em] text-[#F1E9D8]">
                {lesson.title}
              </h1>

              <p className="mt-4 max-w-2xl text-[0.9375rem] leading-[1.68] text-[#C9C6B8]">
                {lesson.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleAskCompanion}
                className="atlas-cta atlas-cta-outline !min-h-11 !px-4 !text-sm"
              >
                <MessageSquare
                  className="h-4 w-4 text-[#E3A64B]"
                  aria-hidden="true"
                />
                <span>Ask Abyss AI</span>
              </button>

              <button
                type="button"
                onClick={() => completeLesson(lesson.id)}
                data-testid="mark-lesson-complete-btn"
                aria-pressed={isCompleted}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-[2px] px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                  isCompleted
                    ? 'border border-[#7FC8A4]/45 bg-[#7FC8A4]/10 text-[#7FC8A4]'
                    : 'atlas-cta'
                )}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}
                </span>
              </button>
            </div>
          </div>

          <div className="relative z-10 flex min-w-0 flex-col justify-end lg:col-span-5">
            <div className="atlas-panel bg-[#0D1318]/90 p-3">
              <LessonIllustration
                illustrationKey={lesson.illustrationKey}
                caption={lesson.illustrationCaption}
                basis={lesson.illustrationBasis}
                compact
              />
              <p className="mt-2 border-t border-[#F1E9D8]/10 px-1 pt-2 font-mono text-[11px] leading-relaxed text-[#8AD6E2]">
                {lesson.illustrationBasis}
              </p>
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
              className="atlas-panel p-5 sm:p-7"
            >
              <div className="flex items-center gap-3 border-b border-[#F1E9D8]/10 pb-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#62C7D6]/35 bg-[#62C7D6]/10 text-[#8AD6E2]">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="atlas-kicker">What You Will Learn</p>
                  <h2
                    id="objectives-heading"
                    className="mt-1 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]"
                  >
                    Learning Objectives
                  </h2>
                </div>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-2.5">
                {lesson.learningObjectives.map((objective, index) => (
                  <li
                    key={objective}
                    className="flex items-start gap-3 border border-[#F1E9D8]/8 bg-[#070B0F]/60 px-4 py-3"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[#62C7D6]/30 font-mono text-[11px] text-[#8AD6E2]"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm leading-relaxed text-[#E9E2D3]">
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
              className="border-y border-[#F1E9D8]/12 py-6"
            >
              <p id="intro-heading" className="atlas-kicker">
                Introduction
              </p>
              <p className="mt-3 max-w-[70ch] text-base leading-[1.8] text-[#F1E9D8]/92">
                {lesson.introExplanation}
              </p>
            </section>
          </Reveal>

          {/* Scientific Illustration */}
          <Reveal>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center border border-[#E3A64B]/35 bg-[#E3A64B]/10">
                  <Sparkles className="h-4 w-4 text-[#E3A64B]" aria-hidden="true" />
                </span>
                <div>
                  <p className="atlas-kicker">Diagram</p>
                  <h2 className="mt-0.5 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                    Visual Explanation
                  </h2>
                </div>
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
            <Stagger className="atlas-panel divide-y divide-[#F1E9D8]/10">
              {lesson.sections.map((section, index) => (
                <StaggerItem key={section.heading}>
                  <div className="space-y-4 px-5 py-6 sm:px-7">
                    <div className="flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="mt-1 font-mono text-[11px] tracking-[0.12em] text-[#8AD6E2]"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8] sm:text-[1.375rem]">
                        {section.heading}
                      </h2>
                    </div>
                    <p className="max-w-[70ch] text-base leading-[1.8] text-[#F1E9D8]/88">
                      {section.body}
                    </p>

                    {section.formula && (
                      <div className="atlas-panel-soft px-4 py-4 sm:px-5">
                        <p className="font-mono text-sm font-medium tracking-wide text-[#8AD6E2] sm:text-[15px]">
                          {section.formula}
                        </p>
                        {section.formulaLabel && (
                          <p className="mt-1.5 text-sm leading-relaxed text-[#96A1AA]">
                            {section.formulaLabel}
                          </p>
                        )}
                      </div>
                    )}

                    {section.keyPoint && (
                      <p className="border-l-2 border-[#E3A64B]/70 bg-[#E3A64B]/[0.06] px-4 py-3.5 text-sm leading-relaxed font-medium text-[#E8BE7E]">
                        Key takeaway: {section.keyPoint}
                      </p>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <p className="font-mono text-xs leading-relaxed text-[#96A1AA]">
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
            <div className="atlas-panel flex flex-wrap items-center justify-between gap-5 p-5 sm:p-7">
              <div className="flex min-w-0 items-center gap-4">
                {nextLessonCover && (
                  <div className="relative hidden h-16 w-24 shrink-0 overflow-hidden border border-[#F1E9D8]/12 bg-[#070B0F] sm:block">
                    <Image
                      src={nextLessonCover}
                      alt=""
                      fill
                      sizes="96px"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-65"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="atlas-kicker text-[#E8BE7E]">
                    Up Next in Learning Hub
                  </p>
                  <p className="mt-2 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                    {nextLesson.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#96A1AA] tabular-nums">
                    {nextLesson.category} · {nextLesson.readMinutes} min read
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!isCompleted && (
                  <button
                    type="button"
                    onClick={() => completeLesson(lesson.id)}
                    className="atlas-cta atlas-cta-outline !min-h-11 !px-4 !text-sm"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-[#8AD6E2]"
                      aria-hidden="true"
                    />
                    <span>Mark Complete</span>
                  </button>
                )}
                <Link
                  href={`/learning/${nextLesson.id}`}
                  className="atlas-cta atlas-cta-outline group !min-h-11 !px-5 !text-sm"
                >
                  <span>Next Lesson</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#E3A64B] transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Related Physics Simulations & Celestial Targets */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <div className="atlas-panel p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center border border-[#E3A64B]/35 bg-[#E3A64B]/10">
                <FlaskConical className="h-4 w-4 text-[#E3A64B]" aria-hidden="true" />
              </span>
              <div>
                <p className="atlas-kicker">Physics Lab</p>
                <h2 className="mt-0.5 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                  Related Simulations
                </h2>
              </div>
            </div>
            <p className="mt-3 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
              Experiment with the deterministic equations from this lesson live in the
              Physics Lab.
            </p>

            <div className="mt-4 space-y-2.5 border-t border-[#F1E9D8]/10 pt-4">
              {lesson.relatedSimulations.map((sim) => (
                <Link
                  key={`${sim.labId}-${sim.title}`}
                  href={`/physics-lab?lab=${sim.labId}${
                    sim.presetId ? `&preset=${sim.presetId}` : ''
                  }`}
                  className="group block border border-[#F1E9D8]/10 bg-[#070B0F]/60 p-3.5 transition-colors hover:border-[#E3A64B]/45"
                >
                  <p className="text-sm font-semibold text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                    {sim.title}
                  </p>
                  <p className="mt-1 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
                    {sim.description}
                  </p>
                  <span className="atlas-link mt-2.5">
                    Launch Simulation
                    <ArrowRight
                      className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {relatedObjects.length > 0 && (
            <div className="atlas-panel p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center border border-[#62C7D6]/30 bg-[#62C7D6]/10">
                  <Compass className="h-4 w-4 text-[#8AD6E2]" aria-hidden="true" />
                </span>
                <div>
                  <p className="atlas-kicker">Cosmic Explorer</p>
                  <h2 className="mt-0.5 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                    Related Celestial Objects
                  </h2>
                </div>
              </div>
              <ul className="mt-4 space-y-2 border-t border-[#F1E9D8]/10 pt-4">
                {relatedObjects.map((obj) => (
                  <li key={obj.slug}>
                    <Link
                      href={`/explorer/${obj.slug}`}
                      className="group flex items-center justify-between gap-2 border border-[#F1E9D8]/10 bg-[#070B0F]/60 px-3.5 py-2.5 text-sm transition-colors hover:border-[#62C7D6]/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F1E9D8] transition-colors group-hover:text-[#E8BE7E]">
                          {obj.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#96A1AA]">
                          {obj.classification}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#8AD6E2] transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Featured Journey Cross-Link */}
          <div className="atlas-panel p-5 sm:p-6">
            <p className="atlas-kicker text-[#E8BE7E]">Guided Expedition</p>
            <h2 className="mt-2 font-display text-lg leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
              Into the Abyss: A Journey Around a Black Hole
            </h2>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#96A1AA]">
              Experience relativistic light bending, time dilation, and the event horizon
              across 5 interactive stages.
            </p>
            <Link
              href="/journeys/into-the-abyss"
              className="atlas-cta atlas-cta-outline group mt-4 !min-h-10 !px-4 !text-sm"
            >
              <span>Open Journey</span>
              <ArrowRight
                className="h-3.5 w-3.5 text-[#E3A64B] transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
