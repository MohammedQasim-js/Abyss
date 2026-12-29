import type {
  JourneyResumeState,
  LearningProgress,
  ModuleId,
  QuizAttempt,
  QuizRecord,
} from '@/lib/types';
import {
  hasKey,
  hasOnlyKeys,
  isBoundedString,
  isIntegerInRange,
  isPlainObject,
  isPlainObject as isRecord,
  isValidIdString,
  isValidRecordKey,
  isValidTimestampString,
  type ValidationResult,
} from '@/lib/validation/core';

export const MAX_PROGRESS_LIST_ITEMS = 100;
export const MAX_PROGRESS_ID_LENGTH = 120;
export const MAX_JOURNEY_STATES = 100;
export const MAX_QUIZ_RECORDS = 100;
export const MAX_QUIZ_ATTEMPTS = 30;
export const MAX_SIMULATIONS_RUN_COUNT = 1_000_000;
export const MAX_QUIZ_TOTAL_QUESTIONS = 100;

const MODULE_IDS: readonly ModuleId[] = [
  'explorer',
  'physics',
  'journeys',
  'hub',
  'companion',
];

const PROGRESS_KEYS = [
  'exploredObjectIds',
  'completedChapterIds',
  'completedJourneyIds',
  'journeyStates',
  'completedLessonIds',
  'recentlyViewedLessonIds',
  'quizRecords',
  'quizAttempts',
  'bookmarkedObjectIds',
  'simulationsRunCount',
  'lastActiveModule',
] as const;

const JOURNEY_STATE_KEYS = ['currentStageIndex', 'paused', 'lastVisitedAt'] as const;
const QUIZ_RECORD_KEYS = [
  'lessonId',
  'kind',
  'title',
  'bestScore',
  'lastScore',
  'attempts',
  'totalQuestions',
  'completedAt',
] as const;
const QUIZ_ATTEMPT_KEYS = [
  'id',
  'targetId',
  'kind',
  'title',
  'score',
  'totalQuestions',
  'completedAt',
] as const;

function invalid(detail: string): { ok: false; error: string } {
  return { ok: false, error: `Invalid progress payload: ${detail}` };
}

function validateIdArray(
  value: unknown,
  field: string,
  maxItems = MAX_PROGRESS_LIST_ITEMS
): ValidationResult<string[]> {
  if (!Array.isArray(value)) {
    return invalid(`${field} must be an array of strings.`);
  }
  if (value.length > maxItems) {
    return invalid(`${field} exceeds the ${maxItems} item limit.`);
  }
  const result: string[] = [];
  for (const item of value) {
    if (!isValidIdString(item, MAX_PROGRESS_ID_LENGTH)) {
      return invalid(`${field} contains an invalid identifier.`);
    }
    result.push(item.trim());
  }
  return { ok: true, data: result };
}

function validateJourneyStates(value: unknown): ValidationResult<Record<string, JourneyResumeState>> {
  if (!isRecord(value)) {
    return invalid('journeyStates must be an object.');
  }
  const entries = Object.entries(value);
  if (entries.length > MAX_JOURNEY_STATES) {
    return invalid(`journeyStates exceeds the ${MAX_JOURNEY_STATES} entry limit.`);
  }
  const result: Record<string, JourneyResumeState> = {};
  for (const [journeyId, rawState] of entries) {
    if (!isValidRecordKey(journeyId, MAX_PROGRESS_ID_LENGTH)) {
      return invalid('journeyStates contains an invalid journey identifier.');
    }
    if (!isPlainObject(rawState)) {
      return invalid('Each journey state must be an object.');
    }
    if (!hasOnlyKeys(rawState, JOURNEY_STATE_KEYS)) {
      return invalid('Each journey state contains an unknown field.');
    }
    if (
      !isIntegerInRange(rawState.currentStageIndex, 0, 100) ||
      typeof rawState.paused !== 'boolean' ||
      !isValidTimestampString(rawState.lastVisitedAt)
    ) {
      return invalid('Each journey state has invalid field values.');
    }
    result[journeyId] = {
      currentStageIndex: rawState.currentStageIndex,
      paused: rawState.paused,
      lastVisitedAt: rawState.lastVisitedAt,
    };
  }
  return { ok: true, data: result };
}

