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
          className="rounded-xl border border-[#A5A7C4]/16 bg-[#101329]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A5A7C4]/12 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <div>
                <h2
                  id="guided-experiment-heading"
                  className="font-display text-base font-semibold text-[#F5F4FF]"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A5A7C4]/18 bg-[#17182B] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] whitespace-nowrap shrink-0"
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
            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
              {guidedSteps.map((step) => {
                const isActive = activeStepId === step.id;
                return (
                  <div
                    key={step.id}
                    className={cn(
                      'flex flex-col justify-between rounded-xl border p-4 transition-colors',
                      isActive
                        ? 'border-[#6D4AFF] bg-[#17182B]'
                        : 'border-[#A5A7C4]/14 bg-[#090B1B]/65'
                    )}
                  >
                    <div>
                      <p className="font-mono text-[11px] text-[#50C6E8]">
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
                        'mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap',
                        isActive
                          ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                          : 'border border-[#A5A7C4]/20 bg-[#101329] text-[#F5F4FF] hover:border-[#6D4AFF] hover:bg-[#17182B]'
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
        <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
            <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
            <h3 className="font-display">What am I seeing?</h3>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whatSeeing}
          </p>
        </div>

        <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
            <HelpCircle className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
            <h3 className="font-display">What happens if I change this?</h3>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whatIfChange}
          </p>
        </div>

        <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
            <BookOpen className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
            <h3 className="font-display">Why does it happen?</h3>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whyHappens}
          </p>
        </div>

        <div className="rounded-xl border border-[#A5A7C4]/15 bg-[#101329] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
            <Lightbulb className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
            <h3 className="font-display">What should I learn from this?</h3>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm">
            {learning.whatLearn.map((takeaway) => (
              <li key={takeaway} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8]"
                />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Explicit Model Assumptions & Scientific Boundaries */}
      <div className="rounded-xl border border-[#E5A952]/25 bg-[#101329] p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F4FF]">
          <AlertCircle className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
          <span>Model Assumptions &amp; Scientific Scope</span>
        </div>
        <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#A5A7C4]">
          {assumptions.map((note) => (
            <li key={note}>· {note}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
