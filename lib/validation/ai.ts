import type { CompanionContextPayload, LearningDifficulty } from '@/lib/types';
import {
  hasKey,
  hasOnlyKeys,
  isIntegerInRange,
  isPlainObject,
  isValidRecordKey,
  type ValidationResult,
} from '@/lib/validation/core';

const MODULE_IDS = ['explorer', 'physics', 'journeys', 'hub', 'companion'] as const;
const DIFFICULTIES: readonly LearningDifficulty[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

const CONTEXT_KEYS = [
  'sourceModule',
  'currentPage',
  'title',
  'summary',
  'scientificFacts',
  'selectedObject',
  'currentJourney',
  'currentLesson',
  'difficultyLevel',
  'simulationSnapshot',
  'suggestedPrompts',
] as const;

export function isValidDifficulty(value: unknown): value is LearningDifficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);
}

function invalid(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

function boundedText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

function validateStringList(
  value: unknown,
  field: string,
  maxItems: number,
  maxItemLength: number
): ValidationResult<string[]> {
  if (!Array.isArray(value)) {
    return invalid(`${field} must be an array of strings.`);
  }
  if (value.length > maxItems * 4) {
    return invalid(`${field} contains too many entries.`);
  }
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') {
      return invalid(`${field} must contain only strings.`);
    }
    const cleaned = boundedText(item, maxItemLength);
    if (cleaned) result.push(cleaned);
    if (result.length >= maxItems) break;
  }
  return { ok: true, data: result };
}

function validateStringRecord(
  value: unknown,
  field: string,
  maxEntries: number,
  maxValueLength: number
): ValidationResult<Record<string, string>> {
  if (!isPlainObject(value)) {
    return invalid(`${field} must be an object.`);
  }
  const entries = Object.entries(value);
  if (entries.length > maxEntries) {
    return invalid(`${field} exceeds the ${maxEntries} entry limit.`);
  }
  const result: Record<string, string> = {};
  for (const [key, rawValue] of entries) {
    if (!isValidRecordKey(key, 64)) {
      return invalid(`${field} contains an invalid key.`);
    }
    let cleaned: string | null = null;
    if (typeof rawValue === 'string') {
      cleaned = boundedText(rawValue, maxValueLength);
    } else if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      cleaned = boundedText(String(rawValue), maxValueLength);
    } else {
      return invalid(`${field} values must be strings or finite numbers.`);
    }
    if (!cleaned) continue;
    result[key] = cleaned;
  }
  return { ok: true, data: result };
}

