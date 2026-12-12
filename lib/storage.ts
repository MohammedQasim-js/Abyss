import type {
  JourneyResumeState,
  LearningProgress,
  ModuleId,
  QuizAttempt,
  QuizRecord,
} from '@/lib/types';

export const STORAGE_KEY = 'abyss_observatory_progress_v1';

const MAX_RECENT_LESSONS = 8;
const MAX_QUIZ_ATTEMPTS_LOG = 30;

export const DEFAULT_PROGRESS: LearningProgress = {
  exploredObjectIds: ['earth'],
  completedChapterIds: [],
  completedJourneyIds: [],
  journeyStates: {},
  completedLessonIds: [],
  recentlyViewedLessonIds: [],
  quizRecords: {},
  quizAttempts: [],
  bookmarkedObjectIds: ['saturn-detail', 'sgr-a-star'],
  simulationsRunCount: 0,
  lastActiveModule: 'explorer',
};

export function normalizeLearningProgress(
  parsed: Partial<LearningProgress> | null | undefined
): LearningProgress {
  if (!parsed || typeof parsed !== 'object') {
    return DEFAULT_PROGRESS;
  }
  return {
    exploredObjectIds: Array.isArray(parsed.exploredObjectIds)
      ? parsed.exploredObjectIds
      : DEFAULT_PROGRESS.exploredObjectIds,
    completedChapterIds: Array.isArray(parsed.completedChapterIds)
      ? parsed.completedChapterIds
      : [],
    completedJourneyIds: Array.isArray(parsed.completedJourneyIds)
      ? parsed.completedJourneyIds
      : [],
    journeyStates:
      parsed.journeyStates && typeof parsed.journeyStates === 'object'
        ? parsed.journeyStates
        : {},
    completedLessonIds: Array.isArray(parsed.completedLessonIds)
      ? parsed.completedLessonIds
      : [],
    recentlyViewedLessonIds: Array.isArray(parsed.recentlyViewedLessonIds)
      ? parsed.recentlyViewedLessonIds
      : [],
    quizRecords:
      parsed.quizRecords && typeof parsed.quizRecords === 'object'
        ? parsed.quizRecords
        : {},
    quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
    bookmarkedObjectIds: Array.isArray(parsed.bookmarkedObjectIds)
      ? parsed.bookmarkedObjectIds
      : DEFAULT_PROGRESS.bookmarkedObjectIds,
    simulationsRunCount:
      typeof parsed.simulationsRunCount === 'number'
        ? parsed.simulationsRunCount
        : 0,
    lastActiveModule: parsed.lastActiveModule ?? 'explorer',
  };
}

export function recordObjectExplored(
  progress: LearningProgress,
  objectId: string
): LearningProgress {
  if (!objectId) return progress;
  const deduped = progress.exploredObjectIds.filter((id) => id !== objectId);
  if (
    progress.exploredObjectIds[0] === objectId &&
    deduped.length === progress.exploredObjectIds.length - 1
  ) {
    return progress;
  }
  return {
    ...progress,
    exploredObjectIds: [objectId, ...deduped],
  };
}

export function toggleBookmarkObject(
  progress: LearningProgress,
  objectId: string
): LearningProgress {
  if (!objectId) return progress;
  const exists = progress.bookmarkedObjectIds.includes(objectId);
  return {
    ...progress,
    bookmarkedObjectIds: exists
      ? progress.bookmarkedObjectIds.filter((id) => id !== objectId)
      : [...progress.bookmarkedObjectIds, objectId],
  };
}

export function recordChapterCompleted(
  progress: LearningProgress,
  chapterId: string
): LearningProgress {
  if (!chapterId || progress.completedChapterIds.includes(chapterId)) {
    return progress;
  }
  return {
    ...progress,
    completedChapterIds: [...progress.completedChapterIds, chapterId],
  };
}

export function recordJourneyStageState(
  progress: LearningProgress,
  journeyId: string,
  stageIndex: number,
  paused: boolean = false
): LearningProgress {
  if (!journeyId) return progress;
  const safeIndex = Math.max(0, Math.floor(stageIndex));
  const nextState: JourneyResumeState = {
    currentStageIndex: safeIndex,
    paused,
    lastVisitedAt: new Date().toISOString(),
  };
  return {
    ...progress,
    journeyStates: {
      ...progress.journeyStates,
      [journeyId]: nextState,
    },
  };
}

