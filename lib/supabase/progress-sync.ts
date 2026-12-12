import { DEFAULT_PROGRESS, normalizeLearningProgress } from '@/lib/storage';
import { DEFAULT_SETTINGS, sanitizeSettings, type AbyssSettings } from '@/lib/settings';
import type {
  JourneyResumeState,
  LearningProgress,
  ModuleId,
  QuizAttempt,
  QuizRecord,
} from '@/lib/types';

export interface DbUserProgressRow {
  user_id: string;
  completed_lesson_ids: string[] | null;
  recently_viewed_lesson_ids: string[] | null;
  explored_object_ids: string[] | null;
  bookmarked_object_ids: string[] | null;
  completed_chapter_ids: string[] | null;
  simulations_run_count: number | null;
  last_active_module: string | null;
  updated_at?: string;
}

export interface DbJourneySessionRow {
  id?: string;
  user_id: string;
  journey_id: string;
  current_step: number;
  completed: boolean;
  paused?: boolean;
  completed_chapter_ids?: string[] | null;
  updated_at?: string;
}

export interface DbQuizAttemptRow {
  id?: string;
  user_id: string;
  quiz_id: string;
  quiz_kind?: string | null;
  quiz_title?: string | null;
  score: number;
  total_questions: number;
  client_attempt_id?: string | null;
  completed_at: string;
}

export interface DbUserPreferencesRow {
  user_id: string;
  preferred_difficulty: string | null;
  preferred_theme: string | null;
  distance_unit: string | null;
  sidebar_collapsed: boolean | null;
  reduced_motion: boolean | null;
  show_citations: boolean | null;
  updated_at?: string;
}

export interface GuestMigrationSummary {
  completedLessons: number;
  completedJourneys: number;
  completedChapters: number;
  quizAttempts: number;
  exploredObjects: number;
  bookmarks: number;
  simulationsRun: number;
}

const VALID_MODULES: readonly ModuleId[] = [
  'explorer',
  'physics',
  'journeys',
  'hub',
  'companion',
];

function dedupeOrderPreserved(items: string[], maxLen = 100): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (typeof item !== 'string' || !item.trim()) continue;
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

/**
 * Empty progress baseline for a brand-new authenticated user.
 * Never fabricates completed lessons, journeys, or fake quiz attempts.
 */
export function createEmptyCloudProgress(): LearningProgress {
  return {
    exploredObjectIds: [],
    completedChapterIds: [],
    completedJourneyIds: [],
    journeyStates: {},
    completedLessonIds: [],
    recentlyViewedLessonIds: [],
    quizRecords: {},
    quizAttempts: [],
    bookmarkedObjectIds: [],
    simulationsRunCount: 0,
    lastActiveModule: 'explorer',
  };
}

/**
 * Maps relational Supabase rows (user_progress + journey_sessions + quiz_attempts)
 * into the client LearningProgress model without inventing any missing progress.
 */