function validateQuizRecords(value: unknown): ValidationResult<Record<string, QuizRecord>> {
  if (!isRecord(value)) {
    return invalid('quizRecords must be an object.');
  }
  const entries = Object.entries(value);
  if (entries.length > MAX_QUIZ_RECORDS) {
    return invalid(`quizRecords exceeds the ${MAX_QUIZ_RECORDS} entry limit.`);
  }
  const result: Record<string, QuizRecord> = {};
  for (const [targetId, rawRecord] of entries) {
    if (!isValidRecordKey(targetId, MAX_PROGRESS_ID_LENGTH)) {
      return invalid('quizRecords contains an invalid quiz identifier.');
    }
    if (!isPlainObject(rawRecord)) {
      return invalid('Each quiz record must be an object.');
    }
    if (!hasOnlyKeys(rawRecord, QUIZ_RECORD_KEYS)) {
      return invalid('Each quiz record contains an unknown field.');
    }
    if (
      !isValidIdString(rawRecord.lessonId, MAX_PROGRESS_ID_LENGTH) ||
      rawRecord.lessonId.trim() !== targetId
    ) {
      return invalid('Each quiz record must reference its own target identifier.');
    }
    if (
      !isIntegerInRange(rawRecord.totalQuestions, 1, MAX_QUIZ_TOTAL_QUESTIONS) ||
      !isIntegerInRange(rawRecord.bestScore, 0, rawRecord.totalQuestions) ||
      !isValidTimestampString(rawRecord.completedAt)
    ) {
      return invalid('Each quiz record has invalid score or timestamp values.');
    }

    const record: QuizRecord = {
      lessonId: targetId,
      bestScore: rawRecord.bestScore,
      totalQuestions: rawRecord.totalQuestions,
      completedAt: rawRecord.completedAt,
    };

    if (hasKey(rawRecord, 'kind')) {
      if (rawRecord.kind !== 'lesson' && rawRecord.kind !== 'journey') {
        return invalid('Quiz record kind must be lesson or journey.');
      }
      record.kind = rawRecord.kind;
    }
    if (hasKey(rawRecord, 'title')) {
      if (!isBoundedString(rawRecord.title, 160, { allowEmpty: true, trim: true })) {
        return invalid('Quiz record title is invalid.');
      }
      record.title = rawRecord.title.trim();
    }
    if (hasKey(rawRecord, 'lastScore')) {
      if (!isIntegerInRange(rawRecord.lastScore, 0, rawRecord.totalQuestions)) {
        return invalid('Quiz record lastScore is out of range.');
      }
      record.lastScore = rawRecord.lastScore;
    }
    if (hasKey(rawRecord, 'attempts')) {
      if (!isIntegerInRange(rawRecord.attempts, 1, 100_000)) {
        return invalid('Quiz record attempts is out of range.');
      }
      record.attempts = rawRecord.attempts;
    }

    result[targetId] = record;
  }
  return { ok: true, data: result };
}

function validateQuizAttempts(value: unknown): ValidationResult<QuizAttempt[]> {
  if (!Array.isArray(value)) {
    return invalid('quizAttempts must be an array.');
  }
  if (value.length > MAX_QUIZ_ATTEMPTS) {
    return invalid(`quizAttempts exceeds the ${MAX_QUIZ_ATTEMPTS} item limit.`);
  }
  const result: QuizAttempt[] = [];
  for (const rawAttempt of value) {
    if (!isPlainObject(rawAttempt)) {
      return invalid('Each quiz attempt must be an object.');
    }
    if (!hasOnlyKeys(rawAttempt, QUIZ_ATTEMPT_KEYS)) {
      return invalid('Each quiz attempt contains an unknown field.');
    }
    if (
      !isValidIdString(rawAttempt.id, 200) ||
      !isValidIdString(rawAttempt.targetId, MAX_PROGRESS_ID_LENGTH) ||
      (rawAttempt.kind !== 'lesson' && rawAttempt.kind !== 'journey') ||
      !isBoundedString(rawAttempt.title, 160, { trim: true }) ||
      !isIntegerInRange(rawAttempt.totalQuestions, 1, MAX_QUIZ_TOTAL_QUESTIONS) ||
      !isIntegerInRange(rawAttempt.score, 0, rawAttempt.totalQuestions) ||
      !isValidTimestampString(rawAttempt.completedAt)
    ) {
      return invalid('Each quiz attempt has invalid field values.');
    }
    result.push({
      id: rawAttempt.id.trim(),
      targetId: rawAttempt.targetId.trim(),
      kind: rawAttempt.kind,
      title: rawAttempt.title.trim(),
      score: rawAttempt.score,
      totalQuestions: rawAttempt.totalQuestions,
      completedAt: rawAttempt.completedAt,
    });
  }
  return { ok: true, data: result };
}