export function recordJourneyCompleted(
  progress: LearningProgress,
  journeyId: string
): LearningProgress {
  if (!journeyId || progress.completedJourneyIds.includes(journeyId)) {
    return progress;
  }
  return {
    ...progress,
    completedJourneyIds: [...progress.completedJourneyIds, journeyId],
  };
}

export function recordLessonViewed(
  progress: LearningProgress,
  lessonId: string
): LearningProgress {
  if (!lessonId) return progress;
  const withoutCurrent = progress.recentlyViewedLessonIds.filter(
    (id) => id !== lessonId
  );
  if (progress.recentlyViewedLessonIds[0] === lessonId) {
    return progress;
  }
  return {
    ...progress,
    recentlyViewedLessonIds: [lessonId, ...withoutCurrent].slice(
      0,
      MAX_RECENT_LESSONS
    ),
  };
}

export function recordLessonCompleted(
  progress: LearningProgress,
  lessonId: string
): LearningProgress {
  if (!lessonId || progress.completedLessonIds.includes(lessonId)) {
    return progress;
  }
  return {
    ...progress,
    completedLessonIds: [...progress.completedLessonIds, lessonId],
  };
}

export function recordQuizResult(
  progress: LearningProgress,
  targetId: string,
  score: number,
  totalQuestions: number,
  options?: { kind?: 'lesson' | 'journey'; title?: string }
): LearningProgress {
  const kind = options?.kind ?? 'lesson';
  const existing = progress.quizRecords[targetId];
  const safeTotal = Math.max(1, totalQuestions);
  const safeScore = Math.max(0, Math.min(safeTotal, score));
  const bestScore = existing ? Math.max(existing.bestScore, safeScore) : safeScore;
  const attempts = (existing?.attempts ?? 0) + 1;
  const completedAt = new Date().toISOString();

  const record: QuizRecord = {
    lessonId: targetId,
    kind,
    title: options?.title ?? existing?.title,
    bestScore,
    lastScore: safeScore,
    attempts,
    totalQuestions: safeTotal,
    completedAt,
  };

  const attemptEntry: QuizAttempt = {
    id: `${targetId}-${attempts}-${Date.now()}`,
    targetId,
    kind,
    title: options?.title ?? existing?.title ?? targetId,
    score: safeScore,
    totalQuestions: safeTotal,
    completedAt,
  };

  const nextLessons =
    kind === 'lesson' && !progress.completedLessonIds.includes(targetId)
      ? [...progress.completedLessonIds, targetId]
      : progress.completedLessonIds;

  return {
    ...progress,
    completedLessonIds: nextLessons,
    quizRecords: {
      ...progress.quizRecords,
      [targetId]: record,
    },
    quizAttempts: [attemptEntry, ...progress.quizAttempts].slice(
      0,
      MAX_QUIZ_ATTEMPTS_LOG
    ),
  };
}

export function incrementSimulationsRun(progress: LearningProgress): LearningProgress {
  return {
    ...progress,
    simulationsRunCount: progress.simulationsRunCount + 1,
  };
}

export function setLastActiveModule(
  progress: LearningProgress,
  moduleId: ModuleId
): LearningProgress {
  if (progress.lastActiveModule === moduleId) return progress;
  return {
    ...progress,
    lastActiveModule: moduleId,
  };
}

export function computeOverallMasteryPercent(
  progress: LearningProgress,
  totals: { totalObjects: number; totalChapters: number; totalLessons: number }
): number {
  const objectRatio =
    totals.totalObjects > 0
      ? Math.min(1, progress.exploredObjectIds.length / totals.totalObjects)
      : 0;
  const chapterRatio =
    totals.totalChapters > 0
      ? Math.min(1, progress.completedChapterIds.length / totals.totalChapters)
      : 0;
  const lessonRatio =
    totals.totalLessons > 0
      ? Math.min(1, progress.completedLessonIds.length / totals.totalLessons)
      : 0;
  const simRatio = Math.min(1, progress.simulationsRunCount / 5);

  const weighted =
    objectRatio * 0.25 + chapterRatio * 0.3 + lessonRatio * 0.3 + simRatio * 0.15;
  return Math.round(weighted * 100);
}

export function loadProgressFromStorage(): LearningProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return normalizeLearningProgress(parsed);
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgressToStorage(progress: LearningProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors gracefully
  }
}
