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
      <div className="grid grid-cols-1 items-stretch gap-6 border-b border-[#A5A7C4]/15 pb-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
          <div>
            <p className="font-mono text-xs text-[#50C6E8]">
              Explore · Understand · Experiment · Learn
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#F5F4FF]">
              Learning Hub
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
              Build deep astrophysical intuition through structured lessons, mathematical
              derivations, and graded comprehension quizzes. Your progress is saved locally in your browser.
            </p>
          </div>

          {/* 4-Stage Learning Loop Progress Metrics (Real tracked state only) */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-4">
              <p className="text-xs text-[#A5A7C4]">Objects Inspected</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F4FF] tabular-nums">
                {progress.exploredObjectIds.length}
                <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                  /{CELESTIAL_OBJECTS.length}
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-4">
              <p className="text-xs text-[#A5A7C4]">Journey Chapters</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F4FF] tabular-nums">
                {progress.completedChapterIds.length}
                <span className="ml-1 text-xs font-normal text-[#A5A7C4]">
                  /{totalChapters}
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-4">
              <p className="text-xs text-[#A5A7C4]">Lab Experiments</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#50C6E8] tabular-nums">
                {progress.simulationsRunCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-4">
              <p className="text-xs text-[#A5A7C4]">Overall Mastery</p>
              <p
                data-testid="learning-mastery-pct"
                className="mt-1 font-mono text-2xl font-semibold text-[#A78BFA] tabular-nums"
              >
                {masteryPct}%
              </p>
            </div>
          </div>
        </div>

        <div className="relative min-h-[210px] overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] lg:col-span-5">
          <Image
            src={crabPulsarImg}
            alt="Crab Nebula supernova remnant and central pulsar filaments"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            referrerPolicy="no-referrer"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B1B]/92 via-[#090B1B]/35 to-transparent" />
          <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] text-[#50C6E8]">
                M1 · Crab Nebula Supernova Remnant
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold text-[#F5F4FF]">
                Explore the 30 Hz pulsar inside Taurus
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenScene('crab-pulsar', 'crab-neutron-star')}
              className="rounded-lg bg-[#6D4AFF] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] hover:bg-[#5B38EE] whitespace-nowrap shrink-0"
            >
              Open in 3D
            </button>
          </div>
        </div>
      </div>

      {/* Curriculum Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left: Lesson List & Bookmarks */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                Curriculum Modules
              </h2>
              <span className="font-mono text-xs text-[#A5A7C4] tabular-nums">
                {progress.completedLessonIds.length}/{ASTRONOMY_LESSONS.length} done
              </span>
            </div>

            {/* Interactive Difficulty Filter Tabs */}
            <div className="mt-3.5 flex flex-wrap gap-1 rounded-lg bg-[#090B1B] p-1">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(
                (level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficultyFilter(level)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      difficultyFilter === level
                        ? 'bg-[#17182B] text-[#F5F4FF]'
                        : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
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
                    className={`block w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                      selected
                        ? 'border-[#6D4AFF] bg-[#17182B]'
                        : 'border-[#A5A7C4]/10 bg-[#090B1B]/50 hover:border-[#A5A7C4]/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#F5F4FF]">
                        {lesson.title}
                      </p>
                      {completed && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#50C6E8]" />
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#A5A7C4]">
                      <span>{lesson.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.readMinutes} min</span>
                      {quizRec && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#50C6E8] tabular-nums">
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
          <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#F5F4FF]">
                Saved Observatory Bookmarks
              </h3>
              <Bookmark className="h-4 w-4 text-[#E5A952]" />
            </div>
            {bookmarkedObjects.length === 0 ? (
              <p className="mt-3 text-xs text-[#A5A7C4]">
                No bookmarked objects yet. Open any object’s dossier in the 3D Explorer to bookmark it.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {bookmarkedObjects.map((obj) => (
                  <li key={obj.id}>
                    <button
                      type="button"
                      onClick={() => onOpenScene(obj.sceneId, obj.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-[#A5A7C4]/12 bg-[#17182B] px-3.5 py-2.5 text-left text-xs transition-colors hover:border-[#50C6E8]/50"
                    >
                      <div>
                        <p className="font-medium text-[#F5F4FF]">{obj.name}</p>
                        <p className="text-[11px] text-[#A5A7C4]">
                          {obj.classification}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[#50C6E8]">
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
                  className="inline-flex items-center gap-1.5 text-xs text-[#A5A7C4] hover:text-[#F5F4FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset local learning progress
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#E5A952]">Clear saved progress?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setSubmittedQuizLessons({});
                        setQuizSelections({});
                        setConfirmReset(false);
                      }}
                      className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-md border border-[#A5A7C4]/20 px-2.5 py-1 text-xs text-[#A5A7C4]"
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
        <article className="space-y-6 rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-6 lg:col-span-8">
          <div className="border-b border-[#A5A7C4]/15 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A7C4]">
              <span>{activeLesson.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.readMinutes} min read</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F4FF]">
              {activeLesson.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
              {activeLesson.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {activeLesson.relatedSceneId && (
                <button
                  type="button"
                  onClick={() => onOpenScene(activeLesson.relatedSceneId!)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/12 px-3 py-1.5 text-xs font-medium text-[#50C6E8] hover:bg-[#50C6E8]/20"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Explore in 3D
                </button>
              )}
              {activeLesson.relatedLabId && (
                <button
                  type="button"
                  onClick={() => onOpenLab(activeLesson.relatedLabId!)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3 py-1.5 text-xs font-medium text-[#A78BFA] hover:bg-[#A78BFA]/20"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Run Related Simulation
                </button>
              )}
              <button
                type="button"
                onClick={() => onCompleteLesson(activeLesson.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#A5A7C4]/25 bg-[#17182B] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] hover:border-[#6D4AFF]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#50C6E8]" />
                {progress.completedLessonIds.includes(activeLesson.id)
                  ? 'Lesson Read'
                  : 'Mark Lesson Read'}
              </button>
            </div>
          </div>

          {/* Lesson Sections */}
          <div className="space-y-6">
            {activeLesson.sections.map((section) => (
              <div key={section.heading} className="space-y-2.5">
                <h3 className="font-display text-lg font-semibold text-[#F5F4FF]">
                  {section.heading}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#F5F4FF]/88">
                  {section.body}
                </p>
                {section.formula && (
                  <div className="rounded-lg border border-[#A5A7C4]/15 bg-[#090B1B] px-4 py-3">
                    <p className="font-mono text-sm font-medium text-[#50C6E8]">
                      {section.formula}
                    </p>
                    {section.formulaLabel && (
                      <p className="mt-1 text-xs text-[#A5A7C4]">
                        {section.formulaLabel}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
            <p className="text-xs text-[#A5A7C4]">
              Reference: {activeLesson.sourceCitation}
            </p>
          </div>

          {/* Interactive Lesson Quiz */}
          <div className="rounded-xl border border-[#A5A7C4]/20 bg-[#090B1B] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#F5F4FF]">
                Comprehension Check
              </h3>
              {progress.quizRecords[activeLesson.id] && (
                <span className="font-mono text-xs text-[#50C6E8] tabular-nums">
                  Best Score: {progress.quizRecords[activeLesson.id].bestScore} /{' '}
                  {progress.quizRecords[activeLesson.id].totalQuestions}
                </span>
              )}
            </div>

            <div className="mt-4 space-y-5">
              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = quizSelections[q.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-medium text-[#F5F4FF]">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((option, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        let style =
                          'border-[#A5A7C4]/20 bg-[#17182B] text-[#F5F4FF] hover:border-[#6D4AFF]';
                        if (isQuizSubmitted) {
                          if (isRight) {
                            style = 'border-[#50C6E8] bg-[#50C6E8]/15 text-[#F5F4FF]';
                          } else if (isPicked && !isRight) {
                            style = 'border-rose-400/70 bg-rose-500/15 text-rose-100';
                          } else {
                            style = 'border-[#A5A7C4]/10 bg-[#101329] text-[#A5A7C4]';
                          }
                        } else if (isPicked) {
                          style = 'border-[#6D4AFF] bg-[#6D4AFF]/20 text-[#F5F4FF]';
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
                            className={`block w-full rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${style}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    {isQuizSubmitted && (
                      <p className="text-xs leading-relaxed text-[#A5A7C4]">
                        <strong
                          className={
                            chosen === q.correctIndex
                              ? 'text-[#50C6E8]'
                              : 'text-[#E5A952]'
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

            <div className="mt-5 flex items-center justify-between border-t border-[#A5A7C4]/15 pt-4">
              <p className="text-xs text-[#A5A7C4]">
                {allQuestionsAnswered
                  ? 'All questions answered — ready to grade.'
                  : 'Select an answer for each question to submit.'}
              </p>
              <button
                type="button"
                disabled={!allQuestionsAnswered}
                onClick={handleSubmitQuiz}
                className="rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE] disabled:cursor-not-allowed disabled:opacity-40"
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
