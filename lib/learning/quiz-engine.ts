import type { QuizQuestion } from '@/lib/types';

export interface QuizQuestionEvaluation {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  selectedFeedback: string;
  correctExplanation: string;
}

export interface QuizSummaryResult {
  score: number;
  totalQuestions: number;
  percent: number;
  masteryLabel: 'Mastered' | 'Solid Understanding' | 'Keep Exploring';
  answeredCount: number;
  isComplete: boolean;
}

export function evaluateQuizOption(
  question: QuizQuestion,
  selectedIndex: number
): QuizQuestionEvaluation {
  const safeIdx = Math.max(0, Math.min(question.options.length - 1, selectedIndex));
  const isCorrect = safeIdx === question.correctIndex;
  const selectedFeedback =
    question.optionFeedback[safeIdx] ?? question.correctExplanation;

  return {
    questionId: question.id,
    selectedIndex: safeIdx,
    correctIndex: question.correctIndex,
    isCorrect,
    selectedFeedback,
    correctExplanation: question.correctExplanation,
  };
}

export function evaluateQuizSummary(
  questions: readonly QuizQuestion[],
  selections: Record<string, number>
): QuizSummaryResult {
  const totalQuestions = questions.length;
  let answeredCount = 0;
  let score = 0;

  for (const q of questions) {
    const picked = selections[q.id];
    if (picked !== undefined) {
      answeredCount += 1;
      if (picked === q.correctIndex) {
        score += 1;
      }
    }
  }

  const percent =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const masteryLabel: QuizSummaryResult['masteryLabel'] =
    percent >= 80
      ? 'Mastered'
      : percent >= 50
        ? 'Solid Understanding'
        : 'Keep Exploring';

  return {
    score,
    totalQuestions,
    percent,
    masteryLabel,
    answeredCount,
    isComplete: totalQuestions > 0 && answeredCount === totalQuestions,
  };
}
