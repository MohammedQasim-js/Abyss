import test from 'node:test';
import assert from 'node:assert/strict';
import { COSMIC_JOURNEYS, getJourneyBySlug } from '@/lib/data/journeys';
import {
  ASTRONOMY_LESSONS,
  LESSON_TOPIC_CATEGORIES,
  getLessonBySlug,
} from '@/lib/data/curriculum';
import { evaluateQuizOption, evaluateQuizSummary } from '@/lib/learning/quiz-engine';
import { filterLessons, getRecommendedLessons } from '@/lib/learning/recommendations';
import {
  DEFAULT_PROGRESS,
  recordJourneyCompleted,
  recordJourneyStageState,
  recordLessonViewed,
  recordQuizResult,
} from '@/lib/storage';

test('Featured black hole journey "Into the Abyss" has all 5 required stages and preserves event-horizon alias', () => {
  const featured = getJourneyBySlug('into-the-abyss');
  assert.ok(featured, 'into-the-abyss journey must exist');
  assert.equal(
    featured.title,
    'Into the Abyss: A Journey Around a Black Hole'
  );
  assert.equal(featured.chapters.length, 5);
  assert.deepEqual(
    featured.chapters.map((c) => c.title),
    [
      'The Approach',
      'The Bending of Light',
      'Time Runs Differently',
      'The Event Horizon',
      "The Observer's Perspective",
    ]
  );

  // Preserved legacy alias from Overview and Cosmic Explorer
  const aliasMatch = getJourneyBySlug('event-horizon');
  assert.equal(aliasMatch?.id, 'into-the-abyss');
});

test('Learning Hub curriculum covers all 8 required astronomy topics and Beginner/Intermediate/Advanced levels', () => {
  const presentCategories = new Set(ASTRONOMY_LESSONS.map((l) => l.category));
  for (const requiredCategory of LESSON_TOPIC_CATEGORIES) {
    assert.ok(
      presentCategories.has(requiredCategory),
      `Missing lesson topic category: ${requiredCategory}`
    );
  }

  const difficulties = new Set(ASTRONOMY_LESSONS.map((l) => l.difficulty));
  assert.ok(difficulties.has('Beginner'));
  assert.ok(difficulties.has('Intermediate'));
  assert.ok(difficulties.has('Advanced'));
  assert.ok(getLessonBySlug('gravity-foundations'));
  assert.ok(getLessonBySlug('kepler-laws'));
});

test('Every lesson quiz and journey quiz provides specific per-option feedback for both right and wrong answers', () => {
  const allQuizzes = [
    ...ASTRONOMY_LESSONS.flatMap((l) => l.quiz),
    ...COSMIC_JOURNEYS.flatMap((j) => j.quiz),
  ];

  assert.ok(allQuizzes.length >= 30);

  for (const q of allQuizzes) {
    assert.ok(q.options.length >= 3, `Question ${q.id} must have >= 3 options`);
    assert.ok(
      q.correctIndex >= 0 && q.correctIndex < q.options.length,
      `Question ${q.id} has invalid correctIndex`
    );
    assert.equal(
      q.optionFeedback.length,
      q.options.length,
      `Question ${q.id} must have per-option feedback aligned with every option`
    );
    for (let idx = 0; idx < q.options.length; idx += 1) {
      const evalRes = evaluateQuizOption(q, idx);
      assert.equal(evalRes.isCorrect, idx === q.correctIndex);
      assert.ok(
        evalRes.selectedFeedback.trim().length > 15,
        `Question ${q.id} option ${idx} needs meaningful explanation`
      );
    }
  }
});

test('Quiz summary evaluates scores and mastery labels accurately', () => {
  const lesson = getLessonBySlug('gravity-foundations')!;
  const selections: Record<string, number> = {};
  lesson.quiz.forEach((q, idx) => {
    selections[q.id] = idx === 0 ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
  });

  const summary = evaluateQuizSummary(lesson.quiz, selections);
  assert.equal(summary.totalQuestions, 3);
  assert.equal(summary.answeredCount, 3);
  assert.equal(summary.score, 1);
  assert.equal(summary.isComplete, true);
  assert.equal(summary.masteryLabel, 'Keep Exploring');
});

test('Learning Hub search, filters, and personalized recommendations work deterministically', () => {
  const bySearch = filterLessons(ASTRONOMY_LESSONS, {
    query: 'Einstein ring',
    category: 'All',
    difficulty: 'All',
  });
  assert.ok(bySearch.some((l) => l.id === 'gravitational-lensing-optics'));

  const byDifficulty = filterLessons(ASTRONOMY_LESSONS, {
    query: '',
    category: 'All',
    difficulty: 'Advanced',
  });
  assert.ok(byDifficulty.length >= 2);
  assert.ok(byDifficulty.every((l) => l.difficulty === 'Advanced'));

  const progressWithSgrA = {
    ...DEFAULT_PROGRESS,
    exploredObjectIds: ['sagittarius-a', 'm87-star'],
    completedLessonIds: ['gravity-foundations'],
  };
  const recs = getRecommendedLessons(ASTRONOMY_LESSONS, progressWithSgrA, 3);
  assert.equal(recs.length, 3);
  assert.ok(!recs.some((l) => l.id === 'gravity-foundations'));
});

test('Progress reducers track journey resume states, completed journeys, recently viewed lessons, and quiz attempt logs', () => {
  let state = { ...DEFAULT_PROGRESS };
  state = recordJourneyStageState(state, 'into-the-abyss', 2, true);
  assert.equal(state.journeyStates['into-the-abyss'].currentStageIndex, 2);
  assert.equal(state.journeyStates['into-the-abyss'].paused, true);

  state = recordJourneyCompleted(state, 'into-the-abyss');
  assert.ok(state.completedJourneyIds.includes('into-the-abyss'));

  state = recordLessonViewed(state, 'gravity-foundations');
  state = recordLessonViewed(state, 'galaxies-cosmic-web');
  state = recordLessonViewed(state, 'gravity-foundations');
  assert.deepEqual(state.recentlyViewedLessonIds, [
    'gravity-foundations',
    'galaxies-cosmic-web',
  ]);

  state = recordQuizResult(state, 'journey:into-the-abyss', 3, 4, {
    kind: 'journey',
    title: 'Into the Abyss Quiz',
  });
  state = recordQuizResult(state, 'journey:into-the-abyss', 4, 4, {
    kind: 'journey',
    title: 'Into the Abyss Quiz',
  });
  assert.equal(state.quizRecords['journey:into-the-abyss'].attempts, 2);
  assert.equal(state.quizRecords['journey:into-the-abyss'].bestScore, 4);
  assert.equal(state.quizAttempts.length, 2);
  // Journey quiz should not falsely mark a lesson ID in completedLessonIds
  assert.ok(!state.completedLessonIds.includes('journey:into-the-abyss'));
});
