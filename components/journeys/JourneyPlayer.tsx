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
      <div className="abyss-card relative space-y-4 overflow-hidden rounded-[26px] p-4 sm:p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/14 blur-[90px]"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
              <span className="text-[#50C6E8]">{journey.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{journey.durationLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {completedStagesInJourney} / {journey.chapters.length} stages completed
              </span>
            </div>
            <h1 className="abyss-hero-title mt-2 text-[clamp(1.5rem,2.6vw,2rem)] text-[#F5F4FF]">
              {journey.title}
            </h1>
          </div>

          {/* Player Actions: Stage Overview, Pause/Resume, Exit */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDesktopOverviewOpen((v) => !v)}
              aria-expanded={desktopOverviewOpen}
              className="abyss-neumo abyss-neumo-hover hidden h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-medium whitespace-nowrap text-[#F5F4FF] lg:inline-flex"
            >
              <ListOrdered className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>{desktopOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOverviewOpen((v) => !v)}
              aria-expanded={mobileOverviewOpen}
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-medium whitespace-nowrap text-[#F5F4FF] lg:hidden"
            >
              <ListOrdered className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>{mobileOverviewOpen ? 'Hide Overview' : 'Stage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-all whitespace-nowrap',
                isPaused
                  ? 'border border-[#50C6E8]/50 bg-[#50C6E8]/15 text-[#50C6E8] shadow-[inset_0_2px_6px_rgba(3,5,14,0.45)]'
                  : 'abyss-neumo abyss-neumo-hover text-[#F5F4FF]'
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
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-medium whitespace-nowrap text-[#A5A7C4] hover:text-[#F5F4FF]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Continuous Stage Progress Bar */}
        <div className="relative space-y-2">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#A5A7C4] tabular-nums">
            <span>
              {isQuizStep
                ? 'Final Step · Journey Quiz'
                : `Stage ${activeStage?.chapterNumber ?? 1} of ${journey.chapters.length}: ${activeStage?.title ?? ''}`}
            </span>
            <span>{journeyProgressPct}% progress</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#090B1B] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] shadow-[0_0_14px_rgba(109,74,255,0.65)] transition-all duration-500"
              style={{ width: `${Math.max(8, journeyProgressPct)}%` }}
            />
          </div>
        </div>

        {/* Paused Banner */}
        {isPaused && (
          <div
            role="status"
            data-testid="journey-paused-banner"
            className="abyss-glass-flat relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[#E5A952]/35 bg-[#E5A952]/10 px-4 py-3 text-xs"
          >
            <p className="text-[#F5F4FF]">
              <strong className="text-[#E5A952]">Journey Paused.</strong> Your
              current stage is saved locally so you can pick up right here later.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="abyss-liquid rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#F5F4FF]"
              >
                Resume Journey
              </button>
              <button
                type="button"
                onClick={handleExitJourney}
                className="abyss-neumo abyss-neumo-hover rounded-xl px-3.5 py-2 text-xs text-[#A5A7C4] whitespace-nowrap hover:text-[#F5F4FF]"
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
              'abyss-card space-y-4 rounded-[26px] p-5 lg:col-span-4 lg:sticky lg:top-20',
              mobileOverviewOpen ? 'block' : 'hidden',
              desktopOverviewOpen ? 'lg:block' : 'lg:hidden'
            )}
          >
            <div>
              <p className="abyss-eyebrow">Expedition Roadmap</p>
              <h2 className="mt-2.5 font-display text-lg font-semibold tracking-[-0.015em] text-[#F5F4FF]">
                Stage Overview
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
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
                        'flex w-full items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200',
                        isCurrent
                          ? 'border-[#A78BFA]/45 bg-[#6D4AFF]/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                          : 'border-transparent bg-[#090B1B]/45 hover:border-[#A78BFA]/25 hover:bg-[#17182B]/70'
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
                    'flex w-full items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200',
                    isQuizStep
                      ? 'border-[#E5A952]/45 bg-[#E5A952]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'border-transparent bg-[#090B1B]/45 hover:border-[#E5A952]/30 hover:bg-[#17182B]/70'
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
            'abyss-glass-flat space-y-6 rounded-[26px] p-5 sm:p-6',
            desktopOverviewOpen ? 'lg:col-span-8' : 'lg:col-span-12'
          )}
        >
          {activeStage ? (
            <>
              {/* Stage Heading */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A5A7C4]/12 pb-5">
                <div>
                  <p className="abyss-eyebrow">
                    Stage {activeStage.chapterNumber} of {journey.chapters.length}
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                    {activeStage.title}
                  </h2>
                </div>

                {progress.completedChapterIds.includes(activeStage.id) && (
                  <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#50C6E8]">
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
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#A78BFA] uppercase">
                    Narrative Scene
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#F5F4FF]/92">
                    {activeStage.narrative}
                  </p>
                </div>

                <div className="border-t border-[#A5A7C4]/12 pt-5">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#50C6E8] uppercase">
                    Scientific Explanation
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A5A7C4]">
                    {activeStage.scientificExplanation}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="abyss-neumo-inset rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#A78BFA]">
                      Key Takeaway
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4FF]/90">
                      {activeStage.keyTakeaway}
                    </p>
                  </div>
                  <div className="abyss-neumo-inset rounded-2xl p-4">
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
              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#A5A7C4]/12 pt-5">
                <button
                  type="button"
                  onClick={handleAskAbyssAI}
                  className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap text-[#F5F4FF]"
                >
                  <MessageSquare
                    className="h-3.5 w-3.5 text-[#F5F4FF]"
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
                    className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-medium whitespace-nowrap text-[#C4B5FD] hover:text-[#F5F4FF]"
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
                    className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-medium whitespace-nowrap text-[#7FD8F0] hover:text-[#F5F4FF]"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeStage.sceneLink.label}</span>
                  </Link>
                )}
              </div>

              {/* Quick Stage Checkpoint with Per-Option Feedback */}
              <div className="abyss-neumo-inset rounded-[22px] p-5">
                <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#E5A952] uppercase">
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
                          'flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-xs leading-relaxed transition-all duration-200',
                          !isAnswered
                            ? 'abyss-neumo abyss-neumo-hover text-[#F5F4FF]'
                            : isRight
                              ? 'border-[#50C6E8]/60 bg-[#50C6E8]/15 text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                              : isPicked
                                ? 'border-rose-400/70 bg-rose-500/12 text-rose-100'
                                : 'border-[#A5A7C4]/10 bg-[#101329]/70 text-[#A5A7C4]'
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
                  <div className="mt-3.5 rounded-2xl border border-[#A5A7C4]/14 bg-[#101329]/75 p-3.5 text-xs leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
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
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-5">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => navigateToStep(Math.max(0, stepIndex - 1))}
                  className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-medium whitespace-nowrap text-[#F5F4FF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous Stage</span>
                </button>

                <button
                  type="button"
                  onClick={handleContinueJourney}
                  className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-semibold whitespace-nowrap text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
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
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A5A7C4]/12 pb-5">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em] text-[#E5A952] uppercase">
                    Expedition Assessment · {journey.title}
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                    Journey Knowledge Quiz
                  </h2>
                  <p className="mt-2 text-sm text-[#A5A7C4]">
                    Verify your understanding of the core astrophysics explored across
                    all {journey.chapters.length} stages.
                  </p>
                </div>

                {isJourneyDone && (
                  <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#50C6E8]">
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

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-5">
                <button
                  type="button"
                  onClick={() => navigateToStep(journey.chapters.length - 1)}
                  className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Stage {journey.chapters.length}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAskAbyssAI}
                    className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                    <span>Ask Abyss AI</span>
                  </button>
                  <Link
                    href="/journeys"
                    className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap text-[#F5F4FF]"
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
