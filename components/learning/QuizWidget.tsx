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
      className="rounded-xl border border-[#A5A7C4]/18 bg-[#0D1023] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A5A7C4]/14 pb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F5F4FF]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#A5A7C4] tabular-nums">
          <span>
            {summary.answeredCount} / {summary.totalQuestions} answered
          </span>
          {existingRecord && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#50C6E8]">
                Best {existingRecord.bestScore}/{existingRecord.totalQuestions}
              </span>
              {existingRecord.attempts && existingRecord.attempts > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {existingRecord.attempts}{' '}
                    {existingRecord.attempts === 1 ? 'attempt' : 'attempts'}
                  </span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Question List */}
      <div className="mt-5 space-y-6">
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
              className="space-y-3 border-b border-[#A5A7C4]/10 pb-5 last:border-b-0 last:pb-0"
            >
              <p className="text-sm font-medium leading-relaxed text-[#F5F4FF]">
                <span className="mr-2 font-mono text-xs text-[#50C6E8] tabular-nums">
                  {String(qIndex + 1).padStart(2, '0')}.
                </span>
                {question.prompt}
              </p>

              <div className="space-y-2">
                {question.options.map((option, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRight = optIdx === question.correctIndex;

                  let buttonClasses =
                    'border-[#A5A7C4]/20 bg-[#141730] text-[#F5F4FF] hover:border-[#6D4AFF] hover:bg-[#191C3A]';

                  if (isAnswered) {
                    if (isRight) {
                      buttonClasses =
                        'border-[#50C6E8] bg-[#50C6E8]/14 text-[#F5F4FF]';
                    } else if (isPicked && !isRight) {
                      buttonClasses =
                        'border-rose-400/75 bg-rose-500/12 text-rose-100';
                    } else {
                      buttonClasses =
                        'border-[#A5A7C4]/10 bg-[#101329]/70 text-[#A5A7C4]/75';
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
                        'flex min-h-[44px] w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors disabled:cursor-default',
                        buttonClasses
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-semibold',
                          isAnswered && isRight
                            ? 'bg-[#50C6E8]/25 text-[#50C6E8]'
                            : isAnswered && isPicked && !isRight
                              ? 'bg-rose-500/25 text-rose-200'
                              : 'bg-[#090B1B] text-[#A5A7C4]'
                        )}
                      >
                        {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isAnswered && isRight && (
                        <CheckCircle2
                          aria-label="Correct answer"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]"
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
                    'space-y-2 rounded-lg border p-3.5 text-xs leading-relaxed',
                    evaluation.isCorrect
                      ? 'border-[#50C6E8]/35 bg-[#50C6E8]/8'
                      : 'border-[#E5A952]/35 bg-[#E5A952]/8'
                  )}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {evaluation.isCorrect ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#50C6E8]"
                          aria-hidden="true"
                        />
                        <span className="text-[#50C6E8]">Correct</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle
                          className="h-4 w-4 shrink-0 text-[#E5A952]"
                          aria-hidden="true"
                        />
                        <span className="text-[#E5A952]">
                          Not quite — why option{' '}
                          {OPTION_LETTERS[evaluation.selectedIndex]} is incorrect
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-[#F5F4FF]/90">
                    {evaluation.selectedFeedback}
                  </p>

                  {!evaluation.isCorrect && (
                    <div className="border-t border-[#A5A7C4]/15 pt-2 text-[#A5A7C4]">
                      <span className="font-semibold text-[#50C6E8]">
                        Correct answer ({OPTION_LETTERS[evaluation.correctIndex]}
                        ):{' '}
                      </span>
                      <span className="text-[#F5F4FF]/90">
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
          className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#6D4AFF]/35 bg-[#141730] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <Trophy
              className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A952]"
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-xs text-[#50C6E8]">
                Quiz Complete · {summary.masteryLabel}
              </p>
              <p className="mt-0.5 font-display text-lg font-semibold text-[#F5F4FF] tabular-nums">
                Final Score: {summary.score} / {summary.totalQuestions} (
                {summary.percent}%)
              </p>
              <p className="mt-0.5 text-xs text-[#A5A7C4]">
                {summary.percent === 100
                  ? 'Every concept verified accurately—this result is saved to your progress.'
                  : 'Review the explanations above or retry to sharpen your score.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#A5A7C4]/25 bg-[#17182B] px-4 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] hover:bg-[#1E2038] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry Quiz</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-4 text-xs text-[#A5A7C4]">
          <span>
            Select an option on each question to receive instant scientific
            feedback and your final score.
          </span>
          {summary.answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 text-xs text-[#A5A7C4] transition-colors hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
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
