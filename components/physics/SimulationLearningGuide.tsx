'use client';

import * as React from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GuidedExperimentStepItem {
  id: string;
  stepNumber: number;
  title: string;
  instruction: string;
  whatToWatch: string;
}

export interface LearningSectionContent {
  whatSeeing: string;
  whatIfChange: string;
  whyHappens: string;
  whatLearn: readonly string[];
}

interface SimulationLearningGuideProps {
  learning: LearningSectionContent;
  assumptions: readonly string[];
  guidedSteps?: readonly GuidedExperimentStepItem[];
  activeStepId?: string | null;
  onApplyStep?: (stepId: string) => void;
}

export default function SimulationLearningGuide({
  learning,
  assumptions,
  guidedSteps,
  activeStepId,
  onApplyStep,
}: SimulationLearningGuideProps) {
  const [guidedOpen, setGuidedOpen] = React.useState(true);
  const activeStep = guidedSteps?.find((step) => step.id === activeStepId);

  const learningCards = [
    {
      key: 'seeing',
      icon: Compass,
      accentText: 'text-[#62c7d6]',
      accentBg: 'bg-[#62c7d6]/12',
      glow: 'bg-[#62c7d6]/10',
      border: 'border-[#62c7d6]/25',
      title: 'What am I seeing?',
      content: (
        <p className="relative mt-3 text-xs leading-relaxed text-[#96a1aa] sm:text-sm">
          {learning.whatSeeing}
        </p>
      ),
    },
    {
      key: 'change',
      icon: HelpCircle,
      accentText: 'text-[#e3a64b]',
      accentBg: 'bg-[#e3a64b]/12',
      glow: 'bg-[#e3a64b]/14',
      border: 'border-[#e3a64b]/25',
      title: 'What happens if I change this?',
      content: (
        <p className="relative mt-3 text-xs leading-relaxed text-[#96a1aa] sm:text-sm">
          {learning.whatIfChange}
        </p>
      ),
    },
    {
      key: 'why',
      icon: BookOpen,
      accentText: 'text-[#e3a64b]',
      accentBg: 'bg-[#e3a64b]/12',
      glow: 'bg-[#e3a64b]/10',
      border: 'border-[#e3a64b]/25',
      title: 'Why does it happen?',
      content: (
        <p className="relative mt-3 text-xs leading-relaxed text-[#96a1aa] sm:text-sm">
          {learning.whyHappens}
        </p>
      ),
    },
    {
      key: 'learn',
      icon: Lightbulb,
      accentText: 'text-[#62c7d6]',
      accentBg: 'bg-[#62c7d6]/12',
      glow: 'bg-[#e3a64b]/14',
      border: 'border-[#62c7d6]/25',
      title: 'What should I learn from this?',
      content: (
        <ul className="relative mt-3 space-y-2 text-xs leading-relaxed text-[#96a1aa] sm:text-sm">
          {learning.whatLearn.map((takeaway) => (
            <li key={takeaway} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#62c7d6] shadow-[0_0_8px_rgba(98,_199,_214,0.7)]"
              />
              <span>{takeaway}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Optional Guided Experiment */}
      {guidedSteps && guidedSteps.length > 0 && onApplyStep && (
        <section
          aria-labelledby="guided-experiment-heading"
          className="abyss-glass relative overflow-hidden rounded-[4px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#e3a64b]/14 blur-[90px]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#96a1aa]/12 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#62c7d6]/12 text-[#62c7d6] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="guided-experiment-heading"
                    className="font-display text-base font-semibold tracking-[-0.015em] text-[#f1e9d8]"
                  >
                    Guided Experiment
                  </h2>
                  <span className="abyss-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-[#8ad6e2]">
                    {guidedSteps.length} steps
                  </span>
                  {activeStep && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#e3a64b]/35 bg-[#e3a64b]/12 px-2 py-0.5 font-mono text-[10px] text-[#e8be7e]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Step 0{activeStep.stepNumber} active
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#96a1aa]">
                  Optional step-by-step parameter sequence—apply any step to test how the
                  physics responds.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGuidedOpen((v) => !v)}
              aria-expanded={guidedOpen}
              aria-controls="guided-experiment-steps"
              className="abyss-neumo abyss-neumo-hover inline-flex shrink-0 items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
            >
              <span>{guidedOpen ? 'Hide Steps' : 'Show Steps'}</span>
              {guidedOpen ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {guidedOpen && (
            <div
              id="guided-experiment-steps"
              className="relative grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2"
            >
              {guidedSteps.map((step) => {
                const isActive = activeStepId === step.id;
                return (
                  <div
                    key={step.id}
                    className={cn(
                      'relative flex flex-col justify-between overflow-hidden rounded-[4px] border p-4 transition-all duration-300 sm:p-5',
                      isActive
                        ? 'border-[#e3a64b]/45 bg-[#e3a64b]/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_-24px_rgba(227,_166,_75,0.7)]'
                        : 'abyss-neumo-inset border-[#96a1aa]/10'
                    )}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-12 h-36 w-36 rounded-full bg-[#e3a64b]/20 blur-[50px]"
                      />
                    )}
                    <div className="relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              'font-mono text-2xl leading-none font-semibold tabular-nums',
                              isActive ? 'text-[#e8be7e]' : 'text-[#62c7d6]/80'
                            )}
                          >
                            0{step.stepNumber}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.16em] text-[#96a1aa] uppercase">
                            Step {step.stepNumber} of {guidedSteps.length}
                            {isActive ? ' · Active Configuration' : ''}
                          </span>
                        </div>
                        {isActive && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#62c7d6]/35 bg-[#62c7d6]/12 px-2 py-0.5 font-mono text-[10px] text-[#8ad6e2]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Applied
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2.5 font-display text-base font-semibold tracking-[-0.01em] text-[#f1e9d8]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#f1e9d8]/85">
                        {step.instruction}
                      </p>
                      <div className="mt-3 flex items-start gap-2 rounded-[4px] border border-[#e3a64b]/18 bg-[#e3a64b]/[0.06] px-3 py-2.5">
                        <Eye
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e3a64b]"
                          aria-hidden="true"
                        />
                        <p className="text-xs leading-relaxed text-[#c9c6b8]">
                          <span className="font-medium text-[#e3a64b]">Observe: </span>
                          {step.whatToWatch}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyStep(step.id)}
                      className={cn(
                        'relative mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[4px] px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200',
                        isActive
                          ? 'abyss-liquid text-[#f1e9d8]'
                          : 'abyss-neumo abyss-neumo-hover text-[#f1e9d8]'
                      )}
                    >
                      {isActive ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Re-apply Step {step.stepNumber}</span>
                        </>
                      ) : (
                        <span>Apply Step {step.stepNumber} Parameters</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Four-Part Scientific Learning Experience */}
      <section aria-label="Simulation learning guide" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="abyss-eyebrow flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Scientific Learning Guide
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.1] font-semibold text-[#f1e9d8]">
              Reading the Instrument
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#96a1aa]">
            Four short perspectives connect the controls you move to the physics being
            calculated on the stage.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {learningCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.key}
                className="abyss-card relative overflow-hidden rounded-[4px] p-5 sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full blur-[60px]',
                    card.glow
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-current to-transparent opacity-40',
                    card.accentText
                  )}
                />
                <div className="relative flex items-center gap-2.5 text-sm font-semibold text-[#f1e9d8]">
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px]',
                      card.accentBg,
                      card.accentText
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base tracking-[-0.01em]">{card.title}</h3>
                </div>
                {card.content}
              </div>
            );
          })}
        </div>
      </section>

      {/* Explicit Model Assumptions & Scientific Boundaries */}
      <div className="relative overflow-hidden rounded-[4px] border border-[#e3a64b]/25 bg-[#11171e]/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_18px_44px_-26px_rgba(5,_8,_11,0.92)] sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[#e3a64b]/10 blur-[70px]"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#f1e9d8]">
            <span className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#e3a64b]/12 text-[#e3a64b]">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Model Assumptions &amp; Scientific Scope</span>
          </div>
          <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[10px] text-[#e3a64b]">
            {assumptions.length} explicit limits
          </span>
        </div>
        <ul className="relative mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-xs leading-relaxed text-[#96a1aa] md:grid-cols-2">
          {assumptions.map((note) => (
            <li key={note} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#e3a64b]/80"
              />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