export function mapDbRowsToLearningProgress(input: {
  progressRow: DbUserProgressRow | null;
  journeyRows: DbJourneySessionRow[];
  quizRows: DbQuizAttemptRow[];
}): LearningProgress {
  const { progressRow, journeyRows, quizRows } = input;
  const journeyStates: Record<string, JourneyResumeState> = {};
  const completedJourneyIds: string[] = [];
  const chaptersFromJourneys: string[] = [];

  for (const row of journeyRows) {
    journeyStates[row.journey_id] = {
      currentStageIndex: Math.max(0, Math.floor(row.current_step ?? 0)),
      paused: Boolean(row.paused),
      lastVisitedAt: row.updated_at ?? new Date().toISOString(),
    };
    if (row.completed) {
      completedJourneyIds.push(row.journey_id);
    }
    if (Array.isArray(row.completed_chapter_ids)) {
      chaptersFromJourneys.push(...row.completed_chapter_ids);
    }
  }

  const sortedAttempts = [...quizRows].sort(
    (a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
  );

  const quizAttempts: QuizAttempt[] = sortedAttempts.slice(0, 30).map((row, idx) => ({
    id: row.client_attempt_id || row.id || `${row.quiz_id}-${idx}`,
    targetId: row.quiz_id,
    kind: row.quiz_kind === 'journey' ? 'journey' : 'lesson',
    title: row.quiz_title || row.quiz_id,
    score: Math.max(0, Math.floor(row.score)),
    totalQuestions: Math.max(1, Math.floor(row.total_questions)),
    completedAt: row.completed_at,
  }));

  const quizRecords: Record<string, QuizRecord> = {};
  for (const attempt of [...quizAttempts].reverse()) {
    const existing = quizRecords[attempt.targetId];
    quizRecords[attempt.targetId] = {
      lessonId: attempt.targetId,
      kind: attempt.kind,
      title: attempt.title,
      bestScore: existing ? Math.max(existing.bestScore, attempt.score) : attempt.score,
      lastScore: attempt.score,
      attempts: (existing?.attempts ?? 0) + 1,
      totalQuestions: Math.max(existing?.totalQuestions ?? 1, attempt.totalQuestions),
      completedAt: attempt.completedAt,
    };
  }

  const rawModule = progressRow?.last_active_module;
  const lastActiveModule: ModuleId =
    rawModule && (VALID_MODULES as readonly string[]).includes(rawModule)
      ? (rawModule as ModuleId)
      : 'explorer';

  return {
    exploredObjectIds: dedupeOrderPreserved(progressRow?.explored_object_ids ?? []),
    completedChapterIds: dedupeOrderPreserved([
      ...(progressRow?.completed_chapter_ids ?? []),
      ...chaptersFromJourneys,
    ]),
    completedJourneyIds: dedupeOrderPreserved(completedJourneyIds),
    journeyStates,
    completedLessonIds: dedupeOrderPreserved(progressRow?.completed_lesson_ids ?? []),
    recentlyViewedLessonIds: dedupeOrderPreserved(
      progressRow?.recently_viewed_lesson_ids ?? [],
      8
    ),
    quizRecords,
    quizAttempts,
    bookmarkedObjectIds: dedupeOrderPreserved(progressRow?.bookmarked_object_ids ?? []),
    simulationsRunCount: Math.max(0, Math.floor(progressRow?.simulations_run_count ?? 0)),
    lastActiveModule,
  };
}

/**
 * Converts a LearningProgress object into relational upsert payloads for Supabase tables.
 */
export function mapLearningProgressToDbRows(
  userId: string,
  progress: LearningProgress
): {
  progressRow: DbUserProgressRow;
  journeyRows: DbJourneySessionRow[];
  quizRows: DbQuizAttemptRow[];
} {
  const normalized = normalizeLearningProgress(progress);

  const progressRow: DbUserProgressRow = {
    user_id: userId,
    completed_lesson_ids: dedupeOrderPreserved(normalized.completedLessonIds),
    recently_viewed_lesson_ids: dedupeOrderPreserved(normalized.recentlyViewedLessonIds, 8),
    explored_object_ids: dedupeOrderPreserved(normalized.exploredObjectIds),
    bookmarked_object_ids: dedupeOrderPreserved(normalized.bookmarkedObjectIds),
    completed_chapter_ids: dedupeOrderPreserved(normalized.completedChapterIds),
    simulations_run_count: Math.max(0, Math.floor(normalized.simulationsRunCount)),
    last_active_module: normalized.lastActiveModule,
  };

  const journeyIds = new Set<string>([
    ...Object.keys(normalized.journeyStates),
    ...normalized.completedJourneyIds,
  ]);

  const journeyRows: DbJourneySessionRow[] = Array.from(journeyIds).map((journeyId) => {
    const state = normalized.journeyStates[journeyId];
    return {
      user_id: userId,
      journey_id: journeyId,
      current_step: Math.max(0, Math.floor(state?.currentStageIndex ?? 0)),
      completed: normalized.completedJourneyIds.includes(journeyId),
      paused: Boolean(state?.paused),
      completed_chapter_ids: normalized.completedChapterIds,
      updated_at: state?.lastVisitedAt ?? new Date().toISOString(),
    };
  });

  const quizRows: DbQuizAttemptRow[] = normalized.quizAttempts.slice(0, 30).map((attempt) => ({
    user_id: userId,
    quiz_id: attempt.targetId,
    quiz_kind: attempt.kind === 'journey' ? 'journey' : 'lesson',
    quiz_title: attempt.title.slice(0, 160),
    score: Math.max(0, Math.floor(attempt.score)),
    total_questions: Math.max(1, Math.floor(attempt.totalQuestions)),
    client_attempt_id: attempt.id,
    completed_at: attempt.completedAt || new Date().toISOString(),
  }));

  return { progressRow, journeyRows, quizRows };
}

export function mapPreferencesRowToSettings(
  row: DbUserPreferencesRow | null,
  fallback: AbyssSettings = DEFAULT_SETTINGS
): AbyssSettings {
  if (!row) return fallback;
  return sanitizeSettings({
    ...fallback,
    learningDifficulty:
      row.preferred_difficulty === 'Beginner' ||
      row.preferred_difficulty === 'Intermediate' ||
      row.preferred_difficulty === 'Advanced'
        ? row.preferred_difficulty
        : fallback.learningDifficulty,
    preferredTheme:
      row.preferred_theme === 'abyss-dark' || row.preferred_theme === 'midnight-indigo'
        ? row.preferred_theme
        : fallback.preferredTheme,
    distanceUnit:
      row.distance_unit === 'astronomical' || row.distance_unit === 'metric'
        ? row.distance_unit
        : fallback.distanceUnit,
    sidebarCollapsed:
      typeof row.sidebar_collapsed === 'boolean'
        ? row.sidebar_collapsed
        : fallback.sidebarCollapsed,
    reducedMotion:
      typeof row.reduced_motion === 'boolean' ? row.reduced_motion : fallback.reducedMotion,
    showCitations:
      typeof row.show_citations === 'boolean' ? row.show_citations : fallback.showCitations,
  });
}

export function mapSettingsToPreferencesRow(
  userId: string,
  settings: AbyssSettings
): DbUserPreferencesRow {
  const safe = sanitizeSettings(settings);
  return {
    user_id: userId,
    preferred_difficulty: safe.learningDifficulty,
    preferred_theme: safe.preferredTheme,
    distance_unit: safe.distanceUnit,
    sidebar_collapsed: safe.sidebarCollapsed,
    reduced_motion: safe.reducedMotion,
    show_citations: safe.showCitations,
  };
}

/**
 * Counts meaningful local guest progress beyond the factory default seed.
 */
export function summarizeGuestProgress(guest: LearningProgress): GuestMigrationSummary {
  const extraExplored = guest.exploredObjectIds.filter(
    (id) => !DEFAULT_PROGRESS.exploredObjectIds.includes(id)
  );
  const extraBookmarks = guest.bookmarkedObjectIds.filter(
    (id) => !DEFAULT_PROGRESS.bookmarkedObjectIds.includes(id)
  );

  return {
    completedLessons: guest.completedLessonIds.length,
    completedJourneys: guest.completedJourneyIds.length,
    completedChapters: guest.completedChapterIds.length,
    quizAttempts:
      guest.quizAttempts.length > 0
        ? guest.quizAttempts.length
        : Object.keys(guest.quizRecords).length,
    exploredObjects: extraExplored.length,
    bookmarks: extraBookmarks.length,
    simulationsRun: guest.simulationsRunCount,
  };
}

/**
 * Returns true only if the guest has performed real learning actions worth migrating.
 */
export function hasMigratableGuestProgress(guest: LearningProgress): boolean {
  const s = summarizeGuestProgress(guest);
  return (
    s.completedLessons > 0 ||
    s.completedJourneys > 0 ||
    s.completedChapters > 0 ||
    s.quizAttempts > 0 ||
    s.exploredObjects > 0 ||
    s.bookmarks > 0 ||
    s.simulationsRun > 0 ||
    Object.keys(guest.journeyStates).length > 0
  );
}

/**
 * Non-destructively merges guest progress into cloud progress:
 * - Unions completed lessons, chapters, journeys, explored objects, and bookmarks
 * - Keeps the farthest journey stage / latest visit per journey
 * - Deduplicates quiz attempts and keeps the highest bestScore per quiz
 * - Keeps max(cloud, guest) for simulation runs to avoid double-counting on repeat merges
 */
export function mergeGuestProgressWithCloud(
  cloud: LearningProgress,
  guest: LearningProgress
): LearningProgress {
  const mergedJourneyStates: Record<string, JourneyResumeState> = {
    ...cloud.journeyStates,
  };
  for (const [journeyId, guestState] of Object.entries(guest.journeyStates)) {
    const existing = mergedJourneyStates[journeyId];
    if (!existing) {
      mergedJourneyStates[journeyId] = guestState;
    } else {
      mergedJourneyStates[journeyId] = {
        currentStageIndex: Math.max(existing.currentStageIndex, guestState.currentStageIndex),
        paused: existing.paused && guestState.paused,
        lastVisitedAt:
          new Date(guestState.lastVisitedAt).getTime() >
          new Date(existing.lastVisitedAt).getTime()
            ? guestState.lastVisitedAt
            : existing.lastVisitedAt,
      };
    }
  }

  const attemptMap = new Map<string, QuizAttempt>();
  for (const attempt of [...cloud.quizAttempts, ...guest.quizAttempts]) {
    if (!attemptMap.has(attempt.id)) {
      attemptMap.set(attempt.id, attempt);
    }
  }
  const mergedAttempts = Array.from(attemptMap.values())
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 30);

  const mergedQuizRecords: Record<string, QuizRecord> = { ...cloud.quizRecords };
  for (const [targetId, guestRec] of Object.entries(guest.quizRecords)) {
    const existing = mergedQuizRecords[targetId];
    if (!existing) {
      mergedQuizRecords[targetId] = guestRec;
    } else {
      mergedQuizRecords[targetId] = {
        ...existing,
        bestScore: Math.max(existing.bestScore, guestRec.bestScore),
        totalQuestions: Math.max(existing.totalQuestions, guestRec.totalQuestions),
        attempts: Math.max(existing.attempts ?? 1, guestRec.attempts ?? 1),
        completedAt:
          new Date(guestRec.completedAt).getTime() > new Date(existing.completedAt).getTime()
            ? guestRec.completedAt
            : existing.completedAt,
      };
    }
  }

  return {
    exploredObjectIds: dedupeOrderPreserved([
      ...cloud.exploredObjectIds,
      ...guest.exploredObjectIds,
    ]),
    completedChapterIds: dedupeOrderPreserved([
      ...cloud.completedChapterIds,
      ...guest.completedChapterIds,
    ]),
    completedJourneyIds: dedupeOrderPreserved([
      ...cloud.completedJourneyIds,
      ...guest.completedJourneyIds,
    ]),
    journeyStates: mergedJourneyStates,
    completedLessonIds: dedupeOrderPreserved([
      ...cloud.completedLessonIds,
      ...guest.completedLessonIds,
    ]),
    recentlyViewedLessonIds: dedupeOrderPreserved(
      [...cloud.recentlyViewedLessonIds, ...guest.recentlyViewedLessonIds],
      8
    ),
    quizRecords: mergedQuizRecords,
    quizAttempts: mergedAttempts,
    bookmarkedObjectIds: dedupeOrderPreserved([
      ...cloud.bookmarkedObjectIds,
      ...guest.bookmarkedObjectIds,
    ]),
    simulationsRunCount: Math.max(cloud.simulationsRunCount, guest.simulationsRunCount),
    lastActiveModule: cloud.lastActiveModule || guest.lastActiveModule || 'explorer',
  };
}
