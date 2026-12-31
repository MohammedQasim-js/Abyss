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
      title: 'What am I seeing?',
      content: <p className="mt-2.5 text-sm leading-relaxed text-[#c9c6b8]">{learning.whatSeeing}</p>,
    },
    {
      key: 'change',
      icon: HelpCircle,
      title: 'What happens if I change this?',
      content: (
        <p className="mt-2.5 text-sm leading-relaxed text-[#c9c6b8]">{learning.whatIfChange}</p>
      ),
    },
    {
      key: 'why',
      icon: BookOpen,
      title: 'Why does it happen?',
      content: <p className="mt-2.5 text-sm leading-relaxed text-[#c9c6b8]">{learning.whyHappens}</p>,
    },
    {
      key: 'learn',
      icon: Lightbulb,
      title: 'What should I learn from this?',
      content: (
        <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#c9c6b8]">
          {learning.whatLearn.map((takeaway) => (
            <li key={takeaway} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#62c7d6]"
              />
              <span>{takeaway}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Optional Guided Experiment */}
      {guidedSteps && guidedSteps.length > 0 && onApplyStep && (
        <section aria-labelledby="guided-experiment-heading" className="atlas-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1e9d8]/12 px-5 py-4 sm:px-6">
            <div className="flex items-start gap-3">
              <FlaskConical className="mt-1 h-4 w-4 shrink-0 text-[#e3a64b]" aria-hidden="true" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="guided-experiment-heading"
                    className="font-display text-xl font-normal tracking-[-0.01em] text-[#f1e9d8]"
                  >
                    Guided Experiment
                  </h2>
                  <span className="font-mono text-[11px] text-[#96a1aa]">
                    {guidedSteps.length} steps
                  </span>
                  {activeStep && (
                    <span className="inline-flex items-center gap-1 border border-[#e3a64b]/40 px-2 py-0.5 font-mono text-[11px] text-[#e3a64b]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Step 0{activeStep.stepNumber} active
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#96a1aa]">
                  Optional step-by-step parameter sequence — apply any step to test how the
                  physics responds.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGuidedOpen((v) => !v)}
              aria-expanded={guidedOpen}
              aria-controls="guided-experiment-steps"
              className="atlas-chip !min-h-9"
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
              className="grid grid-cols-1 gap-px bg-[#f1e9d8]/10 md:grid-cols-2"
            >
              {guidedSteps.map((step) => {
                const isActive = activeStepId === step.id;
                return (
                  <div
                    key={step.id}
                    className={cn(
                      'flex flex-col justify-between gap-4 p-5 transition-colors sm:p-6',
                      isActive ? 'bg-[#151c22]' : 'bg-[#0d1318]'
                    )}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={cn(
                              'font-mono text-xl leading-none font-semibold tabular-nums',
                              isActive ? 'text-[#e3a64b]' : 'text-[#8ad6e2]'
                            )}
                          >
                            0{step.stepNumber}
                          </span>
                          <span className="atlas-kicker">
                            Step {step.stepNumber} of {guidedSteps.length}
                          </span>
                        </div>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 border border-[#8ad6e2]/40 px-2 py-0.5 font-mono text-[11px] text-[#8ad6e2]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Applied
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2.5 font-display text-lg font-normal tracking-[-0.01em] text-[#f1e9d8]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#c9c6b8]">
                        {step.instruction}
                      </p>
                      <div className="mt-3 flex items-start gap-2 border-l-2 border-[#e3a64b]/60 bg-[#070b0f] px-3 py-2.5">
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
                        'inline-flex min-h-11 w-full items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors',
                        isActive
                          ? 'atlas-cta atlas-cta-outline'
                          : 'atlas-cta atlas-cta-outline'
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="atlas-kicker flex items-center gap-2 !text-[#8ad6e2]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Scientific Learning Guide
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.4rem,2vw,1.75rem)] leading-[1.1] font-normal text-[#f1e9d8]">
              Reading the Instrument
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#96a1aa]">
            Four short perspectives connect the controls you move to the physics being
            calculated on the stage.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px bg-[#f1e9d8]/10 md:grid-cols-2">
          {learningCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.key} className="bg-[#0d1318] p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-[#e3a64b]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-normal tracking-[-0.01em] text-[#f1e9d8]">
                    {card.title}
                  </h3>
                </div>
                {card.content}
              </div>
            );
          })}
        </div>
      </section>

      {/* Explicit Model Assumptions & Scientific Boundaries */}
      <section
        aria-label="Model assumptions and scientific scope"
        className="atlas-panel border-l-2 border-l-[#e3a64b] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
            <h2 className="text-sm font-medium text-[#f1e9d8]">
              Model Assumptions &amp; Scientific Scope
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#e3a64b]">
            {assumptions.length} explicit limits
          </span>
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-xs leading-relaxed text-[#96a1aa] md:grid-cols-2">
          {assumptions.map((note) => (
            <li key={note} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-[#e3a64b]" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
