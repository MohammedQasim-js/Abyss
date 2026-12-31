'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  ListOrdered,
  LogOut,
  MessageSquare,
  Pause,
  Play,
  Route,
} from 'lucide-react';
import JourneyStageVisual from '@/components/journeys/JourneyStageVisual';
import NarrationAudioPlayer from '@/components/journeys/NarrationAudioPlayer';
import QuizWidget from '@/components/learning/QuizWidget';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import { getJourneyNarrationSources } from '@/lib/audio/narration-source';
import { getExplorerObjectBySlug } from '@/lib/data/explorer-objects';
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
  const reducedMotion = useAbyssMotionPreference();
  const initialStageIdx =
    savedResume &&
    savedResume.currentStageIndex >= 0 &&
    savedResume.currentStageIndex < journey.chapters.length
      ? savedResume.currentStageIndex
      : 0;

  // Step index: 0..chapters.length-1 are stages; chapters.length is the Final Journey Quiz
  const [stepIndex, setStepIndex] = React.useState<number>(initialStageIdx);
  const [isPaused, setIsPaused] = React.useState<boolean>(false);
  const [desktopOverviewOpen, setDesktopOverviewOpen] = React.useState<boolean>(false);
  const [mobileOverviewOpen, setMobileOverviewOpen] = React.useState<boolean>(false);
  const [checkpointSelections, setCheckpointSelections] = React.useState<
    Record<string, number>
  >({});
  const timelineRef = React.useRef<HTMLOListElement>(null);
  const timelineButtonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  // Keep the active stage visible in the mobile horizontal timeline without
  // touching vertical page scroll.
  React.useEffect(() => {
    const list = timelineRef.current;
    const activeButton = timelineButtonRefs.current[stepIndex];
    if (!list || !activeButton) return;
    if (list.scrollWidth <= list.clientWidth + 1) return;
    const targetLeft =
      activeButton.offsetLeft - (list.clientWidth - activeButton.offsetWidth) / 2;
    list.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [stepIndex, reducedMotion]);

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
  const quizRecord = progress.quizRecords[journeyQuizKey];

  const navigateToStep = (nextIdx: number) => {
    hasSteppedRef.current = true;
    setIsPaused(false);
    setMobileOverviewOpen(false);
    setStepIndex(nextIdx);
    const stageIdxToSave = Math.min(nextIdx, journey.chapters.length - 1);
    saveJourneyStage(journey.id, stageIdxToSave, false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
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
  const activeStageCompleted = activeStage
    ? progress.completedChapterIds.includes(activeStage.id)
    : false;
  const nextStage =
    stepIndex < journey.chapters.length - 1 ? journey.chapters[stepIndex + 1] : null;
  const overviewVisible = desktopOverviewOpen || mobileOverviewOpen;
  const overviewClassName = cn(
    'atlas-panel min-w-0 space-y-4 p-5 lg:sticky lg:top-36 lg:col-span-4',
    desktopOverviewOpen && mobileOverviewOpen
      ? 'block'
      : desktopOverviewOpen
        ? 'hidden lg:block'
        : mobileOverviewOpen
          ? 'block lg:hidden'
          : 'hidden'
  );

  return (
    <section
      data-testid="journey-player"
      data-journey-id={journey.id}
      data-stage-index={stepIndex}
      aria-label={`${journey.title} Journey Player`}
      className="relative isolate mx-auto max-w-[1360px] min-w-0 space-y-5 px-4 py-6 pb-28 sm:px-6 lg:space-y-6 lg:px-8 lg:py-8 lg:pb-10"
    >
      {/* Player Header: Title, Actions & Progress */}
      <header className="atlas-panel relative overflow-hidden p-5 sm:p-6 lg:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#96a1aa]">
              <span className="inline-flex items-center gap-1.5 text-[#8ad6e2]">
                <Route className="h-3.5 w-3.5" aria-hidden="true" />
                Journey Mode
              </span>
              <span aria-hidden="true" className="text-[#96a1aa]/60">
                ·
              </span>
              <span className="text-[#e3a64b]">{journey.difficulty}</span>
              <span aria-hidden="true" className="text-[#96a1aa]/60">
                ·
              </span>
              <span>{journey.durationLabel}</span>
              <span aria-hidden="true" className="text-[#96a1aa]/60">
                ·
              </span>
              <span className="tabular-nums">
                {completedStagesInJourney} / {journey.chapters.length} stages completed
              </span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.02] font-normal tracking-[-0.02em] text-[#f1e9d8]">
              {journey.title}
            </h1>
          </div>

          {/* Player Actions: Stage Overview, Pause/Resume, Exit */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDesktopOverviewOpen((v) => !v)}
              aria-expanded={desktopOverviewOpen}
              aria-controls="journey-stage-overview"
              className="atlas-chip hidden !min-h-9 lg:inline-flex"
            >
              <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{desktopOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOverviewOpen((v) => !v)}
              aria-expanded={mobileOverviewOpen}
              aria-controls="journey-stage-overview"
              className="atlas-chip !min-h-9 lg:hidden"
            >
              <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mobileOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              className={cn(
                'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[2px] border px-3 text-xs font-medium whitespace-nowrap transition-colors',
                isPaused
                  ? 'border-[#62c7d6]/50 bg-[#62c7d6]/10 text-[#8ad6e2]'
                  : 'border-[#f1e9d8]/16 bg-transparent text-[#f1e9d8] hover:border-[#f1e9d8]/35'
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
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[2px] border border-transparent px-3 text-xs font-medium whitespace-nowrap text-[#96a1aa] transition-colors hover:border-[#f1e9d8]/16 hover:text-[#f1e9d8]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Continuous Stage Progress Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] text-[#96a1aa] tabular-nums">
            <span className="text-[#c9c6b8]">
              {isQuizStep
                ? 'Final Step · Journey Quiz'
                : `Stage ${activeStage?.chapterNumber ?? 1} of ${journey.chapters.length}: ${activeStage?.title ?? ''}`}
            </span>
            <span className="text-[#8ad6e2]">{journeyProgressPct}% progress</span>
          </div>
          <div
            role="progressbar"
            aria-label="Journey completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={journeyProgressPct}
            className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#0b0f14] ring-1 ring-[#f1e9d8]/10 ring-inset"
          >
            <div
              className="h-full rounded-[2px] bg-[#e3a64b] transition-[width] duration-500"
              style={{ width: `${Math.max(8, journeyProgressPct)}%` }}
            />
          </div>
        </div>

        {/* Paused Banner */}
        {isPaused && (
          <div
            role="status"
            data-testid="journey-paused-banner"
            className="relative mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#e3a64b]/35 border-l-2 border-l-[#e3a64b] bg-[#e3a64b]/[0.08] px-4 py-3 text-xs"
          >
            <p className="text-[#f1e9d8]">
              <strong className="text-[#e3a64b]">Journey Paused.</strong> Your
              current stage is saved locally so you can pick up right here later.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="atlas-cta min-h-9 !px-3.5 !text-xs"
              >
                Resume Journey
              </button>
              <button
                type="button"
                onClick={handleExitJourney}
                className="atlas-cta atlas-cta-quiet min-h-9 !px-3.5 !text-xs"
              >
                Back to Catalogue
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Sticky Stage Timeline */}
      <nav
        aria-label="Journey stage timeline"
        className="relative rounded-[4px] border border-[#f1e9d8]/12 bg-[#0b1015] p-2 md:sticky md:top-16 md:z-10"
      >
        <ol
          ref={timelineRef}
          className="relative flex items-stretch gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]"
        >
          {journey.chapters.map((ch, idx) => {
            const isCurrent = stepIndex === idx;
            const isCompleted = progress.completedChapterIds.includes(ch.id);
            return (
              <li
                key={ch.id}
                className="flex w-[168px] shrink-0 lg:w-auto lg:min-w-0 lg:flex-1"
              >
                <button
                  type="button"
                  ref={(node) => {
                    timelineButtonRefs.current[idx] = node;
                  }}
                  onClick={() => navigateToStep(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  data-testid={`journey-timeline-stage-${idx}`}
                  title={ch.title}
                  className={cn(
                    'group/tl flex min-h-[48px] w-full min-w-0 items-center gap-2.5 rounded-[2px] border px-2.5 py-1.5 text-left transition-colors duration-200',
                    isCurrent
                      ? 'border-[#e3a64b]/55 bg-[#e3a64b]/[0.12]'
                      : isCompleted
                        ? 'border-[#62c7d6]/25 bg-[#62c7d6]/[0.05] hover:border-[#62c7d6]/45'
                        : 'border-transparent bg-transparent hover:border-[#f1e9d8]/16 hover:bg-[#f1e9d8]/[0.03]'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] font-mono text-[11px] font-semibold tabular-nums transition-colors',
                      isCurrent
                        ? 'bg-[#e3a64b]/25 text-[#f1e9d8]'
                        : isCompleted
                          ? 'bg-[#62c7d6]/12 text-[#8ad6e2]'
                          : 'bg-[#0b1015] text-[#96a1aa]'
                    )}
                  >
                    {isCompleted && !isCurrent ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      String(ch.chapterNumber).padStart(2, '0')
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block truncate text-xs font-medium',
                        isCurrent ? 'text-[#f1e9d8]' : 'text-[#c9c6b8]'
                      )}
                    >
                      {ch.title}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-[#96a1aa]">
                      {isCompleted ? 'Completed' : isCurrent ? 'In progress' : 'Stage'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          <li className="flex w-[168px] shrink-0 lg:w-auto lg:min-w-0 lg:flex-1">
            <button
              type="button"
              ref={(node) => {
                timelineButtonRefs.current[journey.chapters.length] = node;
              }}
              onClick={() => navigateToStep(journey.chapters.length)}
              aria-current={isQuizStep ? 'step' : undefined}
              data-testid="journey-timeline-quiz"
              title="Journey Knowledge Quiz"
              className={cn(
                'flex min-h-[48px] w-full min-w-0 items-center gap-2.5 rounded-[2px] border px-2.5 py-1.5 text-left transition-colors duration-200',
                isQuizStep
                  ? 'border-[#e3a64b]/55 bg-[#e3a64b]/[0.12]'
                  : 'border-transparent bg-transparent hover:border-[#f1e9d8]/16 hover:bg-[#f1e9d8]/[0.03]'
              )}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] bg-[#e3a64b]/12 font-mono text-[11px] font-semibold text-[#e3a64b]">
                QZ
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-[#c9c6b8]">
                  Journey Quiz
                </span>
                <span className="mt-0.5 block truncate font-mono text-[11px] text-[#96a1aa] tabular-nums">
                  {quizRecord
                    ? `Best ${quizRecord.bestScore}/${quizRecord.totalQuestions}`
                    : `${journey.quiz.length} questions`}
                </span>
              </span>
            </button>
          </li>
        </ol>
      </nav>

      {/* Main Layout: Optional Stage Overview + Active Stage Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {overviewVisible && (
          <aside
            id="journey-stage-overview"
            aria-label="Journey stage overview"
            className={overviewClassName}
          >
            <div>
              <p className="atlas-kicker !text-[#8ad6e2]">Expedition Roadmap</p>
              <h2 className="mt-2.5 font-display text-xl font-normal tracking-[-0.015em] text-[#f1e9d8]">
                Stage Overview
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#96a1aa]">
                Jump between any stage or complete them sequentially to unlock the
                journey quiz.
              </p>
            </div>

            <ol className="space-y-1.5">
              {journey.chapters.map((ch, idx) => {
                const isCurrent = stepIndex === idx;
                const isCompleted = progress.completedChapterIds.includes(ch.id);
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => navigateToStep(idx)}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-[2px] border px-3.5 py-2.5 text-left transition-colors duration-200',
                        isCurrent
                          ? 'border-[#e3a64b]/55 bg-[#e3a64b]/[0.12]'
                          : 'border-transparent bg-transparent hover:border-[#f1e9d8]/16 hover:bg-[#f1e9d8]/[0.03]'
                      )}
                    >
                      <span className="mt-0.5 font-mono text-[11px] text-[#8ad6e2] tabular-nums">
                        {String(ch.chapterNumber).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#f1e9d8]">{ch.title}</p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-[#96a1aa]">
                          {ch.coordinateLabel}
                        </p>
                      </div>
                      {isCompleted && (
                        <CheckCircle2
                          aria-label="Stage completed"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#8ad6e2]"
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
                  aria-current={isQuizStep ? 'step' : undefined}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-[2px] border px-3.5 py-2.5 text-left transition-colors duration-200',
                    isQuizStep
                      ? 'border-[#e3a64b]/55 bg-[#e3a64b]/[0.12]'
                      : 'border-transparent bg-transparent hover:border-[#f1e9d8]/16 hover:bg-[#f1e9d8]/[0.03]'
                  )}
                >
                  <span className="mt-0.5 font-mono text-[11px] text-[#e3a64b]">QZ</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#f1e9d8]">
                      Journey Knowledge Quiz
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#96a1aa] tabular-nums">
                      {journey.quiz.length} questions · Instant feedback
                    </p>
                  </div>
                  {quizRecord && (
                    <span className="font-mono text-[11px] text-[#8ad6e2] tabular-nums">
                      {quizRecord.bestScore}/{quizRecord.totalQuestions}
                    </span>
                  )}
                </button>
              </li>
            </ol>

            {/* Learning Objectives */}
            <div className="border-t border-[#f1e9d8]/10 pt-4">
              <p className="atlas-kicker">Learning Objectives</p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#96a1aa]">
                {journey.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#e3a64b]"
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
            'min-w-0 space-y-6 rounded-[4px] border border-[#f1e9d8]/12 bg-[#0b1015] p-4 sm:p-6 lg:p-7',
            desktopOverviewOpen ? 'lg:col-span-8' : 'lg:col-span-12'
          )}
        >
          {activeStage ? (
            <>
              {/* Stage Heading (the cinematic scene carries the visible title) */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-1 sm:px-0">
                <h2 className="atlas-kicker !text-[11px]">
                  Stage {activeStage.chapterNumber} of {journey.chapters.length}
                  <span className="sr-only">: {activeStage.title}</span>
                </h2>

                {activeStageCompleted && (
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#62c7d6]/35 bg-[#62c7d6]/[0.06] px-3 py-1 font-mono text-[11px] text-[#8ad6e2]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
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
              <div className="grid grid-cols-1 gap-5 pt-1 lg:grid-cols-12">
                <div className="relative min-w-0 lg:col-span-7">
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-0 h-[calc(100%-0.75rem)] w-px bg-[#e3a64b]/60"
                  />
                  <div className="pl-4 sm:pl-5">
                    <h3 className="atlas-kicker !text-[#e3a64b]">Narrative Scene</h3>
                    <p className="mt-3 text-[15px] leading-[1.8] text-[#f1e9d8]/92 sm:text-base">
                      {activeStage.narrative}
                    </p>
                    <NarrationAudioPlayer
                      journeyId={journey.id}
                      stageId={activeStage.id}
                      narrationText={activeStage.narrative}
                      sources={getJourneyNarrationSources(
                        journey.id,
                        activeStage.id
                      )}
                      paused={isPaused}
                    />
                  </div>
                </div>

                <div className="atlas-panel-soft min-w-0 p-4 sm:p-5 lg:col-span-5">
                  <h3 className="atlas-kicker !text-[#8ad6e2]">
                    Scientific Explanation
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#c9c6b8]">
                    {activeStage.scientificExplanation}
                  </p>
                </div>
              </div>

              {/* Key Takeaway & Observational Context */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="atlas-panel-soft min-w-0 border-l-2 border-l-[#e3a64b]/70 p-4">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.12em] text-[#e3a64b] uppercase">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Key Takeaway
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#f1e9d8]/90">
                    {activeStage.keyTakeaway}
                  </p>
                </div>
                <div className="atlas-panel-soft min-w-0 border-l-2 border-l-[#62c7d6]/70 p-4">
                  <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#8ad6e2] uppercase">
                    Observational Context
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#f1e9d8]/90">
                    {activeStage.scientificFact}
                  </p>
                  <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#96a1aa]">
                    Source: {activeStage.sourceCitation}
                  </p>
                </div>
              </div>

              {/* Contextual Actions: Ask Abyss AI + Explorer / Physics Lab */}
              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#f1e9d8]/10 pt-5">
                <button
                  type="button"
                  onClick={handleAskAbyssAI}
                  className="atlas-cta min-h-10 !px-3.5 !text-xs"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask Abyss AI</span>
                </button>

                {activeStage.labLink && (
                  <Link
                    href={`/physics-lab?lab=${activeStage.labLink.labId}${
                      activeStage.labLink.presetId
                        ? `&preset=${activeStage.labLink.presetId}`
                        : ''
                    }`}
                    className="atlas-cta atlas-cta-outline min-h-10 !px-3.5 !text-xs"
                  >
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeStage.labLink.label}</span>
                  </Link>
                )}

                {activeStage.sceneLink && (
                  <Link
                    href={`/explorer/${
                      getExplorerObjectBySlug(
                        activeStage.sceneLink.objectId ?? 'sagittarius-a'
                      )?.slug ?? 'sagittarius-a'
                    }`}
                    className="atlas-cta atlas-cta-outline min-h-10 !px-3.5 !text-xs"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeStage.sceneLink.label}</span>
                  </Link>
                )}
              </div>

              {/* Quick Stage Checkpoint with Per-Option Feedback */}
              <div className="atlas-panel-soft border-l-2 border-l-[#e3a64b]/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="atlas-kicker !text-[#e3a64b]">Stage Concept Check</p>
                  <span className="font-mono text-[11px] text-[#96a1aa]">
                    Selecting an answer records this stage
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#f1e9d8]">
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
                          'flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[2px] border px-4 py-2.5 text-left text-xs leading-relaxed transition-colors duration-200',
                          !isAnswered
                            ? 'border-[#f1e9d8]/14 bg-[#070b0f] text-[#f1e9d8] hover:border-[#8ad6e2]/45'
                            : isRight
                              ? 'border-[#62c7d6]/55 bg-[#62c7d6]/[0.08] text-[#f1e9d8]'
                              : isPicked
                                ? 'border-rose-400/60 bg-rose-500/[0.08] text-rose-100'
                                : 'border-[#f1e9d8]/8 bg-[#070b0f]/60 text-[#96a1aa]'
                        )}
                      >
                        <span>{opt}</span>
                        {isAnswered && isRight && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#8ad6e2]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {stageCheckpointAnswer !== undefined && (
                  <div className="mt-3.5 rounded-[2px] border border-[#f1e9d8]/12 bg-[#070b0f] p-3.5 text-xs leading-relaxed">
                    <p
                      className={cn(
                        'font-mono text-[11px] font-medium tracking-[0.08em] uppercase',
                        stageCheckpointAnswer === activeStage.checkpoint.correctIndex
                          ? 'text-[#8ad6e2]'
                          : 'text-[#e3a64b]'
                      )}
                    >
                      {stageCheckpointAnswer === activeStage.checkpoint.correctIndex
                        ? 'Correct — stage recorded in your progress.'
                        : 'Here is why that option is incorrect:'}
                    </p>
                    <p className="mt-1.5 text-[#f1e9d8]/90">
                      {activeStage.checkpoint.optionFeedback?.[stageCheckpointAnswer] ??
                        activeStage.checkpoint.explanation}
                    </p>
                    {stageCheckpointAnswer !== activeStage.checkpoint.correctIndex && (
                      <p className="mt-2 border-t border-[#f1e9d8]/10 pt-2 text-[#96a1aa]">
                        <strong className="text-[#8ad6e2]">Key physics: </strong>
                        {activeStage.checkpoint.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Previous & Continue Journey Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1e9d8]/10 pt-5">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => navigateToStep(Math.max(0, stepIndex - 1))}
                  className="atlas-cta atlas-cta-outline min-h-10 !px-4 !text-xs disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous Stage</span>
                </button>

                <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
                  <span className="hidden font-mono text-[11px] text-[#96a1aa] sm:inline">
                    {nextStage
                      ? `Next: Stage ${nextStage.chapterNumber} · ${nextStage.title}`
                      : `Next: ${journey.quiz.length}-question journey quiz`}
                  </span>
                  <button
                    type="button"
                    onClick={handleContinueJourney}
                    className="atlas-cta min-h-10 !px-5 !text-xs"
                  >
                    <span>
                      {stepIndex < journey.chapters.length - 1
                        ? 'Continue Journey'
                        : 'Complete & Take Journey Quiz'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Final End-of-Journey Quiz & Completion Summary */
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f1e9d8]/10 pb-5">
                <div>
                  <p className="atlas-kicker !text-[#e3a64b]">
                    Expedition Assessment · {journey.title}
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(1.7rem,2.8vw,2.3rem)] leading-[1.06] font-normal tracking-[-0.02em] text-[#f1e9d8]">
                    Journey Knowledge Quiz
                  </h2>
                  <p className="mt-2 text-sm text-[#96a1aa]">
                    Verify your understanding of the core astrophysics explored across
                    all {journey.chapters.length} stages.
                  </p>
                </div>

                {isJourneyDone && (
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#62c7d6]/35 bg-[#62c7d6]/[0.06] px-3 py-1 font-mono text-[11px] text-[#8ad6e2]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Journey Completed
                  </span>
                )}
              </div>

              {/* Completion Summary Strip (real progress data) */}
              <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[2px] border border-[#f1e9d8]/12 bg-[#f1e9d8]/10 sm:grid-cols-3">
                <div className="bg-[#0d1318] p-4">
                  <p className="atlas-kicker">Stages logged</p>
                  <p className="mt-1.5 font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                    {completedStagesInJourney} / {journey.chapters.length}
                  </p>
                </div>
                <div className="bg-[#0d1318] p-4">
                  <p className="atlas-kicker">Quiz questions</p>
                  <p className="mt-1.5 font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                    {journey.quiz.length}
                  </p>
                </div>
                <div className="bg-[#0d1318] p-4">
                  <p className="atlas-kicker">Best recorded score</p>
                  <p className="mt-1.5 font-mono text-lg font-semibold text-[#8ad6e2] tabular-nums">
                    {quizRecord
                      ? `${quizRecord.bestScore} / ${quizRecord.totalQuestions}`
                      : 'Not attempted yet'}
                  </p>
                </div>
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

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1e9d8]/10 pt-5">
                <button
                  type="button"
                  onClick={() => navigateToStep(journey.chapters.length - 1)}
                  className="atlas-cta atlas-cta-outline min-h-10 !px-4 !text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Stage {journey.chapters.length}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAskAbyssAI}
                    className="atlas-cta atlas-cta-outline min-h-10 !px-4 !text-xs"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                    <span>Ask Abyss AI</span>
                  </button>
                  <Link
                    href="/journeys"
                    className="atlas-cta min-h-10 !px-4 !text-xs"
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
