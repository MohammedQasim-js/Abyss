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
      className="atlas-panel relative overflow-hidden p-5 sm:p-7"
    >
      <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-[#f1e9d8]/10 pb-5">
        <div className="max-w-xl">
          <p className="atlas-kicker">Knowledge Check</p>
          <h3 className="mt-2 font-display text-2xl font-normal tracking-tight text-[#f1e9d8]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-[#96a1aa]">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="inline-flex items-center rounded-[2px] border border-[#f1e9d8]/12 px-3 py-1.5 font-mono text-[11px] text-[#8ad6e2] tabular-nums">
            {summary.answeredCount} / {summary.totalQuestions} answered
          </span>
          <div className="flex h-1.5 w-32 overflow-hidden rounded-[2px] bg-[#0b0f14] ring-1 ring-[#f1e9d8]/10 ring-inset sm:w-40">
            <div
              className="h-full rounded-[2px] bg-[#e3a64b] transition-[width] duration-500"
              style={{
                width: `${summary.totalQuestions ? (summary.answeredCount / summary.totalQuestions) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#96a1aa] tabular-nums">
            {existingRecord && (
              <>
                <span className="inline-flex items-center rounded-[2px] border border-[#62c7d6]/25 bg-[#62c7d6]/8 px-2.5 py-0.5 text-[#8ad6e2]">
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
              className="atlas-panel-soft space-y-4 p-4 sm:p-5"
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
                    'border-[#f1e9d8]/14 bg-[#070b0f] text-[#e9e2d3] hover:border-[#8ad6e2]/45 hover:text-[#f1e9d8]';

                  if (isAnswered) {
                    if (isRight) {
                      buttonClasses =
                        'border-[#7FC8A4]/55 bg-[#7FC8A4]/[0.08] text-[#F1E9D8]';
                    } else if (isPicked && !isRight) {
                      buttonClasses =
                        'border-[#E0797B]/60 bg-[#E0797B]/[0.08] text-[#F1E9D8]';
                    } else {
                      buttonClasses =
                        'border-[#f1e9d8]/8 bg-[#070b0f]/60 text-[#96a1aa]';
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
                        'flex min-h-[48px] w-full items-start gap-3 rounded-[2px] border px-3.5 py-3 text-left text-sm leading-relaxed transition-colors duration-200 disabled:cursor-default',
                        buttonClasses
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] font-mono text-[11px] font-semibold transition-colors',
                          isAnswered && isRight
                            ? 'bg-[#7FC8A4]/20 text-[#7FC8A4]'
                            : isAnswered && isPicked && !isRight
                              ? 'bg-[#E0797B]/25 text-[#E0797B]'
                              : isPicked
                                ? 'bg-[#e3a64b] text-[#0b0f13]'
                                : 'bg-[#0b0f14] text-[#96a1aa]'
                        )}
                      >
                        {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isAnswered && isRight && (
                        <CheckCircle2
                          aria-label="Correct answer"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#7FC8A4]"
                        />
                      )}
                      {isAnswered && isPicked && !isRight && (
                        <AlertCircle
                          aria-label="Incorrect selection"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#E0797B]"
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
                    'space-y-2 rounded-[2px] border p-4 text-sm leading-relaxed',
                    evaluation.isCorrect
                      ? 'border-[#7FC8A4]/35 bg-[#7FC8A4]/[0.06]'
                      : 'border-[#E0797B]/35 bg-[#E0797B]/[0.06]'
                  )}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {evaluation.isCorrect ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#7FC8A4]"
                          aria-hidden="true"
                        />
                        <span className="text-[#7FC8A4]">Correct</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle
                          className="h-4 w-4 shrink-0 text-[#E0797B]"
                          aria-hidden="true"
                        />
                        <span className="text-[#E0797B]">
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
                      <span className="font-semibold text-[#7FC8A4]">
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
          className="relative mt-6 flex flex-col justify-between gap-4 overflow-hidden rounded-[2px] border border-[#e3a64b]/35 bg-[#0d1318] p-5 sm:flex-row sm:items-center"
        >
          <div className="relative flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-[#e3a64b] text-[#0b0f13]">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#8ad6e2] uppercase">
                Quiz Complete · {summary.masteryLabel}
              </p>
              <p className="mt-1 font-display text-xl font-normal tracking-[-0.01em] text-[#f1e9d8] tabular-nums">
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
            className="atlas-cta atlas-cta-outline relative min-h-11 shrink-0 !px-4 !text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
            <span>Retry Quiz</span>
          </button>
        </div>
      ) : (
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f1e9d8]/10 pt-4 text-sm text-[#96a1aa]">
          <span className="leading-relaxed">
            Select an option on each question to receive instant scientific
            feedback and your final score.
          </span>
          {summary.answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRetry}
              className="atlas-chip !min-h-8 !px-3 !text-xs"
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
