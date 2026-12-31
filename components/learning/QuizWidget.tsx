'use client';

import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  evaluateQuizOption,
  evaluateQuizSummary,
} from '@/lib/learning/quiz-engine';
import type { QuizQuestion, QuizRecord } from '@/lib/types';
import { cn } from '@/lib/utils';

interface QuizWidgetProps {
  quizId: string;
  title: string;
  subtitle?: string;
  questions: readonly QuizQuestion[];
  existingRecord?: QuizRecord;
  onComplete?: (score: number, total: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function QuizWidget(props: QuizWidgetProps) {
  return <QuizWidgetInner key={props.quizId} {...props} />;
}

function QuizWidgetInner({
  quizId,
  title,
  subtitle,
  questions,
  existingRecord,
  onComplete,
}: QuizWidgetProps) {
  const [selections, setSelections] = React.useState<Record<string, number>>({});
  const [attemptVersion, setAttemptVersion] = React.useState(0);
  const recordedAttemptRef = React.useRef<number>(-1);

  const summary = React.useMemo(
    () => evaluateQuizSummary(questions, selections),
    [questions, selections]
  );

  // Record attempt exactly once when all questions in the current attempt are answered
  React.useEffect(() => {
    if (
      summary.isComplete &&
      recordedAttemptRef.current !== attemptVersion &&
      onComplete
    ) {
      recordedAttemptRef.current = attemptVersion;
      onComplete(summary.score, summary.totalQuestions);
    }
  }, [
    summary.isComplete,
    summary.score,
    summary.totalQuestions,
    attemptVersion,
    onComplete,
  ]);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    // Lock each question once answered so immediate feedback is honored until Retry
    if (selections[questionId] !== undefined) return;
    setSelections((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const handleRetry = () => {
    setSelections({});
    setAttemptVersion((v) => v + 1);
  };

  return (
    <section
      data-testid={`quiz-widget-${quizId}`}
      aria-label={title}
      className="abyss-card abyss-border-glow relative overflow-hidden rounded-[4px] p-5 sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-56 w-56 rounded-full bg-[#e3a64b]/16 blur-[90px]"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-[#96a1aa]/12 pb-5">
        <div className="max-w-xl">
          <p className="abyss-eyebrow">Knowledge Check</p>
          <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#f1e9d8]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-[#96a1aa]">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="abyss-pill inline-flex items-center rounded-full px-3 py-1.5 font-mono text-[11px] text-[#8ad6e2] tabular-nums">
            {summary.answeredCount} / {summary.totalQuestions} answered
          </span>
          <div className="flex h-1.5 w-32 overflow-hidden rounded-full bg-[#0b0f14] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)] sm:w-40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#e3a64b] via-[#e3a64b] to-[#62c7d6] shadow-[0_0_12px_rgba(227,_166,_75,0.65)] transition-all duration-500"
              style={{
                width: `${summary.totalQuestions ? (summary.answeredCount / summary.totalQuestions) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#96a1aa] tabular-nums">
            {existingRecord && (
              <>
                <span className="inline-flex items-center rounded-full border border-[#62c7d6]/25 bg-[#62c7d6]/8 px-2.5 py-0.5 text-[#8ad6e2]">
                  Best {existingRecord.bestScore}/{existingRecord.totalQuestions}
                </span>
                {existingRecord.attempts && existingRecord.attempts > 0 && (
                  <span>
                    {existingRecord.attempts}{' '}
                    {existingRecord.attempts === 1 ? 'attempt' : 'attempts'}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="relative mt-6 space-y-5">
        {questions.map((question, qIndex) => {
          const picked = selections[question.id];
          const isAnswered = picked !== undefined;
          const evaluation = isAnswered
            ? evaluateQuizOption(question, picked)
            : null;

          return (
            <div
              key={question.id}
              data-testid={`quiz-question-${question.id}`}
              className="abyss-neumo-inset space-y-4 rounded-[6px] p-4 sm:p-5"
            >
              <p className="text-[15px] font-medium leading-relaxed text-[#f1e9d8]">
                <span className="mr-2 font-mono text-xs text-[#62c7d6] tabular-nums">
                  {String(qIndex + 1).padStart(2, '0')}.
                </span>
                {question.prompt}
              </p>

              <div className="space-y-2">
                {question.options.map((option, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRight = optIdx === question.correctIndex;

                  let buttonClasses =
                    'abyss-neumo abyss-neumo-hover text-[#e9e2d3] hover:text-[#f1e9d8]';

                  if (isAnswered) {
                    if (isRight) {
                      buttonClasses =
                        'border-emerald-400/55 bg-emerald-500/12 text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_28px_-14px_rgba(52,211,153,0.65)]';
                    } else if (isPicked && !isRight) {
                      buttonClasses =
                        'border-rose-400/65 bg-rose-500/12 text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]';
                    } else {
                      buttonClasses =
                        'border-[#96a1aa]/10 bg-[#10161d]/70 text-[#96a1aa]/65';
                    }
                  }

                  return (
                    <button
                      key={`${question.id}-${optIdx}`}
                      type="button"
                      disabled={isAnswered}
                      aria-pressed={isPicked}
                      onClick={() => handleSelectOption(question.id, optIdx)}
                      className={cn(
                        'flex min-h-[48px] w-full items-start gap-3 rounded-[4px] border px-3.5 py-3 text-left text-sm leading-relaxed transition-all duration-200 disabled:cursor-default',
                        buttonClasses
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] font-mono text-[11px] font-semibold transition-colors',
                          isAnswered && isRight
                            ? 'bg-emerald-400/20 text-emerald-200'
                            : isAnswered && isPicked && !isRight
                              ? 'bg-rose-500/25 text-rose-200'
                              : isPicked
                                ? 'abyss-liquid text-white'
                                : 'bg-[#0b0f14] text-[#96a1aa] shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)]'
                        )}
                      >
                        {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isAnswered && isRight && (
                        <CheckCircle2
                          aria-label="Correct answer"
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                        />
                      )}
                      {isAnswered && isPicked && !isRight && (
                        <AlertCircle
                          aria-label="Incorrect selection"
                          className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Feedback Panel */}
              {evaluation && (
                <div
                  role="status"
                  data-testid={`quiz-feedback-${question.id}`}
                  className={cn(
                    'space-y-2 rounded-[4px] border p-4 text-sm leading-relaxed',
                    evaluation.isCorrect
                      ? 'border-emerald-400/35 bg-emerald-500/8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                      : 'border-rose-400/35 bg-rose-500/8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                  )}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {evaluation.isCorrect ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                        <span className="text-emerald-200">Correct</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle
                          className="h-4 w-4 shrink-0 text-rose-300"
                          aria-hidden="true"
                        />
                        <span className="text-rose-200">
                          Not quite — why option{' '}
                          {OPTION_LETTERS[evaluation.selectedIndex]} is incorrect
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-[#f1e9d8]/90">
                    {evaluation.selectedFeedback}
                  </p>

                  {!evaluation.isCorrect && (
                    <div className="border-t border-[#96a1aa]/15 pt-2.5 text-[#96a1aa]">
                      <span className="font-semibold text-emerald-300">
                        Correct answer ({OPTION_LETTERS[evaluation.correctIndex]}
                        ):{' '}
                      </span>
                      <span className="text-[#f1e9d8]/90">
                        {evaluation.correctExplanation}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Final Score & Retry Footer */}
      {summary.isComplete ? (
        <div
          data-testid={`quiz-summary-${quizId}`}
          className="abyss-border-glow relative mt-6 flex flex-col justify-between gap-4 overflow-hidden rounded-[4px] bg-gradient-to-br from-[#1b242e]/90 via-[#151c24]/85 to-[#11171e]/90 p-5 shadow-[0_24px_54px_-28px_rgba(5,_8,_11,0.95)] sm:flex-row sm:items-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-[#e3a64b]/22 blur-[70px]"
          />
          <div className="relative flex items-start gap-3">
            <span className="abyss-liquid mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] text-white">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#8ad6e2] uppercase">
                Quiz Complete · {summary.masteryLabel}
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#f1e9d8] tabular-nums">
                Final Score: {summary.score} / {summary.totalQuestions} (
                {summary.percent}%)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#96a1aa]">
                {summary.percent === 100
                  ? 'Every concept verified accurately—this result is saved to your progress.'
                  : 'Review the explanations above or retry to sharpen your score.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="abyss-neumo abyss-neumo-hover relative inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[4px] px-4 text-sm font-medium whitespace-nowrap text-[#f1e9d8] transition-colors hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
            <span>Retry Quiz</span>
          </button>
        </div>
      ) : (
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#96a1aa]/12 pt-4 text-sm text-[#96a1aa]">
          <span className="leading-relaxed">
            Select an option on each question to receive instant scientific
            feedback and your final score.
          </span>
          {summary.answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRetry}
              className="abyss-neumo abyss-neumo-hover inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium text-[#96a1aa] transition-colors hover:text-[#f1e9d8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