export function validateLearningProgress(raw: unknown): ValidationResult<LearningProgress> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid progress payload.' };
  }
  if (!hasOnlyKeys(raw, PROGRESS_KEYS)) {
    return invalid('unknown field.');
  }
  for (const key of PROGRESS_KEYS) {
    if (!hasKey(raw, key)) {
      return invalid(`missing required field ${key}.`);
    }
  }

  const exploredObjectIds = validateIdArray(raw.exploredObjectIds, 'exploredObjectIds');
  if (!exploredObjectIds.ok) return exploredObjectIds;
  const completedChapterIds = validateIdArray(raw.completedChapterIds, 'completedChapterIds');
  if (!completedChapterIds.ok) return completedChapterIds;
  const completedJourneyIds = validateIdArray(raw.completedJourneyIds, 'completedJourneyIds');
  if (!completedJourneyIds.ok) return completedJourneyIds;
  const completedLessonIds = validateIdArray(raw.completedLessonIds, 'completedLessonIds');
  if (!completedLessonIds.ok) return completedLessonIds;
  const recentlyViewedLessonIds = validateIdArray(
    raw.recentlyViewedLessonIds,
    'recentlyViewedLessonIds',
    8
  );
  if (!recentlyViewedLessonIds.ok) return recentlyViewedLessonIds;
  const bookmarkedObjectIds = validateIdArray(raw.bookmarkedObjectIds, 'bookmarkedObjectIds');
  if (!bookmarkedObjectIds.ok) return bookmarkedObjectIds;

  const journeyStates = validateJourneyStates(raw.journeyStates);
  if (!journeyStates.ok) return journeyStates;
  const quizRecords = validateQuizRecords(raw.quizRecords);
  if (!quizRecords.ok) return quizRecords;
  const quizAttempts = validateQuizAttempts(raw.quizAttempts);
  if (!quizAttempts.ok) return quizAttempts;

  if (!isIntegerInRange(raw.simulationsRunCount, 0, MAX_SIMULATIONS_RUN_COUNT)) {
    return invalid('simulationsRunCount must be a bounded non-negative integer.');
  }
  if (
    typeof raw.lastActiveModule !== 'string' ||
    !(MODULE_IDS as readonly string[]).includes(raw.lastActiveModule)
  ) {
    return invalid('lastActiveModule is not a supported module.');
  }

  return {
    ok: true,
    data: {
      exploredObjectIds: exploredObjectIds.data,
      completedChapterIds: completedChapterIds.data,
      completedJourneyIds: completedJourneyIds.data,
      journeyStates: journeyStates.data,
      completedLessonIds: completedLessonIds.data,
      recentlyViewedLessonIds: recentlyViewedLessonIds.data,
      quizRecords: quizRecords.data,
      quizAttempts: quizAttempts.data,
      bookmarkedObjectIds: bookmarkedObjectIds.data,
      simulationsRunCount: raw.simulationsRunCount,
      lastActiveModule: raw.lastActiveModule as ModuleId,
    },
  };
}

export function validateProgressPutPayload(raw: unknown): ValidationResult<LearningProgress> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid JSON payload.' };
  }
  if (!hasOnlyKeys(raw, ['progress'])) {
    return { ok: false, error: 'Invalid progress payload.' };
  }
  if (!hasKey(raw, 'progress') || !isPlainObject(raw.progress)) {
    return { ok: false, error: 'Missing progress object.' };
  }
  return validateLearningProgress(raw.progress);
}

export function validateProgressMigratePayload(raw: unknown): ValidationResult<LearningProgress> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid JSON payload.' };
  }
  if (!hasOnlyKeys(raw, ['guestProgress'])) {
    return { ok: false, error: 'Invalid guest progress payload.' };
  }
  if (!hasKey(raw, 'guestProgress') || !isPlainObject(raw.guestProgress)) {
    return { ok: false, error: 'Missing guestProgress payload.' };
  }
  return validateLearningProgress(raw.guestProgress);
}
