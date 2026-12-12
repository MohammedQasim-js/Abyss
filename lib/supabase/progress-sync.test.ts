import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_PROGRESS } from '../storage.ts';
import { DEFAULT_SETTINGS } from '../settings.ts';
import {
  createEmptyCloudProgress,
  hasMigratableGuestProgress,
  mapDbRowsToLearningProgress,
  mapLearningProgressToDbRows,
  mapPreferencesRowToSettings,
  mapSettingsToPreferencesRow,
  mergeGuestProgressWithCloud,
  summarizeGuestProgress,
} from './progress-sync.ts';

test('hasMigratableGuestProgress ignores factory default state and detects real user activity', () => {
  assert.equal(hasMigratableGuestProgress(DEFAULT_PROGRESS), false);

  const activeGuest = {
    ...DEFAULT_PROGRESS,
    completedLessonIds: ['gravity-spacetime'],
    exploredObjectIds: ['saturn', 'earth'],
  };
  assert.equal(hasMigratableGuestProgress(activeGuest), true);
  const summary = summarizeGuestProgress(activeGuest);
  assert.equal(summary.completedLessons, 1);
  assert.equal(summary.exploredObjects, 1);
});

test('mergeGuestProgressWithCloud merges completions, higher quiz scores, and simulations non-destructively', () => {
  const cloud = {
    ...createEmptyCloudProgress(),
    completedLessonIds: ['gravity-spacetime'],
    completedJourneyIds: ['into-the-abyss'],
    exploredObjectIds: ['mars'],
    simulationsRunCount: 2,
    quizRecords: {
      'gravity-spacetime': {
        lessonId: 'gravity-spacetime',
        kind: 'lesson' as const,
        title: 'Gravity',
        bestScore: 2,
        lastScore: 2,
        attempts: 1,
        totalQuestions: 3,
        completedAt: '2026-12-10T10:00:00.000Z',
      },
    },
    quizAttempts: [
      {
        id: 'att-cloud-1',
        targetId: 'gravity-spacetime',
        kind: 'lesson' as const,
        title: 'Gravity',
        score: 2,
        totalQuestions: 3,
        completedAt: '2026-12-10T10:00:00.000Z',
      },
    ],
  };

  const guest = {
    ...DEFAULT_PROGRESS,
    completedLessonIds: ['kepler-laws'],
    exploredObjectIds: ['saturn', 'mars'],
    simulationsRunCount: 4,
    quizRecords: {
      'gravity-spacetime': {
        lessonId: 'gravity-spacetime',
        kind: 'lesson' as const,
        title: 'Gravity',
        bestScore: 3,
        lastScore: 3,
        attempts: 1,
        totalQuestions: 3,
        completedAt: '2026-12-12T10:00:00.000Z',
      },
    },
    quizAttempts: [
      {
        id: 'att-guest-1',
        targetId: 'gravity-spacetime',
        kind: 'lesson' as const,
        title: 'Gravity',
        score: 3,
        totalQuestions: 3,
        completedAt: '2026-12-12T10:00:00.000Z',
      },
    ],
  };

  const merged = mergeGuestProgressWithCloud(cloud, guest);
  assert.deepEqual(merged.completedLessonIds, ['gravity-spacetime', 'kepler-laws']);
  assert.deepEqual(merged.completedJourneyIds, ['into-the-abyss']);
  assert.equal(merged.quizRecords['gravity-spacetime'].bestScore, 3);
  assert.equal(merged.quizAttempts.length, 2);
  assert.equal(merged.simulationsRunCount, 4);
  assert.ok(merged.exploredObjectIds.includes('saturn'));
  assert.ok(merged.exploredObjectIds.includes('mars'));
});

test('LearningProgress round-trips cleanly through relational Supabase DB row mappers without inventing data', () => {
  const userId = '11111111-1111-4111-8111-111111111111';
  const original = {
    ...createEmptyCloudProgress(),
    exploredObjectIds: ['sagittarius-a-star', 'earth'],
    completedLessonIds: ['black-holes-horizons'],
    completedJourneyIds: ['into-the-abyss'],
    completedChapterIds: ['bh-1', 'bh-2'],
    journeyStates: {
      'into-the-abyss': {
        currentStageIndex: 4,
        paused: false,
        lastVisitedAt: '2026-12-12T08:00:00.000Z',
      },
    },
    bookmarkedObjectIds: ['m87-star'],
    simulationsRunCount: 3,
    quizAttempts: [
      {
        id: 'q-1',
        targetId: 'black-holes-horizons',
        kind: 'lesson' as const,
        title: 'Black Holes and Event Horizons',
        score: 3,
        totalQuestions: 3,
        completedAt: '2026-12-12T09:00:00.000Z',
      },
    ],
    quizRecords: {},
  };

  const rows = mapLearningProgressToDbRows(userId, original);
  const restored = mapDbRowsToLearningProgress(rows);

  assert.deepEqual(restored.exploredObjectIds, ['sagittarius-a-star', 'earth']);
  assert.deepEqual(restored.completedLessonIds, ['black-holes-horizons']);
  assert.deepEqual(restored.completedJourneyIds, ['into-the-abyss']);
  assert.deepEqual(restored.bookmarkedObjectIds, ['m87-star']);
  assert.equal(restored.journeyStates['into-the-abyss'].currentStageIndex, 4);
  assert.equal(restored.quizRecords['black-holes-horizons'].bestScore, 3);
  assert.equal(restored.simulationsRunCount, 3);
});

test('User preferences round-trip cleanly between AbyssSettings and user_preferences table row', () => {
  const userId = '11111111-1111-4111-8111-111111111111';
  const custom = {
    ...DEFAULT_SETTINGS,
    learningDifficulty: 'Advanced' as const,
    preferredTheme: 'midnight-indigo' as const,
    distanceUnit: 'metric' as const,
    reducedMotion: true,
    showCitations: false,
  };
  const row = mapSettingsToPreferencesRow(userId, custom);
  const restored = mapPreferencesRowToSettings(row, DEFAULT_SETTINGS);
  assert.equal(restored.learningDifficulty, 'Advanced');
  assert.equal(restored.preferredTheme, 'midnight-indigo');
  assert.equal(restored.distanceUnit, 'metric');
  assert.equal(restored.reducedMotion, true);
  assert.equal(restored.showCitations, false);
});
