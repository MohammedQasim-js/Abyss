'use client';

import { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  MessageSquare,
} from 'lucide-react';
import outerGiantsImg from '@/src/assets/images/journey_outer_giants_1797083634814.jpg';
import eventHorizonImg from '@/src/assets/images/journey_event_horizon_1797083635566.jpg';
import exoplanetWorldsImg from '@/src/assets/images/journey_exoplanet_worlds_1797083636249.jpg';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import type {
  CompanionContextPayload,
  CosmicJourney,
  PhysicsLabId,
  SceneId,
} from '@/lib/types';

const JOURNEY_IMAGES: Record<CosmicJourney['imageKey'], StaticImageData> = {
  outer_giants: outerGiantsImg,
  event_horizon: eventHorizonImg,
  exoplanet_worlds: exoplanetWorldsImg,
};

interface JourneyModeViewProps {
  initialJourneyId?: string;
  completedChapterIds: string[];
  onCompleteChapter: (chapterId: string) => void;
  onOpenScene: (sceneId: SceneId, objectId?: string) => void;
  onOpenLab: (labId: PhysicsLabId, presetId?: string) => void;
  onAskCompanion: (ctx: CompanionContextPayload) => void;
}

export default function JourneyModeView({
  initialJourneyId,
  completedChapterIds,
  onCompleteChapter,
  onOpenScene,
  onOpenLab,
  onAskCompanion,
}: JourneyModeViewProps) {
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>(
    initialJourneyId && COSMIC_JOURNEYS.some((j) => j.id === initialJourneyId)
      ? initialJourneyId
      : COSMIC_JOURNEYS[0].id
  );
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const activeJourney =
    COSMIC_JOURNEYS.find((j) => j.id === selectedJourneyId) ?? COSMIC_JOURNEYS[0];
  const activeChapter =
    activeJourney.chapters[chapterIndex] ?? activeJourney.chapters[0];

  const chosenOption = selectedAnswers[activeChapter.id];
  const isAnswered = chosenOption !== undefined;
  const isCorrect = chosenOption === activeChapter.checkpoint.correctIndex;
  const isChapterComplete = completedChapterIds.includes(activeChapter.id);

  const handleSelectJourney = (journeyId: string) => {
    setSelectedJourneyId(journeyId);
    setChapterIndex(0);
  };

  const handleChooseOption = (optionIdx: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeChapter.id]: optionIdx,
    }));
    onCompleteChapter(activeChapter.id);
  };

  return (
    <section
      aria-label="Guided Cosmic Journeys"
      className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="border-b border-[#A5A7C4]/15 pb-6">
        <p className="font-mono text-xs text-[#50C6E8]">
          Guided Astronomical Expeditions
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#F5F4FF]">
          Journey Mode
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
          Follow structured, narrative expeditions through real cosmic environments.
          Inspect each milestone in the 3D Explorer, test its physics in the Lab, and verify your intuition.
        </p>
      </div>

      {/* Expedition Cards Selector */}
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
        {COSMIC_JOURNEYS.map((journey) => {
          const doneCount = journey.chapters.filter((ch) =>
            completedChapterIds.includes(ch.id)
          ).length;
          const isSelected = journey.id === activeJourney.id;
          return (
            <button
              key={journey.id}
              type="button"
              onClick={() => handleSelectJourney(journey.id)}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${
                isSelected
                  ? 'border-[#6D4AFF] bg-[#17182B]'
                  : 'border-[#A5A7C4]/15 bg-[#101329] hover:border-[#A5A7C4]/35'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#090B1B]">
                <Image
                  src={JOURNEY_IMAGES[journey.imageKey]}
                  alt={journey.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B1B]/90 via-[#090B1B]/20 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-[#A5A7C4]">
                  <span>{journey.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{journey.durationLabel}</span>
                </div>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-[#F5F4FF]">
                  {journey.title}
                </h2>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#A5A7C4]">
                  {journey.subtitle}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-3 text-xs">
                  <span className="font-mono text-[#50C6E8] tabular-nums">
                    {doneCount} / {journey.chapters.length} chapters
                  </span>
                  <span className="font-medium text-[#F5F4FF]">
                    {isSelected ? 'Active' : 'Open Expedition'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Chapter Stage */}
      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Chapter Roadmap Sidebar */}
        <aside className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5 lg:col-span-4">
          <h3 className="font-display text-sm font-semibold text-[#F5F4FF]">
            {activeJourney.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
            {activeJourney.overview}
          </p>

          <ol className="mt-5 space-y-2">
            {activeJourney.chapters.map((ch, idx) => {
              const current = idx === chapterIndex;
              const completed = completedChapterIds.includes(ch.id);
              return (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => setChapterIndex(idx)}
                    className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                      current
                        ? 'border-[#6D4AFF] bg-[#17182B]'
                        : 'border-transparent bg-[#090B1B]/50 hover:border-[#A5A7C4]/20'
                    }`}
                  >
                    <span className="mt-0.5 font-mono text-xs text-[#50C6E8] tabular-nums">
                      0{ch.chapterNumber}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#F5F4FF]">
                        {ch.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#A5A7C4]">
                        {ch.distanceFromEarth}
                      </p>
                    </div>
                    {completed && (
                      <CheckCircle2
                        aria-label="Completed"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Chapter Narrative, Cross-Module Links & Checkpoint */}
        <article className="space-y-6 rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A7C4]/15 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#50C6E8]">
                <span>Chapter {activeChapter.chapterNumber} of {activeJourney.chapters.length}</span>
                <span aria-hidden="true">·</span>
                <span>{activeChapter.coordinateLabel}</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#F5F4FF]">
                {activeChapter.title}
              </h2>
            </div>

            {isChapterComplete && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#50C6E8]">
                <CheckCircle2 className="h-4 w-4" />
                Completed
              </span>
            )}
          </div>

          <p className="text-[15px] leading-relaxed text-[#F5F4FF]/90">
            {activeChapter.narrative}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#A5A7C4]/15 bg-[#17182B] p-4">
              <p className="text-xs font-semibold text-[#A78BFA]">Core Physical Insight</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4FF]/90">
                {activeChapter.keyTakeaway}
              </p>
            </div>
            <div className="rounded-lg border border-[#A5A7C4]/15 bg-[#17182B] p-4">
              <p className="text-xs font-semibold text-[#50C6E8]">Measured Context</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4FF]/90">
                {activeChapter.scientificFact}
              </p>
              <p className="mt-2 text-[11px] text-[#A5A7C4]">
                Source: {activeChapter.sourceCitation}
              </p>
            </div>
          </div>

          {/* Direct Action Links to Explorer, Physics Lab & AI Companion */}
          <div className="flex flex-wrap items-center gap-2.5">
            {activeChapter.sceneLink && (
              <button
                type="button"
                onClick={() =>
                  onOpenScene(
                    activeChapter.sceneLink!.sceneId,
                    activeChapter.sceneLink!.objectId
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/12 px-3.5 py-2 text-xs font-medium text-[#50C6E8] transition-colors hover:bg-[#50C6E8]/20"
              >
                <Compass className="h-3.5 w-3.5" />
                {activeChapter.sceneLink.label}
              </button>
            )}
            {activeChapter.labLink && (
              <button
                type="button"
                onClick={() =>
                  onOpenLab(
                    activeChapter.labLink!.labId,
                    activeChapter.labLink!.presetId
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3.5 py-2 text-xs font-medium text-[#A78BFA] transition-colors hover:bg-[#A78BFA]/20"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {activeChapter.labLink.label}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onAskCompanion({
                  sourceModule: 'journeys',
                  title: `${activeJourney.title} — ${activeChapter.title}`,
                  summary: activeChapter.narrative,
                  scientificFacts: [
                    activeChapter.keyTakeaway,
                    activeChapter.scientificFact,
                  ],
                  suggestedPrompts: [
                    `Can you explain ${activeChapter.title} with an everyday analogy?`,
                    'What telescope or mission gave us the best evidence for this?',
                  ],
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-[#A5A7C4]/25 bg-[#17182B] px-3.5 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#A78BFA]" />
              Ask Companion
            </button>
          </div>

          {/* Interactive Chapter Checkpoint */}
          <div className="rounded-xl border border-[#A5A7C4]/20 bg-[#090B1B] p-5">
            <p className="text-xs font-semibold text-[#E5A952]">
              Chapter Checkpoint
            </p>
            <p className="mt-1.5 text-sm font-medium text-[#F5F4FF]">
              {activeChapter.checkpoint.question}
            </p>
            <div className="mt-3.5 space-y-2">
              {activeChapter.checkpoint.options.map((opt, idx) => {
                const selected = chosenOption === idx;
                const rightOption = idx === activeChapter.checkpoint.correctIndex;
                let borderStyle = 'border-[#A5A7C4]/20 bg-[#17182B] text-[#F5F4FF] hover:border-[#6D4AFF]';
                if (isAnswered) {
                  if (rightOption) {
                    borderStyle = 'border-[#50C6E8] bg-[#50C6E8]/15 text-[#F5F4FF]';
                  } else if (selected && !rightOption) {
                    borderStyle = 'border-rose-400/70 bg-rose-500/15 text-rose-100';
                  } else {
                    borderStyle = 'border-[#A5A7C4]/10 bg-[#101329] text-[#A5A7C4]';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChooseOption(idx)}
                    className={`block w-full rounded-lg border px-4 py-2.5 text-left text-xs leading-relaxed transition-colors ${borderStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="mt-4 rounded-lg border border-[#A5A7C4]/15 bg-[#101329] p-3.5 text-xs leading-relaxed">
                <p
                  className={`font-semibold ${
                    isCorrect ? 'text-[#50C6E8]' : 'text-[#E5A952]'
                  }`}
                >
                  {isCorrect
                    ? 'Correct — chapter logged in your progress.'
                    : 'Not quite — here is the physical explanation:'}
                </p>
                <p className="mt-1 text-[#A5A7C4]">
                  {activeChapter.checkpoint.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Chapter Navigation Footer */}
          <div className="flex items-center justify-between border-t border-[#A5A7C4]/15 pt-4">
            <button
              type="button"
              disabled={chapterIndex === 0}
              onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] px-4 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous Chapter
            </button>

            <button
              type="button"
              onClick={() => {
                onCompleteChapter(activeChapter.id);
                if (chapterIndex < activeJourney.chapters.length - 1) {
                  setChapterIndex((i) => i + 1);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE]"
            >
              {chapterIndex < activeJourney.chapters.length - 1 ? (
                <>
                  Complete & Next Chapter
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Mark Expedition Complete
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
