'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  MessageSquare,
  Target,
} from 'lucide-react';
import LessonIllustration from '@/components/learning/LessonIllustration';
import QuizWidget from '@/components/learning/QuizWidget';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import NasaMediaGallerySection from '@/components/nasa/NasaMediaGallerySection';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import { getExplorerObjectBySlug } from '@/lib/data/explorer-objects';
import type { AstronomyLesson } from '@/lib/types';
import { cn } from '@/lib/utils';

interface LessonDetailClientProps {
  lesson: AstronomyLesson;
  lessons?: readonly AstronomyLesson[];
}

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

  return (
    <article
      data-testid={`lesson-detail-${lesson.id}`}
      className="mx-auto max-w-[1240px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Top Breadcrumb */}
      <div>
        <Link
          href="/learning"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Learning Hub</span>
        </Link>
      </div>

      {/* Lesson Header */}
      <header className="flex flex-col justify-between gap-5 border-b border-[#A5A7C4]/14 pb-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A5A7C4]">
            <span className="text-[#50C6E8]">{lesson.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#A78BFA]">{lesson.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.readMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.quiz.length} knowledge-check questions</span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F5F4FF] sm:text-4xl">
            {lesson.title}
          </h1>

          <p className="text-sm leading-relaxed text-[#A5A7C4] sm:text-base">
            {lesson.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleAskCompanion}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] whitespace-nowrap"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
            <span>Ask Abyss AI</span>
          </button>

          <button
            type="button"
            onClick={() => completeLesson(lesson.id)}
            data-testid="mark-lesson-complete-btn"
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap',
              isCompleted
                ? 'border border-[#50C6E8]/50 bg-[#50C6E8]/14 text-[#50C6E8]'
                : 'bg-[#6D4AFF] text-[#F5F4FF] hover:bg-[#5B38EE]'
            )}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Split: Core Lesson Prose + Related Simulations Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Learning Objectives */}
          <section
            aria-labelledby="objectives-heading"
            className="rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-5"
          >
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <h2
                id="objectives-heading"
                className="font-display text-base font-semibold text-[#F5F4FF]"
              >
                Learning Objectives
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#A5A7C4]">
              {lesson.learningObjectives.map((objective) => (
                <li key={objective} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8]"
                  />
                  <span className="text-[#F5F4FF]/90">{objective}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Introductory Explanation */}
          <section aria-labelledby="intro-heading" className="space-y-2.5">
            <h2
              id="intro-heading"
              className="font-mono text-xs font-medium text-[#A78BFA]"
            >
              Introduction
            </h2>
            <p className="text-[15px] leading-relaxed text-[#F5F4FF]/92">
              {lesson.introExplanation}
            </p>
          </section>

          {/* Scientific Illustration */}
          <LessonIllustration
            illustrationKey={lesson.illustrationKey}
            caption={lesson.illustrationCaption}
            basis={lesson.illustrationBasis}
          />

          {/* Main Lesson Sections */}
          <section aria-label="Main lesson content" className="space-y-7">
            {lesson.sections.map((section) => (
              <div
                key={section.heading}
                className="space-y-3 border-b border-[#A5A7C4]/10 pb-6 last:border-b-0 last:pb-0"
              >
                <h2 className="font-display text-xl font-semibold text-[#F5F4FF]">
                  {section.heading}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#F5F4FF]/88">
                  {section.body}
                </p>

                {section.formula && (
                  <div className="rounded-lg border border-[#A5A7C4]/16 bg-[#090B1B] px-4 py-3.5">
                    <p className="font-mono text-sm font-semibold text-[#50C6E8]">
                      {section.formula}
                    </p>
                    {section.formulaLabel && (
                      <p className="mt-1 text-xs text-[#A5A7C4]">
                        {section.formulaLabel}
                      </p>
                    )}
                  </div>
                )}

                {section.keyPoint && (
                  <p className="text-xs font-medium text-[#E5A952]">
                    Key takeaway: {section.keyPoint}
                  </p>
                )}
              </div>
            ))}

            <p className="font-mono text-xs text-[#A5A7C4]">
              Scientific Reference: {lesson.sourceCitation}
            </p>
          </section>

          <NasaMediaGallerySection
            targetType="lesson"
            targetKey={lesson.id}
            limit={2}
          />

          {lesson.id === 'exoplanet-detection' && (
            <NasaExoplanetPanel compact />
          )}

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
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
            <div>
              <p className="text-xs text-[#A5A7C4]">Up Next in Learning Hub</p>
              <p className="mt-0.5 font-display text-base font-semibold text-[#F5F4FF]">
                {nextLesson.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isCompleted && (
                <button
                  type="button"
                  onClick={() => completeLesson(lesson.id)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#50C6E8]/45 bg-[#50C6E8]/12 px-4 text-xs font-medium text-[#50C6E8] hover:bg-[#50C6E8]/20 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Mark Complete</span>
                </button>
              )}
              <Link
                href={`/learning/${nextLesson.id}`}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6D4AFF] px-4 text-xs font-medium text-[#F5F4FF] hover:bg-[#5B38EE] whitespace-nowrap"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Related Physics Simulations & Celestial Targets */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-5">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                Related Simulations
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
              Experiment with the deterministic equations from this lesson live in the
              Physics Lab.
            </p>

            <div className="mt-4 space-y-3">
              {lesson.relatedSimulations.map((sim) => (
                <Link
                  key={`${sim.labId}-${sim.title}`}
                  href={`/physics-lab?lab=${sim.labId}${
                    sim.presetId ? `&preset=${sim.presetId}` : ''
                  }`}
                  className="group block rounded-lg border border-[#A5A7C4]/16 bg-[#17182B] p-4 transition-colors hover:border-[#6D4AFF]"
                >
                  <p className="text-sm font-semibold text-[#F5F4FF] group-hover:text-[#A78BFA] transition-colors">
                    {sim.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                    {sim.description}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 font-mono text-[11px] text-[#50C6E8]">
                    Launch Simulation
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {relatedObjects.length > 0 && (
            <div className="rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-5">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                  Related Celestial Objects
                </h2>
              </div>
              <ul className="mt-3 space-y-2">
                {relatedObjects.map((obj) => (
                  <li key={obj.slug}>
                    <Link
                      href={`/explorer/${obj.slug}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#A5A7C4]/14 bg-[#090B1B]/70 px-3.5 py-2.5 text-xs transition-colors hover:border-[#50C6E8]/55"
                    >
                      <div>
                        <p className="font-medium text-[#F5F4FF]">{obj.name}</p>
                        <p className="text-[11px] text-[#A5A7C4]">
                          {obj.classification}
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Featured Journey Cross-Link */}
          <div className="rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-5">
            <p className="font-mono text-[11px] text-[#E5A952]">Guided Expedition</p>
            <h2 className="mt-1 font-display text-base font-semibold text-[#F5F4FF]">
              Into the Abyss: A Journey Around a Black Hole
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
              Experience relativistic light bending, time dilation, and the event
              horizon across 5 interactive stages.
            </p>
            <Link
              href="/journeys/into-the-abyss"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF]"
            >
              <span>Open Journey</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