export function validateCompanionContext(
  raw: unknown
): ValidationResult<CompanionContextPayload | null> {
  if (raw === undefined || raw === null) {
    return { ok: true, data: null };
  }
  if (!isPlainObject(raw)) {
    return invalid('Invalid context payload.');
  }
  if (!hasOnlyKeys(raw, CONTEXT_KEYS)) {
    return invalid('Context payload contains an unknown field.');
  }

  let sourceModule: CompanionContextPayload['sourceModule'] = 'explorer';
  if (hasKey(raw, 'sourceModule')) {
    if (
      typeof raw.sourceModule !== 'string' ||
      !(MODULE_IDS as readonly string[]).includes(raw.sourceModule)
    ) {
      return invalid('Context sourceModule is invalid.');
    }
    sourceModule = raw.sourceModule as CompanionContextPayload['sourceModule'];
  }

  let currentPage: string | undefined;
  if (hasKey(raw, 'currentPage') && raw.currentPage !== undefined) {
    if (typeof raw.currentPage !== 'string') {
      return invalid('Context currentPage must be a string.');
    }
    currentPage = boundedText(raw.currentPage, 120) ?? undefined;
  }

  let title = 'ABYSS Observatory';
  if (hasKey(raw, 'title') && raw.title !== undefined) {
    if (typeof raw.title !== 'string') {
      return invalid('Context title must be a string.');
    }
    title = boundedText(raw.title, 180) ?? title;
  }

  let summary = '';
  if (hasKey(raw, 'summary') && raw.summary !== undefined) {
    if (typeof raw.summary !== 'string') {
      return invalid('Context summary must be a string.');
    }
    summary = boundedText(raw.summary, 600) ?? '';
  }

  let scientificFacts: string[] = [];
  if (hasKey(raw, 'scientificFacts') && raw.scientificFacts !== undefined) {
    const facts = validateStringList(raw.scientificFacts, 'scientificFacts', 10, 280);
    if (!facts.ok) return facts;
    scientificFacts = facts.data;
  }

  let suggestedPrompts: string[] = [];
  if (hasKey(raw, 'suggestedPrompts') && raw.suggestedPrompts !== undefined) {
    const prompts = validateStringList(
      raw.suggestedPrompts,
      'suggestedPrompts',
      6,
      180
    );
    if (!prompts.ok) return prompts;
    suggestedPrompts = prompts.data;
  }

  let selectedObject: CompanionContextPayload['selectedObject'];
  if (hasKey(raw, 'selectedObject') && raw.selectedObject !== undefined) {
    if (!isPlainObject(raw.selectedObject)) {
      return invalid('Context selectedObject must be an object.');
    }
    if (
      !hasOnlyKeys(raw.selectedObject, ['id', 'name', 'category', 'classification'])
    ) {
      return invalid('Context selectedObject contains an unknown field.');
    }
    const id = boundedText(raw.selectedObject.id, 80);
    const name = boundedText(raw.selectedObject.name, 120);
    if (!id || !name) {
      return invalid('Context selectedObject requires valid id and name.');
    }
    if (
      hasKey(raw.selectedObject, 'category') &&
      raw.selectedObject.category !== undefined &&
      typeof raw.selectedObject.category !== 'string'
    ) {
      return invalid('Context selectedObject category must be a string.');
    }
    if (
      hasKey(raw.selectedObject, 'classification') &&
      raw.selectedObject.classification !== undefined &&
      typeof raw.selectedObject.classification !== 'string'
    ) {
      return invalid('Context selectedObject classification must be a string.');
    }
    selectedObject = {
      id,
      name,
      category:
        typeof raw.selectedObject.category === 'string'
          ? boundedText(raw.selectedObject.category, 60) ?? undefined
          : undefined,
      classification:
        typeof raw.selectedObject.classification === 'string'
          ? boundedText(raw.selectedObject.classification, 120) ?? undefined
          : undefined,
    };
  }

  let currentJourney: CompanionContextPayload['currentJourney'];
  if (hasKey(raw, 'currentJourney') && raw.currentJourney !== undefined) {
    if (!isPlainObject(raw.currentJourney)) {
      return invalid('Context currentJourney must be an object.');
    }
    if (
      !hasOnlyKeys(raw.currentJourney, [
        'id',
        'title',
        'stageNumber',
        'totalStages',
        'stageTitle',
      ])
    ) {
      return invalid('Context currentJourney contains an unknown field.');
    }
    const id = boundedText(raw.currentJourney.id, 80);
    const journeyTitle = boundedText(raw.currentJourney.title, 160);
    if (!id || !journeyTitle) {
      return invalid('Context currentJourney requires valid id and title.');
    }
    if (
      hasKey(raw.currentJourney, 'stageNumber') &&
      raw.currentJourney.stageNumber !== undefined &&
      !isIntegerInRange(raw.currentJourney.stageNumber, 1, 50)
    ) {
      return invalid('Context currentJourney stageNumber is out of range.');
    }
    if (
      hasKey(raw.currentJourney, 'totalStages') &&
      raw.currentJourney.totalStages !== undefined &&
      !isIntegerInRange(raw.currentJourney.totalStages, 1, 50)
    ) {
      return invalid('Context currentJourney totalStages is out of range.');
    }
    if (
      hasKey(raw.currentJourney, 'stageTitle') &&
      raw.currentJourney.stageTitle !== undefined &&
      typeof raw.currentJourney.stageTitle !== 'string'
    ) {
      return invalid('Context currentJourney stageTitle must be a string.');
    }
    currentJourney = {
      id,
      title: journeyTitle,
      stageNumber:
        typeof raw.currentJourney.stageNumber === 'number'
          ? raw.currentJourney.stageNumber
          : undefined,
      totalStages:
        typeof raw.currentJourney.totalStages === 'number'
          ? raw.currentJourney.totalStages
          : undefined,
      stageTitle:
        typeof raw.currentJourney.stageTitle === 'string'
          ? boundedText(raw.currentJourney.stageTitle, 140) ?? undefined
          : undefined,
    };
  }

  let currentLesson: CompanionContextPayload['currentLesson'];
  if (hasKey(raw, 'currentLesson') && raw.currentLesson !== undefined) {
    if (!isPlainObject(raw.currentLesson)) {
      return invalid('Context currentLesson must be an object.');
    }
    if (
      !hasOnlyKeys(raw.currentLesson, ['id', 'title', 'category', 'difficulty'])
    ) {
      return invalid('Context currentLesson contains an unknown field.');
    }
    const id = boundedText(raw.currentLesson.id, 80);
    const lessonTitle = boundedText(raw.currentLesson.title, 160);
    if (!id || !lessonTitle) {
      return invalid('Context currentLesson requires valid id and title.');
    }
    if (
      hasKey(raw.currentLesson, 'category') &&
      raw.currentLesson.category !== undefined &&
      typeof raw.currentLesson.category !== 'string'
    ) {
      return invalid('Context currentLesson category must be a string.');
    }
    if (
      hasKey(raw.currentLesson, 'difficulty') &&
      raw.currentLesson.difficulty !== undefined &&
      !isValidDifficulty(raw.currentLesson.difficulty)
    ) {
      return invalid('Context currentLesson difficulty is invalid.');
    }
    currentLesson = {
      id,
      title: lessonTitle,
      category:
        typeof raw.currentLesson.category === 'string'
          ? boundedText(raw.currentLesson.category, 80) ?? undefined
          : undefined,
      difficulty: isValidDifficulty(raw.currentLesson.difficulty)
        ? raw.currentLesson.difficulty
        : undefined,
    };
  }

  let difficultyLevel: LearningDifficulty | undefined;
  if (hasKey(raw, 'difficultyLevel') && raw.difficultyLevel !== undefined) {
    if (!isValidDifficulty(raw.difficultyLevel)) {
      return invalid('Context difficultyLevel is invalid.');
    }
    difficultyLevel = raw.difficultyLevel;
  }

  let simulationSnapshot: CompanionContextPayload['simulationSnapshot'];
  if (hasKey(raw, 'simulationSnapshot') && raw.simulationSnapshot !== undefined) {
    if (!isPlainObject(raw.simulationSnapshot)) {
      return invalid('Context simulationSnapshot must be an object.');
    }
    if (
      !hasOnlyKeys(raw.simulationSnapshot, [
        'labName',
        'parameters',
        'computedResults',
        'assumptions',
      ])
    ) {
      return invalid('Context simulationSnapshot contains an unknown field.');
    }
    const labName = boundedText(raw.simulationSnapshot.labName, 120);
    if (!labName) {
      return invalid('Context simulationSnapshot requires a valid labName.');
    }
    let parameters: Record<string, string> = {};
    if (hasKey(raw.simulationSnapshot, 'parameters') && raw.simulationSnapshot.parameters !== undefined) {
      const validated = validateStringRecord(
        raw.simulationSnapshot.parameters,
        'simulationSnapshot.parameters',
        12,
        120
      );
      if (!validated.ok) return validated;
      parameters = validated.data;
    }
    let computedResults: Record<string, string> = {};
    if (
      hasKey(raw.simulationSnapshot, 'computedResults') &&
      raw.simulationSnapshot.computedResults !== undefined
    ) {
      const validated = validateStringRecord(
        raw.simulationSnapshot.computedResults,
        'simulationSnapshot.computedResults',
        12,
        120
      );
      if (!validated.ok) return validated;
      computedResults = validated.data;
    }
    let assumptions: string[] = [];
    if (
      hasKey(raw.simulationSnapshot, 'assumptions') &&
      raw.simulationSnapshot.assumptions !== undefined
    ) {
      const validated = validateStringList(
        raw.simulationSnapshot.assumptions,
        'simulationSnapshot.assumptions',
        6,
        240
      );
      if (!validated.ok) return validated;
      assumptions = validated.data;
    }
    simulationSnapshot = { labName, parameters, computedResults, assumptions };
  }

  return {
    ok: true,
    data: {
      sourceModule,
      currentPage,
      title,
      summary,
      scientificFacts,
      selectedObject,
      currentJourney,
      currentLesson,
      difficultyLevel,
      simulationSnapshot,
      suggestedPrompts,
    },
  };
}
