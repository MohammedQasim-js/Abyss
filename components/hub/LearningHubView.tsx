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
      <div className="mb-10 grid grid-cols-1 items-stretch gap-6 border-b border-[#A5A7C4]/12 pb-10 lg:grid-cols-12">
        <Reveal className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="abyss-eyebrow">Explore · Understand · Experiment · Learn</p>
            <h1 className="abyss-hero-title mt-3 text-[clamp(2.2rem,4.6vw,3.4rem)] text-[#F5F4FF]">
              Learning <span className="abyss-gradient-text">Hub</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B9BBD4] sm:text-[15px]">
              Build deep astrophysical intuition through structured lessons, mathematical
              derivations, and graded comprehension quizzes. Your progress is saved locally in your browser.
            </p>
          </div>

          {/* 4-Stage Learning Loop Progress Metrics (Real tracked state only) */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="abyss-neumo-inset rounded-2xl p-4">
              <p className="text-[11px] text-[#A5A7C4]">Objects Inspected</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#F5F4FF] tabular-nums">
                {progress.exploredObjectIds.length}
                <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                  /{CELESTIAL_OBJECTS.length}
                </span>
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-2xl p-4">
              <p className="text-[11px] text-[#A5A7C4]">Journey Chapters</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#F5F4FF] tabular-nums">
                {progress.completedChapterIds.length}
                <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                  /{totalChapters}
                </span>
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-2xl p-4">
              <p className="text-[11px] text-[#A5A7C4]">Lab Experiments</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#7FD8F0] tabular-nums">
                {progress.simulationsRunCount}
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-2xl p-4">
              <p className="text-[11px] text-[#A5A7C4]">Overall Mastery</p>
              <p
                data-testid="learning-mastery-pct"
                className="mt-1.5 font-mono text-2xl font-semibold text-[#C4B5FD] tabular-nums"
              >
                {masteryPct}%
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal
          delay={0.08}
          className="abyss-border-glow relative min-h-[230px] overflow-hidden rounded-[26px] bg-[#090B1B] shadow-[0_30px_70px_-32px_rgba(1,3,10,0.95)] lg:col-span-5"
        >
          <Image
            src={crabPulsarImg}
            alt="Crab Nebula supernova remnant and central pulsar filaments"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            referrerPolicy="no-referrer"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B1B]/95 via-[#090B1B]/35 to-transparent" />
          <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] text-[#7FD8F0]">
                M1 · Crab Nebula Supernova Remnant
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-[#F5F4FF]">
                Explore the 30 Hz pulsar inside Taurus
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenScene('crab-pulsar', 'crab-neutron-star')}
              className="abyss-liquid shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              Open in 3D
            </button>
          </div>
        </Reveal>
      </div>

      {/* Curriculum Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left: Lesson List & Bookmarks */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="abyss-card rounded-[24px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold tracking-tight text-[#F5F4FF]">
                Curriculum Modules
              </h2>
              <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                {progress.completedLessonIds.length}/{ASTRONOMY_LESSONS.length} done
              </span>
            </div>

            {/* Interactive Difficulty Filter Tabs */}
            <div className="abyss-neumo-inset mt-4 flex flex-wrap gap-1 rounded-[14px] p-1">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(
                (level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficultyFilter(level)}
                    className={`shrink-0 rounded-[10px] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                      difficultyFilter === level
                        ? 'abyss-liquid text-[#F5F4FF]'
                        : 'text-[#A5A7C4] hover:bg-[#17182B]/60 hover:text-[#F5F4FF]'
                    }`}
                  >
                    {level}
                  </button>
                )
              )}
            </div>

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
                    className={`block w-full rounded-xl border px-4 py-3 text-left transition-all duration-200 ${
                      selected
                        ? 'border-[#A78BFA]/45 bg-gradient-to-r from-[#6D4AFF]/22 via-[#1D2038]/80 to-[#17182B]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_28px_-14px_rgba(109,74,255,0.85)]'
                        : 'abyss-neumo abyss-neumo-hover'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#F5F4FF]">
                        {lesson.title}
                      </p>
                      {completed && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#A5A7C4]">
                      <span>{lesson.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.readMinutes} min</span>
                      {quizRec && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#7FD8F0] tabular-nums">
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
          <div className="abyss-card rounded-[24px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-sm font-semibold tracking-tight text-[#F5F4FF]">
                Saved Observatory Bookmarks
              </h3>
              <span className="abyss-neumo flex h-8 w-8 items-center justify-center rounded-xl">
                <Bookmark className="h-4 w-4 text-[#E5A952]" />
              </span>
            </div>
            {bookmarkedObjects.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#A5A7C4]">
                No bookmarked objects yet. Open any object’s dossier in the 3D Explorer to bookmark it.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {bookmarkedObjects.map((obj) => (
                  <li key={obj.id}>
                    <button
                      type="button"
                      onClick={() => onOpenScene(obj.sceneId, obj.id)}
                      className="abyss-neumo abyss-neumo-hover flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-left text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#F5F4FF]">{obj.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#A5A7C4]">
                          {obj.classification}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[#7FD8F0]">
                        Inspect
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 border-t border-[#A5A7C4]/12 pt-4">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset local learning progress
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#F0C377]">Clear saved progress?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setSubmittedQuizLessons({});
                        setQuizSelections({});
                        setConfirmReset(false);
                      }}
                      className="rounded-lg border border-rose-400/45 bg-rose-500/18 px-3 py-1.5 text-xs font-medium text-rose-100 transition-colors hover:bg-rose-500/30"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="abyss-neumo abyss-neumo-hover rounded-lg px-3 py-1.5 text-xs text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Right: Active Lesson Content & Interactive Quiz */}
        <article className="abyss-card relative space-y-6 overflow-hidden rounded-[28px] p-6 lg:col-span-8 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-20 h-64 w-64 rounded-full bg-[#6D4AFF]/16 blur-[100px]"
          />
          <div className="relative border-b border-[#A5A7C4]/12 pb-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
              <span className="rounded-full border border-[#50C6E8]/25 bg-[#50C6E8]/8 px-2.5 py-1 text-[#7FD8F0]">
                {activeLesson.category}
              </span>
              <span className="abyss-pill rounded-full px-2.5 py-1">
                {activeLesson.difficulty}
              </span>
              <span className="abyss-pill rounded-full px-2.5 py-1">
                {activeLesson.readMinutes} min read
              </span>
            </div>
            <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight font-semibold tracking-tight text-[#F5F4FF]">
              {activeLesson.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#B9BBD4]">
              {activeLesson.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {activeLesson.relatedSceneId && (
                <button
                  type="button"
                  onClick={() => onOpenScene(activeLesson.relatedSceneId!)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#50C6E8]/30 bg-[#50C6E8]/10 px-3.5 py-2 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/55 hover:bg-[#50C6E8]/18"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Explore in 3D
                </button>
              )}
              {activeLesson.relatedLabId && (
                <button
                  type="button"
                  onClick={() => onOpenLab(activeLesson.relatedLabId!)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3.5 py-2 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/55 hover:bg-[#A78BFA]/18"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Run Related Simulation
                </button>
              )}
              <button
                type="button"
                onClick={() => onCompleteLesson(activeLesson.id)}
                className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#7FD8F0]" />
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
                <h3 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  {section.heading}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#F5F4FF]/88">
                  {section.body}
                </p>
                {section.formula && (
                  <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                    <p className="font-mono text-sm font-medium text-[#7FD8F0]">
                      {section.formula}
                    </p>
                    {section.formulaLabel && (
                      <p className="mt-1.5 text-xs text-[#A5A7C4]">
                        {section.formulaLabel}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
            <p className="font-mono text-xs leading-relaxed text-[#A5A7C4]">
              Reference: {activeLesson.sourceCitation}
            </p>
          </div>

          {/* Interactive Lesson Quiz */}
          <div className="abyss-neumo-inset relative rounded-[24px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="abyss-eyebrow">Knowledge Check</p>
                <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-[#F5F4FF]">
                  Comprehension Check
                </h3>
              </div>
              {progress.quizRecords[activeLesson.id] && (
                <span className="abyss-pill rounded-full px-3 py-1.5 font-mono text-[11px] text-[#7FD8F0] tabular-nums">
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
                    <p className="text-sm font-medium leading-relaxed text-[#F5F4FF]">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        let style =
                          'abyss-neumo abyss-neumo-hover text-[#E9E7FA] hover:text-[#F5F4FF]';
                        if (isQuizSubmitted) {
                          if (isRight) {
                            style =
                              'border-emerald-400/55 bg-emerald-500/12 text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]';
                          } else if (isPicked && !isRight) {
                            style =
                              'border-rose-400/65 bg-rose-500/12 text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]';
                          } else {
                            style =
                              'border-[#A5A7C4]/10 bg-[#0E1124]/70 text-[#A5A7C4]/65';
                          }
                        } else if (isPicked) {
                          style =
                            'border-[#A78BFA]/55 bg-gradient-to-r from-[#6D4AFF]/28 to-[#1D2038]/80 text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_26px_-14px_rgba(109,74,255,0.9)]';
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
                            className={`block w-full rounded-xl border px-3.5 py-3 text-left text-xs leading-relaxed transition-all duration-200 ${style}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    {isQuizSubmitted && (
                      <p className="rounded-xl border border-[#A5A7C4]/12 bg-[#090B1B]/40 px-3.5 py-3 text-xs leading-relaxed text-[#A5A7C4]">
                        <strong
                          className={
                            chosen === q.correctIndex
                              ? 'text-emerald-300'
                              : 'text-[#F0C377]'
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

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4">
              <p className="text-xs leading-relaxed text-[#A5A7C4]">
                {allQuestionsAnswered
                  ? 'All questions answered — ready to grade.'
                  : 'Select an answer for each question to submit.'}
              </p>
              <button
                type="button"
                disabled={!allQuestionsAnswered}
                onClick={handleSubmitQuiz}
                className="abyss-liquid rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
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
