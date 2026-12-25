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
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';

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
      className="mx-auto max-w-[1360px] space-y-8 px-4 py-8 sm:px-6 lg:px-8"
    >
      <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] px-6 py-10 shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)] sm:px-10 sm:py-12 lg:px-12">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -top-16 -left-16 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/28 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
        />
        <div className="relative z-10">
          <Reveal>
            <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
              </span>
              Guided Astronomical Expeditions
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="abyss-hero-title mt-6 text-[clamp(2.6rem,6vw,4.75rem)] text-[#F5F4FF]">
              Journey
              <span className="abyss-gradient-text mt-1 block pb-2">Mode.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B9BBD4] sm:text-[15px]">
              Follow structured, narrative expeditions through real cosmic environments.
              Inspect each milestone in the 3D Explorer, test its physics in the Lab, and verify your intuition.
            </p>
          </Reveal>
        </div>
      </header>

      {/* Expedition Cards Selector */}
      <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {COSMIC_JOURNEYS.map((journey) => {
          const doneCount = journey.chapters.filter((ch) =>
            completedChapterIds.includes(ch.id)
          ).length;
          const isSelected = journey.id === activeJourney.id;
          return (
            <StaggerItem key={journey.id} className="h-full">
              <button
                type="button"
                onClick={() => handleSelectJourney(journey.id)}
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[26px] border text-left transition-all duration-300 ${
                  isSelected
                    ? 'abyss-card border-[#A78BFA]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_26px_60px_-28px_rgba(109,74,255,0.7)]'
                    : 'abyss-card abyss-card-hover'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 z-10 h-0.5 transition-opacity duration-300 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] opacity-100'
                      : 'opacity-0'
                  }`}
                />
                <div className="relative aspect-video w-full overflow-hidden bg-[#090B1B]">
                  <Image
                    src={JOURNEY_IMAGES[journey.imageKey]}
                    alt={journey.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/20 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#A5A7C4]">
                    <span className="text-[#50C6E8]">{journey.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{journey.durationLabel}</span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                    {journey.title}
                  </h2>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#A5A7C4]">
                    {journey.subtitle}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-3 text-xs">
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {doneCount} / {journey.chapters.length} chapters
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F4FF]">
                      {isSelected ? 'Active' : 'Open Expedition'}
                      <ArrowRight
                        className="h-3 w-3 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </button>
            </StaggerItem>
          );
        })}
      </Stagger>

      {/* Active Chapter Stage */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chapter Roadmap Sidebar */}
        <aside className="abyss-card h-fit rounded-[26px] p-5 lg:col-span-4">
          <p className="abyss-eyebrow">Chapter Roadmap</p>
          <h3 className="mt-2.5 font-display text-lg font-semibold tracking-[-0.015em] text-[#F5F4FF]">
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
                    className={`flex w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 ${
                      current
                        ? 'border-[#A78BFA]/45 bg-[#6D4AFF]/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'border-transparent bg-[#090B1B]/45 hover:border-[#A78BFA]/25 hover:bg-[#17182B]/70'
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
        <article className="abyss-card relative space-y-6 overflow-hidden rounded-[26px] p-6 lg:col-span-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 h-56 w-56 rounded-full bg-[#6D4AFF]/14 blur-[90px]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A7C4]/12 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[#50C6E8] uppercase">
                <span>Chapter {activeChapter.chapterNumber} of {activeJourney.chapters.length}</span>
                <span aria-hidden="true">·</span>
                <span>{activeChapter.coordinateLabel}</span>
              </div>
              <h2 className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                {activeChapter.title}
              </h2>
            </div>

            {isChapterComplete && (
              <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#50C6E8]">
                <CheckCircle2 className="h-4 w-4" />
                Completed
              </span>
            )}
          </div>

          <p className="relative text-[15px] leading-relaxed text-[#F5F4FF]/90">
            {activeChapter.narrative}
          </p>

          <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="abyss-neumo-inset rounded-2xl p-4">
              <p className="text-xs font-semibold text-[#A78BFA]">Core Physical Insight</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4FF]/90">
                {activeChapter.keyTakeaway}
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-2xl p-4">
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
          <div className="relative flex flex-wrap items-center gap-2.5">
            {activeChapter.sceneLink && (
              <button
                type="button"
                onClick={() =>
                  onOpenScene(
                    activeChapter.sceneLink!.sceneId,
                    activeChapter.sceneLink!.objectId
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl border border-[#50C6E8]/35 bg-[#50C6E8]/12 px-3.5 py-2 text-xs font-medium text-[#50C6E8] transition-colors hover:border-[#50C6E8]/60 hover:bg-[#50C6E8]/20"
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3.5 py-2 text-xs font-medium text-[#A78BFA] transition-colors hover:border-[#A78BFA]/60 hover:bg-[#A78BFA]/20"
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
              className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#F5F4FF]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#A78BFA]" />
              Ask Companion
            </button>
          </div>

          {/* Interactive Chapter Checkpoint */}
          <div className="abyss-neumo-inset relative rounded-[22px] p-5">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#E5A952] uppercase">
              Chapter Checkpoint
            </p>
            <p className="mt-2 text-sm font-medium text-[#F5F4FF]">
              {activeChapter.checkpoint.question}
            </p>
            <div className="mt-3.5 space-y-2">
              {activeChapter.checkpoint.options.map((opt, idx) => {
                const selected = chosenOption === idx;
                const rightOption = idx === activeChapter.checkpoint.correctIndex;
                let borderStyle = 'abyss-neumo abyss-neumo-hover text-[#F5F4FF]';
                if (isAnswered) {
                  if (rightOption) {
                    borderStyle =
                      'border-[#50C6E8]/60 bg-[#50C6E8]/15 text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]';
                  } else if (selected && !rightOption) {
                    borderStyle = 'border-rose-400/70 bg-rose-500/15 text-rose-100';
                  } else {
                    borderStyle = 'border-[#A5A7C4]/10 bg-[#101329]/70 text-[#A5A7C4]';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChooseOption(idx)}
                    className={`block w-full rounded-xl border px-4 py-2.5 text-left text-xs leading-relaxed transition-all duration-200 ${borderStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="abyss-glass-flat mt-4 rounded-2xl p-3.5 text-xs leading-relaxed">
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
          <div className="relative flex items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-5">
            <button
              type="button"
              disabled={chapterIndex === 0}
              onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
              className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-[#F5F4FF] disabled:cursor-not-allowed disabled:opacity-40"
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
              className="abyss-liquid inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
            >
              {chapterIndex < activeJourney.chapters.length - 1 ? (
                <>
                  Complete &amp; Next Chapter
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
