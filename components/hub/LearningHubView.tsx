'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  RotateCcw,
} from 'lucide-react';
import crabPulsarImg from '@/src/assets/images/observatory_crab_pulsar_1797083637206.jpg';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { Button, SegmentedControl } from '@/components/ui';
import { CELESTIAL_OBJECTS, getObjectById } from '@/lib/data/celestial-catalog';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { computeOverallMasteryPercent } from '@/lib/storage';
import type {
  AstronomyLesson,
  LearningProgress,
  PhysicsLabId,
  SceneId,
} from '@/lib/types';

interface LearningHubViewProps {
  progress: LearningProgress;
  onCompleteLesson: (lessonId: string) => void;
  onRecordQuiz: (lessonId: string, score: number, total: number) => void;
  onResetProgress: () => void;
  onOpenScene: (sceneId: SceneId, objectId?: string) => void;
  onOpenLab: (labId: PhysicsLabId) => void;
}

export default function LearningHubView({
  progress,
  onCompleteLesson,
  onRecordQuiz,
  onResetProgress,
  onOpenScene,
  onOpenLab,
}: LearningHubViewProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<
    'All' | 'Beginner' | 'Intermediate' | 'Advanced'
  >('All');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    ASTRONOMY_LESSONS[0].id
  );
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});
  const [submittedQuizLessons, setSubmittedQuizLessons] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const totalChapters = COSMIC_JOURNEYS.reduce(
    (sum, j) => sum + j.chapters.length,
    0
  );
  const masteryPct = computeOverallMasteryPercent(progress, {
    totalObjects: CELESTIAL_OBJECTS.length,
    totalChapters,
    totalLessons: ASTRONOMY_LESSONS.length,
  });

  const filteredLessons =
    difficultyFilter === 'All'
      ? ASTRONOMY_LESSONS
      : ASTRONOMY_LESSONS.filter((l) => l.difficulty === difficultyFilter);

  const activeLesson: AstronomyLesson =
    ASTRONOMY_LESSONS.find((l) => l.id === activeLessonId) ?? ASTRONOMY_LESSONS[0];

  const isQuizSubmitted = Boolean(submittedQuizLessons[activeLesson.id]);
  const allQuestionsAnswered = activeLesson.quiz.every(
    (q) => quizSelections[q.id] !== undefined
  );

  const handleSubmitQuiz = () => {
    if (!allQuestionsAnswered) return;
    let score = 0;
    for (const q of activeLesson.quiz) {
      if (quizSelections[q.id] === q.correctIndex) score += 1;
    }
    setSubmittedQuizLessons((prev) => ({ ...prev, [activeLesson.id]: true }));
    onRecordQuiz(activeLesson.id, score, activeLesson.quiz.length);
  };

  const bookmarkedObjects = progress.bookmarkedObjectIds
    .map((id) => getObjectById(id))
    .filter((obj): obj is NonNullable<typeof obj> => Boolean(obj));

  return (
    <section
      aria-label="Astronomy Learning Hub"
      className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Observatory Progress Hero Split */}
      <div className="mb-10 grid grid-cols-1 items-stretch gap-6 border-b border-[#96a1aa]/12 pb-10 lg:grid-cols-12">
        <Reveal className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="abyss-eyebrow">Explore · Understand · Experiment · Learn</p>
            <h1 className="abyss-hero-title mt-3 text-[clamp(2.2rem,4.6vw,3.4rem)] text-[#f1e9d8]">
              Learning <span className="abyss-gradient-text">Hub</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#b8b4a6] sm:text-[15px]">
              Build deep astrophysical intuition through structured lessons, mathematical
              derivations, and graded comprehension quizzes. Your progress is saved locally in your browser.
            </p>
          </div>

          {/* 4-Stage Learning Loop Progress Metrics (Real tracked state only) */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="abyss-neumo-inset rounded-[6px] p-4">
              <p className="text-[11px] text-[#96a1aa]">Objects Inspected</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#f1e9d8] tabular-nums">
                {progress.exploredObjectIds.length}
                <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                  /{CELESTIAL_OBJECTS.length}
                </span>
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-[6px] p-4">
              <p className="text-[11px] text-[#96a1aa]">Journey Chapters</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#f1e9d8] tabular-nums">
                {progress.completedChapterIds.length}
                <span className="ml-1 text-xs font-normal text-[#96a1aa]">
                  /{totalChapters}
                </span>
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-[6px] p-4">
              <p className="text-[11px] text-[#96a1aa]">Lab Experiments</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#8ad6e2] tabular-nums">
                {progress.simulationsRunCount}
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-[6px] p-4">
              <p className="text-[11px] text-[#96a1aa]">Overall Mastery</p>
              <p
                data-testid="learning-mastery-pct"
                className="mt-1.5 font-mono text-2xl font-semibold text-[#e8be7e] tabular-nums"
              >
                {masteryPct}%
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal
          delay={0.08}
          className="abyss-border-glow relative min-h-[230px] overflow-hidden rounded-[4px] bg-[#0b0f14] shadow-[0_30px_70px_-32px_rgba(5,_8,_11,0.95)] lg:col-span-5"
        >
          <Image
            src={crabPulsarImg}
            alt="Crab Nebula supernova remnant and central pulsar filaments"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            referrerPolicy="no-referrer"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f14]/95 via-[#0b0f14]/35 to-transparent" />
          <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] text-[#8ad6e2]">
                M1 · Crab Nebula Supernova Remnant
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-[#f1e9d8]">
                Explore the 30 Hz pulsar inside Taurus
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onOpenScene('crab-pulsar', 'crab-neutron-star')}
              className="shrink-0 whitespace-nowrap text-xs"
            >
              Open in 3D
            </Button>
          </div>
        </Reveal>
      </div>

      {/* Curriculum Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left: Lesson List & Bookmarks */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="abyss-card rounded-[4px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold tracking-tight text-[#f1e9d8]">
                Curriculum Modules
              </h2>
              <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[11px] text-[#96a1aa] tabular-nums">
                {progress.completedLessonIds.length}/{ASTRONOMY_LESSONS.length} done
              </span>
            </div>

            {/* Interactive Difficulty Filter Tabs */}
            <SegmentedControl
              label="Filter curriculum modules by difficulty"
              value={difficultyFilter}
              onValueChange={(next) => setDifficultyFilter(next)}
              size="sm"
              options={(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(
                (level) => ({ value: level, label: level })
              )}
              className="mt-4 max-w-full"
            />

            <div className="mt-4 space-y-2">
              {filteredLessons.map((lesson) => {
                const selected = lesson.id === activeLesson.id;
                const quizRec = progress.quizRecords[lesson.id];
                const completed = progress.completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveLessonId(lesson.id)}
                    className={`block w-full rounded-[4px] border px-4 py-3 text-left transition-all duration-200 ${
                      selected
                        ? 'border-[#e3a64b]/45 bg-gradient-to-r from-[#e3a64b]/22 via-[#1b242e]/80 to-[#151c24]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_28px_-14px_rgba(227,_166,_75,0.85)]'
                        : 'abyss-neumo abyss-neumo-hover'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#f1e9d8]">
                        {lesson.title}
                      </p>
                      {completed && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#96a1aa]">
                      <span>{lesson.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.readMinutes} min</span>
                      {quizRec && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#8ad6e2] tabular-nums">
                            Quiz {quizRec.bestScore}/{quizRec.totalQuestions}
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bookmarked Celestial Objects */}
          <div className="abyss-card rounded-[4px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-sm font-semibold tracking-tight text-[#f1e9d8]">
                Saved Observatory Bookmarks
              </h3>
              <span className="abyss-neumo flex h-8 w-8 items-center justify-center rounded-[4px]">
                <Bookmark className="h-4 w-4 text-[#e3a64b]" />
              </span>
            </div>
            {bookmarkedObjects.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#96a1aa]">
                No bookmarked objects yet. Open any object’s dossier in the 3D Explorer to bookmark it.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {bookmarkedObjects.map((obj) => (
                  <li key={obj.id}>
                    <button
                      type="button"
                      onClick={() => onOpenScene(obj.sceneId, obj.id)}
                      className="abyss-neumo abyss-neumo-hover flex w-full items-center justify-between gap-2 rounded-[4px] px-3.5 py-3 text-left text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#f1e9d8]">{obj.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#96a1aa]">
                          {obj.classification}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[#8ad6e2]">
                        Inspect
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 border-t border-[#96a1aa]/12 pt-4">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#96a1aa] transition-colors hover:text-[#f1e9d8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset local learning progress
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#e9c48c]">Clear saved progress?</span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        onResetProgress();
                        setSubmittedQuizLessons({});
                        setQuizSelections({});
                        setConfirmReset(false);
                      }}
                      className="h-7 rounded-[3px] px-3 text-xs"
                    >
                      Confirm
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setConfirmReset(false)}
                      className="h-7 rounded-[3px] px-3 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Right: Active Lesson Content & Interactive Quiz */}
        <article className="abyss-card relative space-y-6 overflow-hidden rounded-[4px] p-6 lg:col-span-8 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-20 h-64 w-64 rounded-full bg-[#e3a64b]/16 blur-[100px]"
          />
          <div className="relative border-b border-[#96a1aa]/12 pb-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#96a1aa]">
              <span className="rounded-full border border-[#62c7d6]/25 bg-[#62c7d6]/8 px-2.5 py-1 text-[#8ad6e2]">
                {activeLesson.category}
              </span>
              <span className="abyss-pill rounded-full px-2.5 py-1">
                {activeLesson.difficulty}
              </span>
              <span className="abyss-pill rounded-full px-2.5 py-1">
                {activeLesson.readMinutes} min read
              </span>
            </div>
            <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight font-semibold tracking-tight text-[#f1e9d8]">
              {activeLesson.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#b8b4a6]">
              {activeLesson.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {activeLesson.relatedSceneId && (
                <button
                  type="button"
                  onClick={() => onOpenScene(activeLesson.relatedSceneId!)}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#62c7d6]/30 bg-[#62c7d6]/10 px-3.5 py-2 text-xs font-medium text-[#8ad6e2] transition-colors hover:border-[#62c7d6]/55 hover:bg-[#62c7d6]/18"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Explore in 3D
                </button>
              )}
              {activeLesson.relatedLabId && (
                <button
                  type="button"
                  onClick={() => onOpenLab(activeLesson.relatedLabId!)}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#e3a64b]/30 bg-[#e3a64b]/10 px-3.5 py-2 text-xs font-medium text-[#e8be7e] transition-colors hover:border-[#e3a64b]/55 hover:bg-[#e3a64b]/18"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Run Related Simulation
                </button>
              )}
              <button
                type="button"
                onClick={() => onCompleteLesson(activeLesson.id)}
                className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-[4px] px-3.5 py-2 text-xs font-medium text-[#f1e9d8] transition-colors hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#8ad6e2]" />
                {progress.completedLessonIds.includes(activeLesson.id)
                  ? 'Lesson Read'
                  : 'Mark Lesson Read'}
              </button>
            </div>
          </div>

          {/* Lesson Sections */}
          <div className="relative space-y-6">
            {activeLesson.sections.map((section) => (
              <div key={section.heading} className="space-y-3">
                <h3 className="font-display text-lg font-semibold tracking-tight text-[#f1e9d8]">
                  {section.heading}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#f1e9d8]/88">
                  {section.body}
                </p>
                {section.formula && (
                  <div className="abyss-neumo-inset rounded-[6px] px-4 py-3.5">
                    <p className="font-mono text-sm font-medium text-[#8ad6e2]">
                      {section.formula}
                    </p>
                    {section.formulaLabel && (
                      <p className="mt-1.5 text-xs text-[#96a1aa]">
                        {section.formulaLabel}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
            <p className="font-mono text-xs leading-relaxed text-[#96a1aa]">
              Reference: {activeLesson.sourceCitation}
            </p>
          </div>

          {/* Interactive Lesson Quiz */}
          <div className="abyss-neumo-inset relative rounded-[4px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="abyss-eyebrow">Knowledge Check</p>
                <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-[#f1e9d8]">
                  Comprehension Check
                </h3>
              </div>
              {progress.quizRecords[activeLesson.id] && (
                <span className="abyss-pill rounded-full px-3 py-1.5 font-mono text-[11px] text-[#8ad6e2] tabular-nums">
                  Best Score: {progress.quizRecords[activeLesson.id].bestScore} /{' '}
                  {progress.quizRecords[activeLesson.id].totalQuestions}
                </span>
              )}
            </div>

            <div className="mt-5 space-y-5">
              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = quizSelections[q.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-medium leading-relaxed text-[#f1e9d8]">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        let style =
                          'abyss-neumo abyss-neumo-hover text-[#e9e2d3] hover:text-[#f1e9d8]';
                        if (isQuizSubmitted) {
                          if (isRight) {
                            style =
                              'border-emerald-400/55 bg-emerald-500/12 text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]';
                          } else if (isPicked && !isRight) {
                            style =
                              'border-rose-400/65 bg-rose-500/12 text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]';
                          } else {
                            style =
                              'border-[#96a1aa]/10 bg-[#10161d]/70 text-[#96a1aa]/65';
                          }
                        } else if (isPicked) {
                          style =
                            'border-[#e3a64b]/55 bg-gradient-to-r from-[#e3a64b]/28 to-[#1b242e]/80 text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_26px_-14px_rgba(227,_166,_75,0.9)]';
                        }

                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setQuizSelections((prev) => ({
                                ...prev,
                                [q.id]: optIdx,
                              }));
                              if (isQuizSubmitted) {
                                setSubmittedQuizLessons((prev) => ({
                                  ...prev,
                                  [activeLesson.id]: false,
                                }));
                              }
                            }}
                            className={`block w-full rounded-[4px] border px-3.5 py-3 text-left text-xs leading-relaxed transition-all duration-200 ${style}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    {isQuizSubmitted && (
                      <p className="rounded-[4px] border border-[#96a1aa]/12 bg-[#0b0f14]/40 px-3.5 py-3 text-xs leading-relaxed text-[#96a1aa]">
                        <strong
                          className={
                            chosen === q.correctIndex
                              ? 'text-emerald-300'
                              : 'text-[#e9c48c]'
                          }
                        >
                          {chosen === q.correctIndex ? 'Correct: ' : 'Explanation: '}
                        </strong>
                        {q.correctExplanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#96a1aa]/12 pt-4">
              <p className="text-xs leading-relaxed text-[#96a1aa]">
                {allQuestionsAnswered
                  ? 'All questions answered — ready to grade.'
                  : 'Select an answer for each question to submit.'}
              </p>
              <button
                type="button"
                disabled={!allQuestionsAnswered}
                onClick={handleSubmitQuiz}
                className="abyss-liquid rounded-[4px] px-5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                Submit Quiz
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
