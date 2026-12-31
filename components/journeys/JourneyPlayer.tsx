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
    'abyss-card min-w-0 space-y-4 rounded-[4px] p-5 lg:sticky lg:top-36 lg:col-span-4',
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
      <header className="abyss-card relative overflow-hidden rounded-[4px] p-5 sm:p-6 lg:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-16 h-64 w-64 rounded-full bg-[#e3a64b]/16 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#62c7d6]/10 blur-[90px]"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#96a1aa]">
              <span className="inline-flex items-center gap-1.5 text-[#8ad6e2]">
                <Route className="h-3.5 w-3.5" aria-hidden="true" />
                Journey Mode
              </span>
              <span aria-hidden="true" className="text-[#96a1aa]/45">
                ·
              </span>
              <span className="text-[#e3a64b]">{journey.difficulty}</span>
              <span aria-hidden="true" className="text-[#96a1aa]/45">
                ·
              </span>
              <span>{journey.durationLabel}</span>
              <span aria-hidden="true" className="text-[#96a1aa]/45">
                ·
              </span>
              <span className="tabular-nums">
                {completedStagesInJourney} / {journey.chapters.length} stages completed
              </span>
            </div>
            <h1 className="abyss-hero-title mt-3 text-[clamp(1.6rem,3vw,2.35rem)] text-[#f1e9d8]">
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
              className="abyss-neumo abyss-neumo-hover hidden h-9 shrink-0 items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8] lg:inline-flex"
            >
              <ListOrdered className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              <span>{desktopOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOverviewOpen((v) => !v)}
              aria-expanded={mobileOverviewOpen}
              aria-controls="journey-stage-overview"
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8] lg:hidden"
            >
              <ListOrdered className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              <span>{mobileOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium transition-all whitespace-nowrap',
                isPaused
                  ? 'border border-[#62c7d6]/50 bg-[#62c7d6]/15 text-[#62c7d6] shadow-[inset_0_2px_6px_rgba(5,_8,_11,0.45)]'
                  : 'abyss-neumo abyss-neumo-hover text-[#f1e9d8]'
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
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#96a1aa] hover:text-[#f1e9d8]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Continuous Stage Progress Bar */}
        <div className="relative mt-5 space-y-2">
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
            className="h-2 w-full overflow-hidden rounded-full bg-[#0b0f14] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#e3a64b] via-[#e3a64b] to-[#62c7d6] shadow-[0_0_14px_rgba(227,_166,_75,0.65)] transition-all duration-500"
              style={{ width: `${Math.max(8, journeyProgressPct)}%` }}
            />
          </div>
        </div>

        {/* Paused Banner */}
        {isPaused && (
          <div
            role="status"
            data-testid="journey-paused-banner"
            className="abyss-glass-flat relative mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border-[#e3a64b]/35 bg-[#e3a64b]/10 px-4 py-3 text-xs"
          >
            <p className="text-[#f1e9d8]">
              <strong className="text-[#e3a64b]">Journey Paused.</strong> Your
              current stage is saved locally so you can pick up right here later.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="abyss-liquid rounded-[4px] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#f1e9d8]"
              >
                Resume Journey
              </button>
              <button
                type="button"
                onClick={handleExitJourney}
                className="abyss-neumo abyss-neumo-hover rounded-[4px] px-3.5 py-2 text-xs text-[#96a1aa] whitespace-nowrap hover:text-[#f1e9d8]"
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
        className="abyss-glass-strong relative rounded-[6px] p-2 md:sticky md:top-16 md:z-10"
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
                className="flex w-[168px] shrink-0 sm:w-auto sm:min-w-0 sm:flex-1"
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
                    'group/tl flex min-h-[46px] w-full min-w-0 items-center gap-2.5 rounded-[4px] border px-2.5 py-1.5 text-left transition-all duration-200',
                    isCurrent
                      ? 'border-[#e3a64b]/50 bg-[#e3a64b]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_26px_-18px_rgba(227,_166,_75,0.85)]'
                      : isCompleted
                        ? 'border-[#62c7d6]/25 bg-[#62c7d6]/[0.06] hover:border-[#62c7d6]/45'
                        : 'border-transparent bg-[#0b0f14]/45 hover:border-[#e3a64b]/25 hover:bg-[#151c24]/70'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] font-mono text-[11px] font-semibold tabular-nums transition-colors',
                      isCurrent
                        ? 'bg-[#e3a64b]/35 text-[#f1e9d8]'
                        : isCompleted
                          ? 'bg-[#62c7d6]/15 text-[#62c7d6]'
                          : 'bg-[#0f151b] text-[#96a1aa]'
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
                        'block truncate text-[11px] font-medium',
                        isCurrent ? 'text-[#f1e9d8]' : 'text-[#c9c6b8]'
                      )}
                    >
                      {ch.title}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[9.5px] text-[#96a1aa]/80">
                      {isCompleted ? 'Completed' : isCurrent ? 'In progress' : 'Stage'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          <li className="flex w-[168px] shrink-0 sm:w-auto sm:min-w-0 sm:flex-1">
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
                'flex min-h-[46px] w-full min-w-0 items-center gap-2.5 rounded-[4px] border px-2.5 py-1.5 text-left transition-all duration-200',
                isQuizStep
                  ? 'border-[#e3a64b]/45 bg-[#e3a64b]/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'border-transparent bg-[#0b0f14]/45 hover:border-[#e3a64b]/30 hover:bg-[#151c24]/70'
              )}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] bg-[#e3a64b]/12 font-mono text-[10px] font-semibold text-[#e3a64b]">
                QZ
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-medium text-[#c9c6b8]">
                  Journey Quiz
                </span>
                <span className="mt-0.5 block truncate font-mono text-[9.5px] text-[#96a1aa]/80 tabular-nums">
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
              <p className="abyss-eyebrow">Expedition Roadmap</p>
              <h2 className="mt-2.5 font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8]">
                Stage Overview
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#96a1aa]">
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
                      aria-current={isCurrent ? 'step' : undefined}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-[6px] border px-3.5 py-2.5 text-left transition-all duration-200',
                        isCurrent
                          ? 'border-[#e3a64b]/45 bg-[#e3a64b]/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                          : 'border-transparent bg-[#0b0f14]/45 hover:border-[#e3a64b]/25 hover:bg-[#151c24]/70'
                      )}
                    >
                      <span className="mt-0.5 font-mono text-xs text-[#62c7d6] tabular-nums">
                        {String(ch.chapterNumber).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#f1e9d8]">
                          {ch.title}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-[#96a1aa]">
                          {ch.coordinateLabel}
                        </p>
                      </div>
                      {isCompleted && (
                        <CheckCircle2
                          aria-label="Stage completed"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#62c7d6]"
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
                    'flex w-full items-start gap-3 rounded-[6px] border px-3.5 py-2.5 text-left transition-all duration-200',
                    isQuizStep
                      ? 'border-[#e3a64b]/45 bg-[#e3a64b]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'border-transparent bg-[#0b0f14]/45 hover:border-[#e3a64b]/30 hover:bg-[#151c24]/70'
                  )}
                >
                  <span className="mt-0.5 font-mono text-xs text-[#e3a64b]">QZ</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#f1e9d8]">
                      Journey Knowledge Quiz
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#96a1aa] tabular-nums">
                      {journey.quiz.length} questions · Instant feedback
                    </p>
                  </div>
                  {quizRecord && (
                    <span className="font-mono text-[11px] text-[#62c7d6] tabular-nums">
                      {quizRecord.bestScore}/{quizRecord.totalQuestions}
                    </span>
                  )}
                </button>
              </li>
            </ol>

            {/* Learning Objectives */}
            <div className="border-t border-[#96a1aa]/12 pt-4">
              <p className="text-xs font-semibold text-[#f1e9d8]">
                Learning Objectives
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#96a1aa]">
                {journey.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e3a64b]"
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
            'abyss-glass-flat min-w-0 space-y-6 rounded-[4px] p-4 sm:p-6 lg:p-7',
            desktopOverviewOpen ? 'lg:col-span-8' : 'lg:col-span-12'
          )}
        >
          {activeStage ? (
            <>
              {/* Stage Heading (the cinematic scene carries the visible title) */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-1 sm:px-0">
                <h2 className="abyss-eyebrow !text-[10px]">
                  Stage {activeStage.chapterNumber} of {journey.chapters.length}
                  <span className="sr-only">: {activeStage.title}</span>
                </h2>

                {activeStageCompleted && (
                  <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#62c7d6]">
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
              <div className="grid grid-cols-1 gap-5 pt-1 lg:grid-cols-12">
                <div className="relative min-w-0 lg:col-span-7">
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-0 h-[calc(100%-0.75rem)] w-px bg-gradient-to-b from-[#e3a64b]/60 via-[#e3a64b]/15 to-transparent"
                  />
                  <div className="pl-4 sm:pl-5">
                    <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#e3a64b] uppercase">
                      Narrative Scene
                    </h3>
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

                <div className="abyss-neumo-inset min-w-0 rounded-[4px] p-4 sm:p-5 lg:col-span-5">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#62c7d6] uppercase">
                    Scientific Explanation
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#c9c6b8]">
                    {activeStage.scientificExplanation}
                  </p>
                </div>
              </div>

              {/* Key Takeaway & Observational Context */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="abyss-neumo-inset min-w-0 rounded-[6px] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#e3a64b]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Key Takeaway
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#f1e9d8]/90">
                    {activeStage.keyTakeaway}
                  </p>
                </div>
                <div className="abyss-neumo-inset min-w-0 rounded-[6px] p-4">
                  <p className="text-xs font-semibold text-[#62c7d6]">
                    Observational Context
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#f1e9d8]/90">
                    {activeStage.scientificFact}
                  </p>
                  <p className="mt-2 text-[11px] text-[#96a1aa]">
                    Source: {activeStage.sourceCitation}
                  </p>
                </div>
              </div>

              {/* Contextual Actions: Ask Abyss AI + Explorer / Physics Lab */}
              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#96a1aa]/12 pt-5">
                <button
                  type="button"
                  onClick={handleAskAbyssAI}
                  className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-[4px] px-3.5 text-xs font-semibold whitespace-nowrap text-[#f1e9d8]"
                >
                  <MessageSquare
                    className="h-3.5 w-3.5 text-[#f1e9d8]"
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
                    className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-[4px] px-3.5 text-xs font-medium whitespace-nowrap text-[#e8be7e] hover:text-[#f1e9d8]"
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
                    className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-[4px] px-3.5 text-xs font-medium whitespace-nowrap text-[#8ad6e2] hover:text-[#f1e9d8]"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeStage.sceneLink.label}</span>
                  </Link>
                )}
              </div>

              {/* Quick Stage Checkpoint with Per-Option Feedback */}
              <div className="abyss-neumo-inset rounded-[4px] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#e3a64b] uppercase">
                    Stage Concept Check
                  </p>
                  <span className="font-mono text-[10px] text-[#96a1aa]">
                    Selecting an answer records this stage
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#f1e9d8]">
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
                          'flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[4px] border px-4 py-2.5 text-left text-xs leading-relaxed transition-all duration-200',
                          !isAnswered
                            ? 'abyss-neumo abyss-neumo-hover text-[#f1e9d8]'
                            : isRight
                              ? 'border-[#62c7d6]/60 bg-[#62c7d6]/15 text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                              : isPicked
                                ? 'border-rose-400/70 bg-rose-500/12 text-rose-100'
                                : 'border-[#96a1aa]/10 bg-[#11171e]/70 text-[#96a1aa]'
                        )}
                      >
                        <span>{opt}</span>
                        {isAnswered && isRight && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#62c7d6]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {stageCheckpointAnswer !== undefined && (
                  <div className="mt-3.5 rounded-[6px] border border-[#96a1aa]/14 bg-[#11171e]/75 p-3.5 text-xs leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                    <p
                      className={cn(
                        'font-semibold',
                        stageCheckpointAnswer === activeStage.checkpoint.correctIndex
                          ? 'text-[#62c7d6]'
                          : 'text-[#e3a64b]'
                      )}
                    >
                      {stageCheckpointAnswer === activeStage.checkpoint.correctIndex
                        ? 'Correct — stage recorded in your progress.'
                        : 'Here is why that option is incorrect:'}
                    </p>
                    <p className="mt-1 text-[#f1e9d8]/90">
                      {activeStage.checkpoint.optionFeedback?.[stageCheckpointAnswer] ??
                        activeStage.checkpoint.explanation}
                    </p>
                    {stageCheckpointAnswer !== activeStage.checkpoint.correctIndex && (
                      <p className="mt-2 border-t border-[#96a1aa]/12 pt-2 text-[#96a1aa]">
                        <strong className="text-[#62c7d6]">Key physics: </strong>
                        {activeStage.checkpoint.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Previous & Continue Journey Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#96a1aa]/12 pt-5">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => navigateToStep(Math.max(0, stepIndex - 1))}
                  className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-medium whitespace-nowrap text-[#f1e9d8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous Stage</span>
                </button>

                <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
                  <span className="hidden font-mono text-[10px] text-[#96a1aa] sm:inline">
                    {nextStage
                      ? `Next: Stage ${nextStage.chapterNumber} · ${nextStage.title}`
                      : `Next: ${journey.quiz.length}-question journey quiz`}
                  </span>
                  <button
                    type="button"
                    onClick={handleContinueJourney}
                    className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-[4px] px-5 text-xs font-semibold whitespace-nowrap text-[#f1e9d8] transition-transform duration-200 hover:-translate-y-0.5"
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
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#96a1aa]/12 pb-5">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em] text-[#e3a64b] uppercase">
                    Expedition Assessment · {journey.title}
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#f1e9d8]">
                    Journey Knowledge Quiz
                  </h2>
                  <p className="mt-2 text-sm text-[#96a1aa]">
                    Verify your understanding of the core astrophysics explored across
                    all {journey.chapters.length} stages.
                  </p>
                </div>

                {isJourneyDone && (
                  <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#62c7d6]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Journey Completed
                  </span>
                )}
              </div>

              {/* Completion Summary Strip (real progress data) */}
              <div className="abyss-neumo-inset grid grid-cols-1 gap-4 rounded-[6px] p-4 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                    Stages logged
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                    {completedStagesInJourney} / {journey.chapters.length}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                    Quiz questions
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                    {journey.quiz.length}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                    Best recorded score
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#62c7d6] tabular-nums">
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

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#96a1aa]/12 pt-5">
                <button
                  type="button"
                  onClick={() => navigateToStep(journey.chapters.length - 1)}
                  className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Stage {journey.chapters.length}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAskAbyssAI}
                    className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                    <span>Ask Abyss AI</span>
                  </button>
                  <Link
                    href="/journeys"
                    className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-semibold whitespace-nowrap text-[#f1e9d8]"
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
