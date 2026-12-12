'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  ListOrdered,
  LogOut,
  MessageSquare,
  Pause,
  Play,
} from 'lucide-react';
import JourneyStageVisual from '@/components/journeys/JourneyStageVisual';
import QuizWidget from '@/components/learning/QuizWidget';
import { useAbyss } from '@/components/providers/AbyssProvider';
import type { CosmicJourney } from '@/lib/types';
import { cn } from '@/lib/utils';

interface JourneyPlayerProps {
  journey: CosmicJourney;
}

export default function JourneyPlayer({ journey }: JourneyPlayerProps) {
  const router = useRouter();
  const {
    progress,
    completeChapter,
    saveJourneyStage,
    completeJourney,
    recordQuiz,
    openCompanion,
    setPageContext,
  } = useAbyss();

  const savedResume = progress.journeyStates[journey.id];
  const initialStageIdx =
    savedResume &&
    savedResume.currentStageIndex >= 0 &&
    savedResume.currentStageIndex < journey.chapters.length
      ? savedResume.currentStageIndex
      : 0;

  // Step index: 0..chapters.length-1 are stages; chapters.length is the Final Journey Quiz
  const [stepIndex, setStepIndex] = React.useState<number>(initialStageIdx);
  const [isPaused, setIsPaused] = React.useState<boolean>(false);
  const [desktopOverviewOpen, setDesktopOverviewOpen] = React.useState<boolean>(true);
  const [mobileOverviewOpen, setMobileOverviewOpen] = React.useState<boolean>(false);
  const [checkpointSelections, setCheckpointSelections] = React.useState<
    Record<string, number>
  >({});

  // Sync saved resume index once hydrated if user hasn't manually stepped yet
  const hasSteppedRef = React.useRef(false);
  React.useEffect(() => {
    if (!hasSteppedRef.current && savedResume) {
      const clamped = Math.max(
        0,
        Math.min(journey.chapters.length - 1, savedResume.currentStageIndex)
      );
      setStepIndex(clamped);
    }
  }, [savedResume, journey.chapters.length]);

  const isQuizStep = stepIndex === journey.chapters.length;
  const activeStage = !isQuizStep
    ? journey.chapters[stepIndex] ?? journey.chapters[0]
    : null;

  const completedStagesInJourney = journey.chapters.filter((ch) =>
    progress.completedChapterIds.includes(ch.id)
  ).length;
  const journeyProgressPct = Math.round(
    (completedStagesInJourney / journey.chapters.length) * 100
  );
  const journeyQuizKey = `journey:${journey.id}`;
  const isJourneyDone = progress.completedJourneyIds.includes(journey.id);

  const navigateToStep = (nextIdx: number) => {
    hasSteppedRef.current = true;
    setIsPaused(false);
    setMobileOverviewOpen(false);
    setStepIndex(nextIdx);
    const stageIdxToSave = Math.min(nextIdx, journey.chapters.length - 1);
    saveJourneyStage(journey.id, stageIdxToSave, false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContinueJourney = () => {
    if (!activeStage) return;
    completeChapter(activeStage.id);
    if (stepIndex < journey.chapters.length - 1) {
      navigateToStep(stepIndex + 1);
    } else {
      // Completed final stage -> advance to end-of-journey quiz & mark journey done
      completeJourney(journey.id);
      navigateToStep(journey.chapters.length);
    }
  };

  const handleTogglePause = () => {
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    saveJourneyStage(
      journey.id,
      Math.min(stepIndex, journey.chapters.length - 1),
      nextPaused
    );
  };

  const handleExitJourney = () => {
    saveJourneyStage(
      journey.id,
      Math.min(stepIndex, journey.chapters.length - 1),
      true
    );
    router.push('/journeys');
  };

  const activeJourneyContext = React.useMemo(() => {
    if (activeStage) {
      return {
        sourceModule: 'journeys' as const,
        currentPage: `/journeys/${journey.id}`,
        title: `${journey.title} — Stage ${activeStage.chapterNumber}: ${activeStage.title}`,
        summary: `${activeStage.narrative} ${activeStage.scientificExplanation}`,
        currentJourney: {
          id: journey.id,
          title: journey.title,
          stageNumber: activeStage.chapterNumber,
          totalStages: journey.chapters.length,
          stageTitle: activeStage.title,
        },
        scientificFacts: [
          activeStage.keyTakeaway,
          activeStage.scientificFact,
          `Visual Note (${activeStage.representationBasis}): ${activeStage.representationNote}`,
          `Source: ${activeStage.sourceCitation}`,
        ],
        suggestedPrompts: [
          `Can you explain "${activeStage.title}" with an intuitive analogy?`,
          'What real astronomical observations support this physics?',
        ],
      };
    }
    return {
      sourceModule: 'journeys' as const,
      currentPage: `/journeys/${journey.id}`,
      title: `${journey.title} — Journey Synthesis`,
      summary: journey.overview,
      currentJourney: {
        id: journey.id,
        title: journey.title,
        totalStages: journey.chapters.length,
        stageTitle: 'Journey Knowledge Quiz',
      },
      scientificFacts: journey.learningObjectives,
      suggestedPrompts: [
        `Summarize the most surprising physical insights from "${journey.title}".`,
        'Which Physics Lab simulation should I explore next?',
      ],
    };
  }, [activeStage, journey]);

  React.useEffect(() => {
    setPageContext(activeJourneyContext);
    return () => setPageContext(null);
  }, [activeJourneyContext, setPageContext]);

  const handleAskAbyssAI = () => {
    openCompanion(activeJourneyContext);
  };

  const stageCheckpointAnswer = activeStage
    ? checkpointSelections[activeStage.id]
    : undefined;

  return (
    <section
      data-testid="journey-player"
      data-journey-id={journey.id}
      data-stage-index={stepIndex}
      aria-label={`${journey.title} Journey Player`}
      className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* Top Player Control Bar */}
      <div className="space-y-4 rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A7C4]">
              <span className="font-mono text-[#50C6E8]">{journey.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{journey.durationLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {completedStagesInJourney} / {journey.chapters.length} stages completed
              </span>
            </div>
            <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-[#F5F4FF] sm:text-2xl">
              {journey.title}
            </h1>
          </div>

          {/* Player Actions: Stage Overview, Pause/Resume, Exit */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDesktopOverviewOpen((v) => !v)}
              aria-expanded={desktopOverviewOpen}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] whitespace-nowrap shrink-0 lg:inline-flex"
            >
              <ListOrdered className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>{desktopOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOverviewOpen((v) => !v)}
              aria-expanded={mobileOverviewOpen}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] whitespace-nowrap shrink-0 lg:hidden"
            >
              <ListOrdered className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>{mobileOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                isPaused
                  ? 'border-[#50C6E8] bg-[#50C6E8]/15 text-[#50C6E8]'
                  : 'border-[#A5A7C4]/22 bg-[#17182B] text-[#F5F4FF] hover:border-[#6D4AFF]'
              )}
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resume Journey</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExitJourney}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#090B1B] px-3 text-xs font-medium text-[#A5A7C4] transition-colors hover:border-[#A5A7C4]/45 hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Continuous Stage Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#A5A7C4] tabular-nums">
            <span>
              {isQuizStep
                ? 'Final Step · Journey Quiz'
                : `Stage ${activeStage?.chapterNumber ?? 1} of ${journey.chapters.length}: ${activeStage?.title ?? ''}`}
            </span>
            <span>{journeyProgressPct}% progress</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B1B]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#50C6E8] transition-all duration-300"
              style={{ width: `${Math.max(8, journeyProgressPct)}%` }}
            />
          </div>
        </div>

        {/* Paused Banner */}
        {isPaused && (
          <div
            role="status"
            data-testid="journey-paused-banner"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5A952]/35 bg-[#E5A952]/10 px-4 py-3 text-xs"
          >
            <p className="text-[#F5F4FF]">
              <strong className="text-[#E5A952]">Journey Paused.</strong> Your
              current stage is saved locally so you can pick up right here later.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="rounded-md bg-[#6D4AFF] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] hover:bg-[#5B38EE] whitespace-nowrap"
              >
                Resume Journey
              </button>
              <button
                type="button"
                onClick={handleExitJourney}
                className="rounded-md border border-[#A5A7C4]/25 bg-[#101329] px-3 py-1.5 text-xs text-[#A5A7C4] hover:text-[#F5F4FF] whitespace-nowrap"
              >
                Back to Catalogue
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Layout: Optional Stage Overview + Active Stage Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {(desktopOverviewOpen || mobileOverviewOpen) && (
          <aside
            aria-label="Journey stage overview"
            className={cn(
              'space-y-4 rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5 lg:col-span-4 lg:sticky lg:top-20',
              mobileOverviewOpen ? 'block' : 'hidden',
              desktopOverviewOpen ? 'lg:block' : 'lg:hidden'
            )}
          >
            <div>
              <h2 className="font-display text-sm font-semibold text-[#F5F4FF]">
                Stage Overview
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                Jump between any stage or complete them sequentially to unlock the
                journey quiz.
              </p>
            </div>

            <ol className="space-y-2">
              {journey.chapters.map((ch, idx) => {
                const isCurrent = stepIndex === idx;
                const isCompleted = progress.completedChapterIds.includes(ch.id);
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => navigateToStep(idx)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors',
                        isCurrent
                          ? 'border-[#6D4AFF] bg-[#17182B]'
                          : 'border-transparent bg-[#090B1B]/60 hover:border-[#A5A7C4]/22'
                      )}
                    >
                      <span className="mt-0.5 font-mono text-xs text-[#50C6E8] tabular-nums">
                        {String(ch.chapterNumber).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#F5F4FF]">
                          {ch.title}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-[#A5A7C4]">
                          {ch.coordinateLabel}
                        </p>
                      </div>
                      {isCompleted && (
                        <CheckCircle2
                          aria-label="Stage completed"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]"
                        />
                      )}
                    </button>
                  </li>
                );
              })}

              {/* End-of-Journey Quiz Entry */}
              <li>
                <button
                  type="button"
                  onClick={() => navigateToStep(journey.chapters.length)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors',
                    isQuizStep
                      ? 'border-[#6D4AFF] bg-[#17182B]'
                      : 'border-transparent bg-[#090B1B]/60 hover:border-[#A5A7C4]/22'
                  )}
                >
                  <span className="mt-0.5 font-mono text-xs text-[#E5A952]">QZ</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#F5F4FF]">
                      Journey Knowledge Quiz
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                      {journey.quiz.length} questions · Instant feedback
                    </p>
                  </div>
                  {progress.quizRecords[journeyQuizKey] && (
                    <span className="font-mono text-[11px] text-[#50C6E8] tabular-nums">
                      {progress.quizRecords[journeyQuizKey].bestScore}/
                      {progress.quizRecords[journeyQuizKey].totalQuestions}
                    </span>
                  )}
                </button>
              </li>
            </ol>

            {/* Learning Objectives */}
            <div className="border-t border-[#A5A7C4]/12 pt-4">
              <p className="text-xs font-semibold text-[#F5F4FF]">
                Learning Objectives
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#A5A7C4]">
                {journey.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA]"
                    />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}

        {/* Active Stage OR End-of-Journey Quiz */}
        <article
          className={cn(
            'space-y-6 rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5 sm:p-6',
            desktopOverviewOpen ? 'lg:col-span-8' : 'lg:col-span-12'
          )}
        >
          {activeStage ? (
            <>
              {/* Stage Heading */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A5A7C4]/14 pb-4">
                <div>
                  <p className="font-mono text-xs text-[#50C6E8]">
                    Stage {activeStage.chapterNumber} of {journey.chapters.length}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F4FF]">
                    {activeStage.title}
                  </h2>
                </div>

                {progress.completedChapterIds.includes(activeStage.id) && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#50C6E8]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Stage Completed
                  </span>
                )}
              </div>

              {/* Immersive Visual & Interactive Stage Element */}
              <JourneyStageVisual
                journey={journey}
                stage={activeStage}
                isPaused={isPaused}
              />

              {/* Narrative Introduction & Scientific Explanation */}
              <div className="space-y-5">
                <div>
                  <h3 className="font-mono text-xs font-medium text-[#A78BFA]">
                    Narrative Scene
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#F5F4FF]/92">
                    {activeStage.narrative}
                  </p>
                </div>

                <div className="border-t border-[#A5A7C4]/12 pt-5">
                  <h3 className="font-mono text-xs font-medium text-[#50C6E8]">
                    Scientific Explanation
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
                    {activeStage.scientificExplanation}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#A5A7C4]/14 bg-[#17182B] p-4">
                    <p className="text-xs font-semibold text-[#A78BFA]">
                      Key Takeaway
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4FF]/90">
                      {activeStage.keyTakeaway}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#A5A7C4]/14 bg-[#17182B] p-4">
                    <p className="text-xs font-semibold text-[#50C6E8]">
                      Observational Context
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4FF]/90">
                      {activeStage.scientificFact}
                    </p>
                    <p className="mt-2 text-[11px] text-[#A5A7C4]">
                      Source: {activeStage.sourceCitation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Contextual Actions: Ask Abyss AI + Explorer / Physics Lab */}
              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#A5A7C4]/12 pt-4">
                <button
                  type="button"
                  onClick={handleAskAbyssAI}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#6D4AFF]/50 bg-[#6D4AFF]/15 px-3.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#6D4AFF]/25 whitespace-nowrap"
                >
                  <MessageSquare
                    className="h-3.5 w-3.5 text-[#A78BFA]"
                    aria-hidden="true"
                  />
                  <span>Ask Abyss AI</span>
                </button>

                {activeStage.labLink && (
                  <Link
                    href={`/physics-lab?lab=${activeStage.labLink.labId}${
                      activeStage.labLink.presetId
                        ? `&preset=${activeStage.labLink.presetId}`
                        : ''
                    }`}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#A78BFA]/35 bg-[#17182B] px-3.5 text-xs font-medium text-[#A78BFA] transition-colors hover:border-[#A78BFA] hover:text-[#F5F4FF] whitespace-nowrap"
                  >
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeStage.labLink.label}</span>
                  </Link>
                )}

                {activeStage.sceneLink && (
                  <Link
                    href={`/explorer/${
                      activeStage.sceneLink.objectId === 'sgr-a-star'
                        ? 'sagittarius-a'
                        : activeStage.sceneLink.objectId === 'saturn-detail'
                          ? 'saturn'
                          : activeStage.sceneLink.objectId ?? 'sagittarius-a'
                    }`}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#50C6E8]/35 bg-[#17182B] px-3.5 text-xs font-medium text-[#50C6E8] transition-colors hover:border-[#50C6E8] hover:text-[#F5F4FF] whitespace-nowrap"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeStage.sceneLink.label}</span>
                  </Link>
                )}
              </div>

              {/* Quick Stage Checkpoint with Per-Option Feedback */}
              <div className="rounded-xl border border-[#A5A7C4]/18 bg-[#090B1B] p-5">
                <p className="font-mono text-xs font-medium text-[#E5A952]">
                  Stage Concept Check
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#F5F4FF]">
                  {activeStage.checkpoint.question}
                </p>

                <div className="mt-3.5 space-y-2">
                  {activeStage.checkpoint.options.map((opt, idx) => {
                    const isPicked = stageCheckpointAnswer === idx;
                    const isAnswered = stageCheckpointAnswer !== undefined;
                    const isRight = idx === activeStage.checkpoint.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setCheckpointSelections((prev) => ({
                            ...prev,
                            [activeStage.id]: idx,
                          }));
                          completeChapter(activeStage.id);
                        }}
                        className={cn(
                          'flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-xs leading-relaxed transition-colors',
                          !isAnswered
                            ? 'border-[#A5A7C4]/20 bg-[#17182B] text-[#F5F4FF] hover:border-[#6D4AFF]'
                            : isRight
                              ? 'border-[#50C6E8] bg-[#50C6E8]/15 text-[#F5F4FF]'
                              : isPicked
                                ? 'border-rose-400/70 bg-rose-500/12 text-rose-100'
                                : 'border-[#A5A7C4]/10 bg-[#101329] text-[#A5A7C4]'
                        )}
                      >
                        <span>{opt}</span>
                        {isAnswered && isRight && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#50C6E8]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {stageCheckpointAnswer !== undefined && (
                  <div className="mt-3.5 rounded-lg border border-[#A5A7C4]/16 bg-[#101329] p-3.5 text-xs leading-relaxed">
                    <p
                      className={cn(
                        'font-semibold',
                        stageCheckpointAnswer === activeStage.checkpoint.correctIndex
                          ? 'text-[#50C6E8]'
                          : 'text-[#E5A952]'
                      )}
                    >
                      {stageCheckpointAnswer === activeStage.checkpoint.correctIndex
                        ? 'Correct — stage recorded in your progress.'
                        : 'Here is why that option is incorrect:'}
                    </p>
                    <p className="mt-1 text-[#F5F4FF]/90">
                      {activeStage.checkpoint.optionFeedback?.[stageCheckpointAnswer] ??
                        activeStage.checkpoint.explanation}
                    </p>
                    {stageCheckpointAnswer !== activeStage.checkpoint.correctIndex && (
                      <p className="mt-2 border-t border-[#A5A7C4]/12 pt-2 text-[#A5A7C4]">
                        <strong className="text-[#50C6E8]">Key physics: </strong>
                        {activeStage.checkpoint.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Previous & Continue Journey Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/14 pt-4">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => navigateToStep(Math.max(0, stepIndex - 1))}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-4 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous Stage</span>
                </button>

                <button
                  type="button"
                  onClick={handleContinueJourney}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6D4AFF] px-5 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE] whitespace-nowrap"
                >
                  <span>
                    {stepIndex < journey.chapters.length - 1
                      ? 'Continue Journey'
                      : 'Complete & Take Journey Quiz'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            /* Final End-of-Journey Quiz & Completion Summary */
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A5A7C4]/14 pb-4">
                <div>
                  <p className="font-mono text-xs text-[#E5A952]">
                    Expedition Assessment · {journey.title}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F4FF]">
                    Journey Knowledge Quiz
                  </h2>
                  <p className="mt-1.5 text-sm text-[#A5A7C4]">
                    Verify your understanding of the core astrophysics explored across
                    all {journey.chapters.length} stages.
                  </p>
                </div>

                {isJourneyDone && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#50C6E8]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Journey Completed
                  </span>
                )}
              </div>

              <QuizWidget
                quizId={journeyQuizKey}
                title={`${journey.title} — Final Check`}
                subtitle="Select an answer for each question to see immediate explanations for both right and wrong choices."
                questions={journey.quiz}
                existingRecord={progress.quizRecords[journeyQuizKey]}
                onComplete={(score, total) => {
                  if (completedStagesInJourney >= journey.chapters.length) {
                    completeJourney(journey.id);
                  }
                  recordQuiz(journeyQuizKey, score, total, {
                    kind: 'journey',
                    title: journey.title,
                  });
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/14 pt-4">
                <button
                  type="button"
                  onClick={() => navigateToStep(journey.chapters.length - 1)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-4 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Stage {journey.chapters.length}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAskAbyssAI}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-4 text-xs font-medium text-[#F5F4FF] hover:border-[#6D4AFF] whitespace-nowrap"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                    <span>Ask Abyss AI</span>
                  </button>
                  <Link
                    href="/journeys"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6D4AFF] px-4 text-xs font-medium text-[#F5F4FF] hover:bg-[#5B38EE] whitespace-nowrap"
                  >
                    <span>Return to Journey Catalogue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
