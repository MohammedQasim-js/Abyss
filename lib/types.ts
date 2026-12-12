export type ModuleId = 'explorer' | 'physics' | 'journeys' | 'hub' | 'companion';

export type SceneId =
  | 'solar-system'
  | 'saturn-rings'
  | 'sagittarius-a'
  | 'trappist-1'
  | 'crab-pulsar';

export type PhysicsLabId = 'orbital' | 'lensing' | 'relativity' | 'stellar';

export type LearningDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type LessonTopicCategory =
  | 'Gravity'
  | 'Black Holes'
  | 'Stars & Stellar Evolution'
  | 'Galaxies'
  | 'Exoplanets'
  | 'Orbital Mechanics'
  | 'Gravitational Lensing'
  | 'Space-Time & Relativity';

export type LessonIllustrationKey =
  | 'gravity-well'
  | 'black-hole-anatomy'
  | 'stellar-lifecycle'
  | 'galaxy-rotation'
  | 'exoplanet-transit'
  | 'orbital-ellipse'
  | 'lensing-optics'
  | 'spacetime-dilation';

export type JourneyInteractiveType =
  | 'bh-approach'
  | 'bh-lensing'
  | 'bh-time-dilation'
  | 'bh-event-horizon'
  | 'bh-observer-perspectives'
  | 'none';

export interface ScientificMetric {
  label: string;
  value: string;
  unit?: string;
  basis: 'observed' | 'model-derived';
}

export interface CelestialObject {
  id: string;
  sceneId: SceneId;
  name: string;
  classification: string;
  constellationOrRegion: string;
  distanceLabel: string;
  summary: string;
  scientificNote: string;
  visualizationNote: string;
  sourceCitation: string;
  metrics: ScientificMetric[];
  accentHex: string;
  relatedLab?: {
    labId: PhysicsLabId;
    presetId: string;
    label: string;
  };
  suggestedQuestions: string[];
}

export interface SceneEnvironment {
  id: SceneId;
  name: string;
  shortName: string;
  region: string;
  tagline: string;
  scaleDisclaimer: string;
  sourceCitation: string;
  defaultFocusId: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  /** Explanation shown when the learner selects the correct option */
  correctExplanation: string;
  /** Specific explanation for each option (index-aligned with options); incorrect indices explain why that option is wrong */
  optionFeedback: string[];
}

export interface JourneyCheckpoint {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  optionFeedback?: string[];
}

export interface JourneyChapter {
  id: string;
  chapterNumber: number;
  title: string;
  coordinateLabel: string;
  distanceFromEarth: string;
  /** Short narrative introduction setting the story scene */
  narrative: string;
  /** Deeper scientific explanation grounded in observational/theoretical astrophysics */
  scientificExplanation: string;
  keyTakeaway: string;
  scientificFact: string;
  sourceCitation: string;
  /** Explicit disclosure distinguishing artistic storytelling visuals from exact scientific representation */
  representationBasis: 'Artistic Visualization' | 'Simplified Scientific Model' | 'Hybrid Artistic & Schematic';
  representationNote: string;
  interactiveType?: JourneyInteractiveType;
  sceneLink?: {
    sceneId: SceneId;
    objectId?: string;
    label: string;
  };
  labLink?: {
    labId: PhysicsLabId;
    presetId?: string;
    label: string;
  };
  checkpoint: JourneyCheckpoint;
}

export interface CosmicJourney {
  id: string;
  aliases?: string[];
  featured?: boolean;
  title: string;
  subtitle: string;
  durationLabel: string;
  difficulty: LearningDifficulty;
  imageKey: 'outer_giants' | 'event_horizon' | 'exoplanet_worlds';
  imageAlt: string;
  overview: string;
  learningObjectives: string[];
  chapters: JourneyChapter[];
  /** Multi-question knowledge check at the end of the journey */
  quiz: QuizQuestion[];
}

export interface LessonSection {
  heading: string;
  body: string;
  formula?: string;
  formulaLabel?: string;
  keyPoint?: string;
}

export interface LessonSimulationLink {
  labId: PhysicsLabId;
  presetId?: string;
  title: string;
  description: string;
}

export interface AstronomyLesson {
  id: string;
  title: string;
  category: LessonTopicCategory;
  difficulty: LearningDifficulty;
  featured?: boolean;
  readMinutes: number;
  summary: string;
  introExplanation: string;
  learningObjectives: string[];
  illustrationKey: LessonIllustrationKey;
  illustrationCaption: string;
  illustrationBasis: 'Simplified Scientific Diagram' | 'Schematic Illustration';
  sourceCitation: string;
  sections: LessonSection[];
  relatedSceneId?: SceneId;
  relatedExplorerSlugs?: string[];
  relatedLabId?: PhysicsLabId;
  relatedSimulations: LessonSimulationLink[];
  quiz: QuizQuestion[];
}

export interface QuizRecord {
  /** Lesson ID or Journey ID (e.g. 'kepler-laws' or 'journey:into-the-abyss') */
  lessonId: string;
  kind?: 'lesson' | 'journey';
  title?: string;
  bestScore: number;
  lastScore?: number;
  attempts?: number;
  totalQuestions: number;
  completedAt: string;
}

export interface QuizAttempt {
  id: string;
  targetId: string;
  kind: 'lesson' | 'journey';
  title: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}

export interface JourneyResumeState {
  currentStageIndex: number;
  paused: boolean;
  lastVisitedAt: string;
}

export interface LearningProgress {
  exploredObjectIds: string[];
  completedChapterIds: string[];
  completedJourneyIds: string[];
  journeyStates: Record<string, JourneyResumeState>;
  completedLessonIds: string[];
  recentlyViewedLessonIds: string[];
  quizRecords: Record<string, QuizRecord>;
  quizAttempts: QuizAttempt[];
  bookmarkedObjectIds: string[];
  simulationsRunCount: number;
  lastActiveModule: ModuleId;
}

export interface CompanionContextPayload {
  sourceModule: ModuleId;
  currentPage?: string;
  title: string;
  summary: string;
  scientificFacts: string[];
  selectedObject?: {
    id: string;
    name: string;
    category?: string;
    classification?: string;
  };
  currentJourney?: {
    id: string;
    title: string;
    stageNumber?: number;
    totalStages?: number;
    stageTitle?: string;
  };
  currentLesson?: {
    id: string;
    title: string;
    category?: string;
    difficulty?: LearningDifficulty;
  };
  difficultyLevel?: LearningDifficulty;
  simulationSnapshot?: {
    labName: string;
    parameters: Record<string, string>;
    computedResults: Record<string, string>;
    assumptions: string[];
  };
  suggestedPrompts: string[];
}

export interface CompanionMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contextTitle?: string;
  timestamp: string;
  isDemo?: boolean;
  model?: string;
}

export interface ExoplanetRecord {
  name: string;
  hostStar: string;
  orbitalPeriodDays: number;
  semiMajorAxisAu: number | null;
  radiusEarth: number | null;
  massEarth: number | null;
  equilibriumTempK: number | null;
  distanceParsecs: number | null;
  discoveryMethod: string;
  discoveryYear: number;
  discoveryFacility?: string | null;
  stellarType?: string | null;
  stellarTempK?: number | null;
}
