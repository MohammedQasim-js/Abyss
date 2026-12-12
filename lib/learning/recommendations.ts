import type {
  AstronomyLesson,
  LearningDifficulty,
  LearningProgress,
  LessonTopicCategory,
} from '@/lib/types';

export interface LessonFilterCriteria {
  query: string;
  category: LessonTopicCategory | 'All';
  difficulty: LearningDifficulty | 'All';
}

export function filterLessons(
  lessons: readonly AstronomyLesson[],
  criteria: LessonFilterCriteria
): AstronomyLesson[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  return lessons.filter((lesson) => {
    if (criteria.category !== 'All' && lesson.category !== criteria.category) {
      return false;
    }
    if (
      criteria.difficulty !== 'All' &&
      lesson.difficulty !== criteria.difficulty
    ) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystack = [
      lesson.title,
      lesson.category,
      lesson.difficulty,
      lesson.summary,
      lesson.introExplanation,
      ...lesson.learningObjectives,
      ...lesson.sections.map((s) => `${s.heading} ${s.body}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

const DIFFICULTY_RANK: Record<LearningDifficulty, number> = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
};

/**
 * Deterministic recommendation engine for the Learning Hub.
 * Prioritizes uncompleted lessons tied to the learner's explored celestial objects
 * and progresses naturally from Beginner to Intermediate to Advanced.
 */
export function getRecommendedLessons(
  lessons: readonly AstronomyLesson[],
  progress: LearningProgress,
  limit: number = 3
): AstronomyLesson[] {
  const exploredSet = new Set(progress.exploredObjectIds);
  const completedSet = new Set(progress.completedLessonIds);
  const recentSet = new Set(progress.recentlyViewedLessonIds);

  const scored = lessons.map((lesson) => {
    let score = 0;

    // Prefer lessons not yet completed
    if (!completedSet.has(lesson.id)) {
      score += 50;
    }

    // Boost lessons linked to celestial objects the user already explored
    const matchedExplored = (lesson.relatedExplorerSlugs ?? []).filter((slug) =>
      exploredSet.has(slug)
    ).length;
    score += matchedExplored * 18;

    // Slightly favor unread lessons over ones just viewed, unless unfinished
    if (!recentSet.has(lesson.id)) {
      score += 6;
    }

    // Encourage progressive difficulty based on how many lessons are completed
    const completedCount = progress.completedLessonIds.length;
    const targetRank = completedCount < 2 ? 0 : completedCount < 5 ? 1 : 2;
    const diffDistance = Math.abs(DIFFICULTY_RANK[lesson.difficulty] - targetRank);
    score += (2 - diffDistance) * 10;

    if (lesson.featured) {
      score += 4;
    }

    return { lesson, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.max(1, limit)).map((entry) => entry.lesson);
}
