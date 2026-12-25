'use client';

import * as React from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FlaskConical,
  HelpCircle,
  Lightbulb,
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

  return (
    <div className="space-y-6">
      {/* Optional Guided Experiment */}
      {guidedSteps && guidedSteps.length > 0 && onApplyStep && (
        <section
          aria-labelledby="guided-experiment-heading"
          className="abyss-card relative overflow-hidden rounded-[26px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/14 blur-[90px]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#A5A7C4]/12 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#50C6E8]/12 text-[#50C6E8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="guided-experiment-heading"
                  className="font-display text-base font-semibold tracking-[-0.015em] text-[#F5F4FF]"
                >
                  Guided Experiment
                </h2>
                <p className="text-xs text-[#A5A7C4]">
                  Optional step-by-step parameter sequence—apply any step to test how the
                  physics responds.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGuidedOpen((v) => !v)}
              aria-expanded={guidedOpen}
              className="abyss-neumo abyss-neumo-hover inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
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
            <div className="relative grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2">
              {guidedSteps.map((step) => {
                const isActive = activeStepId === step.id;
                return (
                  <div
                    key={step.id}
                    className={cn(
                      'flex flex-col justify-between rounded-[20px] border p-4 transition-colors',
                      isActive
                        ? 'border-[#A78BFA]/45 bg-[#6D4AFF]/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_-24px_rgba(109,74,255,0.7)]'
                        : 'abyss-neumo-inset border-[#A5A7C4]/10'
                    )}
                  >
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.08em] text-[#50C6E8]">
                        Step 0{step.stepNumber}
                        {isActive ? ' · Active Configuration' : ''}
                      </p>
                      <h3 className="mt-1 font-display text-sm font-semibold text-[#F5F4FF]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#F5F4FF]/85">
                        {step.instruction}
                      </p>
                      <p className="mt-2 border-t border-[#A5A7C4]/10 pt-2 text-xs leading-relaxed text-[#A5A7C4]">
                        <span className="font-medium text-[#E5A952]">Observe: </span>
                        {step.whatToWatch}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyStep(step.id)}
                      className={cn(
                        'mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200',
                        isActive
                          ? 'abyss-liquid text-[#F5F4FF]'
                          : 'abyss-neumo abyss-neumo-hover text-[#F5F4FF]'
                      )}
                    >
                      {isActive ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* 4-Part Scientific Learning Experience */}
      <section
        aria-label="Simulation learning guide"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div className="abyss-card relative overflow-hidden rounded-[22px] p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-36 w-36 rounded-full bg-[#50C6E8]/10 blur-[60px]"
          />
          <div className="relative flex items-center gap-2.5 text-sm font-semibold text-[#F5F4FF]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#50C6E8]/12 text-[#50C6E8]">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="font-display tracking-[-0.01em]">What am I seeing?</h3>
          </div>
          <p className="relative mt-3 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whatSeeing}
          </p>
        </div>

        <div className="abyss-card relative overflow-hidden rounded-[22px] p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-36 w-36 rounded-full bg-[#6D4AFF]/14 blur-[60px]"
          />
          <div className="relative flex items-center gap-2.5 text-sm font-semibold text-[#F5F4FF]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#A78BFA]/12 text-[#A78BFA]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="font-display tracking-[-0.01em]">What happens if I change this?</h3>
          </div>
          <p className="relative mt-3 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whatIfChange}
          </p>
        </div>

        <div className="abyss-card relative overflow-hidden rounded-[22px] p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-36 w-36 rounded-full bg-[#E5A952]/10 blur-[60px]"
          />
          <div className="relative flex items-center gap-2.5 text-sm font-semibold text-[#F5F4FF]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E5A952]/12 text-[#E5A952]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="font-display tracking-[-0.01em]">Why does it happen?</h3>
          </div>
          <p className="relative mt-3 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whyHappens}
          </p>
        </div>

        <div className="abyss-card relative overflow-hidden rounded-[22px] p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-36 w-36 rounded-full bg-[#6D4AFF]/14 blur-[60px]"
          />
          <div className="relative flex items-center gap-2.5 text-sm font-semibold text-[#F5F4FF]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#50C6E8]/12 text-[#50C6E8]">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="font-display tracking-[-0.01em]">What should I learn from this?</h3>
          </div>
          <ul className="relative mt-3 space-y-2 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whatLearn.map((takeaway) => (
              <li key={takeaway} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8] shadow-[0_0_8px_rgba(80,198,232,0.7)]"
                />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Explicit Model Assumptions & Scientific Boundaries */}
      <div className="relative overflow-hidden rounded-[22px] border border-[#E5A952]/25 bg-[#101329]/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_18px_44px_-26px_rgba(2,4,14,0.92)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[#E5A952]/10 blur-[70px]"
        />
        <div className="relative flex items-center gap-2 text-xs font-semibold text-[#F5F4FF]">
          <AlertCircle className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
          <span>Model Assumptions &amp; Scientific Scope</span>
        </div>
        <ul className="relative mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#A5A7C4]">
          {assumptions.map((note) => (
            <li key={note}>· {note}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
