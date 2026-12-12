import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROGRESS,
  computeOverallMasteryPercent,
  incrementSimulationsRun,
  recordChapterCompleted,
  recordObjectExplored,
  recordQuizResult,
  toggleBookmarkObject,
} from './storage';

test('Progress reducers track explored objects, bookmarks, chapters, and best quiz scores idempotently', () => {
  let state = { ...DEFAULT_PROGRESS };
  state = recordObjectExplored(state, 'jupiter');
  state = recordObjectExplored(state, 'jupiter');
  assert.equal(state.exploredObjectIds.filter((id) => id === 'jupiter').length, 1);

  state = toggleBookmarkObject(state, 'jupiter');
  assert.ok(state.bookmarkedObjectIds.includes('jupiter'));
  state = toggleBookmarkObject(state, 'jupiter');
  assert.ok(!state.bookmarkedObjectIds.includes('jupiter'));

  state = recordChapterCompleted(state, 'og-1');
  state = recordQuizResult(state, 'kepler-laws', 2, 3);
  state = recordQuizResult(state, 'kepler-laws', 1, 3); // Should retain higher best score
  assert.equal(state.quizRecords['kepler-laws'].bestScore, 2);
  assert.ok(state.completedLessonIds.includes('kepler-laws'));

  state = incrementSimulationsRun(state);
  assert.equal(state.simulationsRunCount, 1);

  const mastery = computeOverallMasteryPercent(state, {
    totalObjects: 10,
    totalChapters: 10,
    totalLessons: 5,
  });
  assert.ok(mastery > 0 && mastery <= 100);
});
