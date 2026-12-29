import { cache } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import {
  ALL_DOSSIER_OBJECTS,
  EXPLORER_CATEGORIES,
  EXPLORER_OBJECTS,
  EXTENDED_DOSSIER_OBJECTS,
  getExplorerObjectBySlug,
  type ExplorerCategory,
  type ExplorerObject,
} from '@/lib/data/explorer-objects';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { getSupabasePublicConfig } from '@/lib/supabase/config';
import type {
  AstronomyLesson,
  CosmicJourney,
  JourneyChapter,
  LearningDifficulty,
  QuizQuestion,
} from '@/lib/types';

interface DbCelestialObjectRow {
  slug: string;
  name: string;
  category: string;
  description: string;
  scientific_data: Record<string, unknown> | null;
  image_url: string | null;
}

interface DbLearningModuleRow {
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  content: Record<string, unknown> | null;
}

interface DbJourneyStepRow {
  title: string;
  sequence_number: number;
  content: Record<string, unknown> | null;
}

interface DbJourneyRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  estimated_duration: string;
  metadata?: Record<string, unknown> | null;
  journey_steps?: DbJourneyStepRow[] | null;
}

const LEGACY_SEED_SLUGS = new Set([
  'sagittarius-a-star',
  'gravity-spacetime',
  'black-holes-horizons',
  'gravitational-lensing',
]);

const EXTENDED_SLUGS = new Set(EXTENDED_DOSSIER_OBJECTS.map((o) => o.slug));

function createPublicCatalogClient(): SupabaseClient | null {
  // The root layout forces dynamic rendering for per-request CSP nonces, so
  // build-time catalog probes are discarded. Skip remote calls during build so
  // cold builds do not depend on Supabase latency or availability.
  if (process.env.NEXT_PHASE === 'phase-production-build') return null;

  const config = getSupabasePublicConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: init?.signal ?? AbortSignal.timeout(1500),
        }),
    },
  });
}

function asDifficulty(val: unknown, fallback: LearningDifficulty): LearningDifficulty {
  return val === 'Beginner' || val === 'Intermediate' || val === 'Advanced'
    ? val
    : fallback;
}

function asCategory(val: unknown, fallback: ExplorerCategory): ExplorerCategory {
  return typeof val === 'string' &&
    (EXPLORER_CATEGORIES as readonly string[]).includes(val)
    ? (val as ExplorerCategory)
    : fallback;
}

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asStringArray(val: unknown, fallback: string[]): string[] {
  return Array.isArray(val) && val.every((v) => typeof v === 'string')
    ? (val as string[])
    : fallback;
}

function mergeCelestialRow(
  row: DbCelestialObjectRow,
  fallback?: ExplorerObject
): ExplorerObject | null {
  const data = asRecord(row.scientific_data);
  if (!fallback) {
    if (LEGACY_SEED_SLUGS.has(row.slug)) return null;
    if (
      typeof data.imageKey !== 'string' ||
      typeof data.modelPreset !== 'string' ||
      !Array.isArray(data.overview) ||
      data.isExtendedDossier === true
    ) {
      return null;
    }
    return {
      id: typeof data.id === 'string' ? data.id : row.slug,
      slug: row.slug,
      name: row.name,
      catalogDesignation:
        typeof data.catalogDesignation === 'string' ? data.catalogDesignation : row.name,
      category: asCategory(row.category, 'Stars'),
      classification:
        typeof data.classification === 'string' ? data.classification : row.category,
      region: typeof data.region === 'string' ? data.region : 'Deep Space',
      featured: typeof data.featured === 'boolean' ? data.featured : false,
      heroShowcase: typeof data.heroShowcase === 'boolean' ? data.heroShowcase : false,
      imageKey: data.imageKey as ExplorerObject['imageKey'],
      imageAlt: typeof data.imageAlt === 'string' ? data.imageAlt : row.name,
      modelPreset: data.modelPreset as ExplorerObject['modelPreset'],
      illustrativeNote:
        typeof data.illustrativeNote === 'string' ? data.illustrativeNote : '',
      shortDescription: row.description,
      overview: asStringArray(data.overview, [row.description]),
      keyFacts: Array.isArray(data.keyFacts)
        ? (data.keyFacts as ExplorerObject['keyFacts'])
        : [],
      scientificSignificance:
        typeof data.scientificSignificance === 'string' ? data.scientificSignificance : '',
      interestingDiscoveries: asStringArray(data.interestingDiscoveries, []),
      relatedSlugs: asStringArray(data.relatedSlugs, []),
      suggestedJourneyIds: asStringArray(data.suggestedJourneyIds, []),
      relatedSimulation:
        data.relatedSimulation && typeof data.relatedSimulation === 'object'
          ? (data.relatedSimulation as ExplorerObject['relatedSimulation'])
          : undefined,
      suggestedQuestions: asStringArray(data.suggestedQuestions, []),
      searchKeywords: asStringArray(data.searchKeywords, []),
      sourceCitation: typeof data.sourceCitation === 'string' ? data.sourceCitation : 'ABYSS Observatory',
    };
  }

  const base = fallback;
  return {
    ...base,
    slug: row.slug || base.slug,
    id: typeof data.id === 'string' ? data.id : base.id,
    name: row.name || base.name,
    category: asCategory(row.category, base.category),
    shortDescription: row.description || base.shortDescription,
    catalogDesignation:
      typeof data.catalogDesignation === 'string'
        ? data.catalogDesignation
        : base.catalogDesignation,
    classification:
      typeof data.classification === 'string'
        ? data.classification
        : base.classification,
    region: typeof data.region === 'string' ? data.region : base.region,
    featured: typeof data.featured === 'boolean' ? data.featured : base.featured,
    heroShowcase:
      typeof data.heroShowcase === 'boolean' ? data.heroShowcase : base.heroShowcase,
    imageKey:
      typeof data.imageKey === 'string'
        ? (data.imageKey as ExplorerObject['imageKey'])
        : base.imageKey,
    imageAlt: typeof data.imageAlt === 'string' ? data.imageAlt : base.imageAlt,
    modelPreset:
      typeof data.modelPreset === 'string'
        ? (data.modelPreset as ExplorerObject['modelPreset'])
        : base.modelPreset,
    illustrativeNote:
      typeof data.illustrativeNote === 'string'
        ? data.illustrativeNote
        : base.illustrativeNote,
    overview: asStringArray(data.overview, base.overview),
    keyFacts: Array.isArray(data.keyFacts)
      ? (data.keyFacts as ExplorerObject['keyFacts'])
      : base.keyFacts,
    scientificSignificance:
      typeof data.scientificSignificance === 'string'
        ? data.scientificSignificance
        : base.scientificSignificance,
    interestingDiscoveries: asStringArray(
      data.interestingDiscoveries,
      base.interestingDiscoveries
    ),
    relatedSlugs: asStringArray(data.relatedSlugs, base.relatedSlugs),
    suggestedJourneyIds: asStringArray(
      data.suggestedJourneyIds,
      base.suggestedJourneyIds
    ),
    relatedSimulation:
      data.relatedSimulation && typeof data.relatedSimulation === 'object'
        ? (data.relatedSimulation as ExplorerObject['relatedSimulation'])
        : data.relatedSimulation === null
          ? undefined
          : base.relatedSimulation,
    suggestedQuestions: asStringArray(
      data.suggestedQuestions,
      base.suggestedQuestions
    ),
    searchKeywords: asStringArray(data.searchKeywords, base.searchKeywords),
    sourceCitation:
      typeof data.sourceCitation === 'string'
        ? data.sourceCitation
        : base.sourceCitation,
  };
}

function mergeLearningModuleRow(
  row: DbLearningModuleRow,
  fallback?: AstronomyLesson
): AstronomyLesson | null {
  const content = asRecord(row.content);
  if (!fallback) {
    if (LEGACY_SEED_SLUGS.has(row.slug)) return null;
    if (
      !Array.isArray(content.sections) ||
      !Array.isArray(content.quiz) ||
      typeof content.category !== 'string' ||
      typeof content.illustrationKey !== 'string'
    ) {
      return null;
    }
    return {
      id: row.slug,
      title: row.title,
      category: content.category as AstronomyLesson['category'],
      difficulty: asDifficulty(row.difficulty, 'Intermediate'),
      featured: typeof content.featured === 'boolean' ? content.featured : false,
      readMinutes: typeof content.readMinutes === 'number' ? content.readMinutes : 5,
      summary: row.description,
      introExplanation:
        typeof content.introExplanation === 'string' ? content.introExplanation : row.description,
      learningObjectives: asStringArray(content.learningObjectives, []),
      illustrationKey: content.illustrationKey as AstronomyLesson['illustrationKey'],
      illustrationCaption:
        typeof content.illustrationCaption === 'string' ? content.illustrationCaption : '',
      illustrationBasis:
        content.illustrationBasis === 'Schematic Illustration'
          ? 'Schematic Illustration'
          : 'Simplified Scientific Diagram',
      sourceCitation:
        typeof content.sourceCitation === 'string'
          ? content.sourceCitation
          : 'ABYSS Observatory',
      relatedSceneId:
        typeof content.relatedSceneId === 'string'
          ? (content.relatedSceneId as AstronomyLesson['relatedSceneId'])
          : undefined,
      relatedExplorerSlugs: asStringArray(content.relatedExplorerSlugs, []),
      relatedLabId:
        typeof content.relatedLabId === 'string'
          ? (content.relatedLabId as AstronomyLesson['relatedLabId'])
          : undefined,
      relatedSimulations: Array.isArray(content.relatedSimulations)
        ? (content.relatedSimulations as AstronomyLesson['relatedSimulations'])
        : [],
      sections: content.sections as AstronomyLesson['sections'],
      quiz: content.quiz as QuizQuestion[],
    };
  }
  const base = fallback;
  return {
    ...base,
    id: row.slug || base.id,
    title: row.title || base.title,
    summary: row.description || base.summary,
    difficulty: asDifficulty(row.difficulty, base.difficulty),
    category:
      typeof content.category === 'string'
        ? (content.category as AstronomyLesson['category'])
        : base.category,
    featured:
      typeof content.featured === 'boolean' ? content.featured : base.featured,
    readMinutes:
      typeof content.readMinutes === 'number'
        ? content.readMinutes
        : base.readMinutes,
    introExplanation:
      typeof content.introExplanation === 'string'
        ? content.introExplanation
        : base.introExplanation,
    learningObjectives: asStringArray(
      content.learningObjectives,
      base.learningObjectives
    ),
    illustrationKey:
      typeof content.illustrationKey === 'string'
        ? (content.illustrationKey as AstronomyLesson['illustrationKey'])
        : base.illustrationKey,
    illustrationCaption:
      typeof content.illustrationCaption === 'string'
        ? content.illustrationCaption
        : base.illustrationCaption,
    illustrationBasis:
      content.illustrationBasis === 'Simplified Scientific Diagram' ||
      content.illustrationBasis === 'Schematic Illustration'
        ? content.illustrationBasis
        : base.illustrationBasis,
    sourceCitation:
      typeof content.sourceCitation === 'string'
        ? content.sourceCitation
        : base.sourceCitation,
    relatedSceneId:
      typeof content.relatedSceneId === 'string'
        ? (content.relatedSceneId as AstronomyLesson['relatedSceneId'])
        : base.relatedSceneId,
    relatedExplorerSlugs: asStringArray(
      content.relatedExplorerSlugs,
      base.relatedExplorerSlugs ?? []
    ),
    relatedLabId:
      typeof content.relatedLabId === 'string'
        ? (content.relatedLabId as AstronomyLesson['relatedLabId'])
        : base.relatedLabId,
    relatedSimulations: Array.isArray(content.relatedSimulations)
      ? (content.relatedSimulations as AstronomyLesson['relatedSimulations'])
      : base.relatedSimulations,
    sections: Array.isArray(content.sections)
      ? (content.sections as AstronomyLesson['sections'])
      : base.sections,
    quiz: Array.isArray(content.quiz)
      ? (content.quiz as QuizQuestion[])
      : base.quiz,
  };
}

function mergeJourneyStep(
  step: DbJourneyStepRow,
  fallback?: JourneyChapter
): JourneyChapter | null {
  const content = asRecord(step.content);
  if (!fallback) {
    if (
      typeof content.id !== 'string' ||
      typeof content.narrative !== 'string' ||
      !content.checkpoint ||
      typeof content.checkpoint !== 'object'
    ) {
      return null;
    }
    return {
      id: content.id,
      chapterNumber: step.sequence_number,
      title: step.title,
      coordinateLabel:
        typeof content.coordinateLabel === 'string' ? content.coordinateLabel : '',
      distanceFromEarth:
        typeof content.distanceFromEarth === 'string' ? content.distanceFromEarth : '',
      narrative: content.narrative,
      scientificExplanation:
        typeof content.scientificExplanation === 'string'
          ? content.scientificExplanation
          : '',
      keyTakeaway: typeof content.keyTakeaway === 'string' ? content.keyTakeaway : '',
      scientificFact:
        typeof content.scientificFact === 'string' ? content.scientificFact : '',
      sourceCitation:
        typeof content.sourceCitation === 'string'
          ? content.sourceCitation
          : 'ABYSS Observatory',
      representationBasis:
        content.representationBasis === 'Simplified Scientific Model' ||
        content.representationBasis === 'Hybrid Artistic & Schematic'
          ? content.representationBasis
          : 'Artistic Visualization',
      representationNote:
        typeof content.representationNote === 'string'
          ? content.representationNote
          : '',
      interactiveType:
        typeof content.interactiveType === 'string'
          ? (content.interactiveType as JourneyChapter['interactiveType'])
          : undefined,
      sceneLink:
        content.sceneLink && typeof content.sceneLink === 'object'
          ? (content.sceneLink as JourneyChapter['sceneLink'])
          : undefined,
      labLink:
        content.labLink && typeof content.labLink === 'object'
          ? (content.labLink as JourneyChapter['labLink'])
          : undefined,
      checkpoint: content.checkpoint as JourneyChapter['checkpoint'],
    };
  }
  const base = fallback;
  return {
    ...base,
    id: typeof content.id === 'string' ? content.id : base.id,
    chapterNumber:
      typeof step.sequence_number === 'number'
        ? step.sequence_number
        : base.chapterNumber,
    title: step.title || base.title,
    coordinateLabel:
      typeof content.coordinateLabel === 'string'
        ? content.coordinateLabel
        : base.coordinateLabel,
    distanceFromEarth:
      typeof content.distanceFromEarth === 'string'
        ? content.distanceFromEarth
        : base.distanceFromEarth,
    narrative:
      typeof content.narrative === 'string' ? content.narrative : base.narrative,
    scientificExplanation:
      typeof content.scientificExplanation === 'string'
        ? content.scientificExplanation
        : base.scientificExplanation,
    keyTakeaway:
      typeof content.keyTakeaway === 'string'
        ? content.keyTakeaway
        : base.keyTakeaway,
    scientificFact:
      typeof content.scientificFact === 'string'
        ? content.scientificFact
        : base.scientificFact,
    sourceCitation:
      typeof content.sourceCitation === 'string'
        ? content.sourceCitation
        : base.sourceCitation,
    representationBasis:
      content.representationBasis === 'Artistic Visualization' ||
      content.representationBasis === 'Simplified Scientific Model' ||
      content.representationBasis === 'Hybrid Artistic & Schematic'
        ? content.representationBasis
        : base.representationBasis,
    representationNote:
      typeof content.representationNote === 'string'
        ? content.representationNote
        : base.representationNote,
    interactiveType:
      typeof content.interactiveType === 'string'
        ? (content.interactiveType as JourneyChapter['interactiveType'])
        : base.interactiveType,
    sceneLink:
      content.sceneLink && typeof content.sceneLink === 'object'
        ? (content.sceneLink as JourneyChapter['sceneLink'])
        : content.sceneLink === null
          ? undefined
          : base.sceneLink,
    labLink:
      content.labLink && typeof content.labLink === 'object'
        ? (content.labLink as JourneyChapter['labLink'])
        : content.labLink === null
          ? undefined
          : base.labLink,
    checkpoint:
      content.checkpoint && typeof content.checkpoint === 'object'
        ? (content.checkpoint as JourneyChapter['checkpoint'])
        : base.checkpoint,
  };
}

function mergeJourneyRow(
  row: DbJourneyRow,
  fallback?: CosmicJourney
): CosmicJourney | null {
  const meta = asRecord(row.metadata);
  const steps = [...(row.journey_steps ?? [])].sort(
    (a, b) => a.sequence_number - b.sequence_number
  );

  if (!fallback) {
    if (
      typeof meta.subtitle !== 'string' ||
      (meta.imageKey !== 'outer_giants' &&
        meta.imageKey !== 'event_horizon' &&
        meta.imageKey !== 'exoplanet_worlds') ||
      !Array.isArray(meta.quiz) ||
      steps.length === 0
    ) {
      return null;
    }
    const chapters = steps
      .map((step) => mergeJourneyStep(step))
      .filter((c): c is JourneyChapter => Boolean(c));
    if (chapters.length === 0) return null;

    return {
      id: row.slug,
      aliases: asStringArray(meta.aliases, []),
      featured: typeof meta.featured === 'boolean' ? meta.featured : false,
      title: row.title,
      subtitle: meta.subtitle,
      durationLabel: row.estimated_duration,
      difficulty: asDifficulty(row.difficulty, 'Intermediate'),
      imageKey: meta.imageKey,
      imageAlt: typeof meta.imageAlt === 'string' ? meta.imageAlt : row.title,
      overview: row.description,
      learningObjectives: asStringArray(meta.learningObjectives, []),
      chapters,
      quiz: meta.quiz as QuizQuestion[],
    };
  }

  const base = fallback;
  const chapters: JourneyChapter[] =
    steps.length > 0
      ? steps
          .map((step) => {
            const matchChapter = base?.chapters.find(
              (c) => c.chapterNumber === step.sequence_number
            );
            return mergeJourneyStep(step, matchChapter);
          })
          .filter((c): c is JourneyChapter => Boolean(c))
      : base.chapters;

  return {
    ...base,
    id: row.slug || base.id,
    title: row.title || base.title,
    overview: row.description || base.overview,
    difficulty: asDifficulty(row.difficulty, base.difficulty),
    durationLabel: row.estimated_duration || base.durationLabel,
    aliases: asStringArray(meta.aliases, base?.aliases ?? []),
    featured:
      typeof meta.featured === 'boolean' ? meta.featured : base?.featured,
    subtitle:
      typeof meta.subtitle === 'string' ? meta.subtitle : base.subtitle,
    imageKey:
      meta.imageKey === 'outer_giants' ||
      meta.imageKey === 'event_horizon' ||
      meta.imageKey === 'exoplanet_worlds'
        ? meta.imageKey
        : base.imageKey,
    imageAlt:
      typeof meta.imageAlt === 'string' ? meta.imageAlt : base.imageAlt,
    learningObjectives: asStringArray(
      meta.learningObjectives,
      base.learningObjectives
    ),
    chapters: chapters.length > 0 ? chapters : base.chapters,
    quiz: Array.isArray(meta.quiz) ? (meta.quiz as QuizQuestion[]) : base.quiz,
  };
}

export const getPublicAllDossierObjects = cache(
  async (): Promise<ExplorerObject[]> => {
    const fallback = [...ALL_DOSSIER_OBJECTS];
    const supabase = createPublicCatalogClient();
    if (!supabase) return fallback;

    try {
      const { data, error } = await supabase
        .from('celestial_objects')
        .select('slug, name, category, description, scientific_data, image_url');

      if (error || !data || data.length === 0) return fallback;

      const bySlug = new Map<string, DbCelestialObjectRow>();
      for (const row of data as DbCelestialObjectRow[]) {
        if (row.slug) bySlug.set(row.slug, row);
      }

      const merged: ExplorerObject[] = fallback.map((item) => {
        const row = bySlug.get(item.slug);
        return row ? mergeCelestialRow(row, item) ?? item : item;
      });

      const knownSlugs = new Set(fallback.map((item) => item.slug));
      for (const row of data as DbCelestialObjectRow[]) {
        if (knownSlugs.has(row.slug)) continue;
        const extra = mergeCelestialRow(row);
        if (extra) merged.push(extra);
      }

      return merged;
    } catch {
      return fallback;
    }
  }
);

export const getPublicExplorerObjects = cache(
  async (): Promise<ExplorerObject[]> => {
    const all = await getPublicAllDossierObjects();
    return all.filter((obj) => {
      if (EXTENDED_SLUGS.has(obj.slug)) return false;
      const staticMatch = EXPLORER_OBJECTS.some((e) => e.slug === obj.slug);
      return staticMatch || !EXTENDED_SLUGS.has(obj.slug);
    });
  }
);

export async function getPublicExplorerObjectBySlug(
  slug: string
): Promise<ExplorerObject | undefined> {
  const staticHit = getExplorerObjectBySlug(slug);
  const canonicalSlug = staticHit?.slug ?? slug.trim().toLowerCase();
  const all = await getPublicAllDossierObjects();
  return (
    all.find(
      (obj) =>
        obj.slug === canonicalSlug ||
        obj.id === canonicalSlug ||
        obj.slug === slug.trim().toLowerCase()
    ) ?? staticHit
  );
}

export const getPublicLessons = cache(async (): Promise<AstronomyLesson[]> => {
  const fallback = [...ASTRONOMY_LESSONS];
  const supabase = createPublicCatalogClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from('learning_modules')
      .select('slug, title, description, difficulty, content');

    if (error || !data || data.length === 0) return fallback;

    const bySlug = new Map<string, DbLearningModuleRow>();
    for (const row of data as DbLearningModuleRow[]) {
      if (row.slug) bySlug.set(row.slug, row);
    }

    const merged: AstronomyLesson[] = fallback.map((lesson) => {
      const row = bySlug.get(lesson.id);
      return row ? mergeLearningModuleRow(row, lesson) ?? lesson : lesson;
    });

    const knownSlugs = new Set(fallback.map((l) => l.id));
    for (const row of data as DbLearningModuleRow[]) {
      if (knownSlugs.has(row.slug)) continue;
      const extra = mergeLearningModuleRow(row);
      if (extra) merged.push(extra);
    }

    return merged;
  } catch {
    return fallback;
  }
});

export async function getPublicLessonBySlug(
  slug: string
): Promise<AstronomyLesson | undefined> {
  const normalized = slug.trim().toLowerCase();
  const lessons = await getPublicLessons();
  return lessons.find((lesson) => lesson.id === normalized);
}

export const getPublicJourneys = cache(async (): Promise<CosmicJourney[]> => {
  const fallback = [...COSMIC_JOURNEYS];
  const supabase = createPublicCatalogClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from('journeys')
      .select(
        'id, slug, title, description, difficulty, estimated_duration, metadata, journey_steps(title, sequence_number, content)'
      );

    if (error || !data || data.length === 0) return fallback;

    const bySlug = new Map<string, DbJourneyRow>();
    for (const row of data as DbJourneyRow[]) {
      if (row.slug) bySlug.set(row.slug, row);
    }

    const merged: CosmicJourney[] = fallback.map((journey) => {
      const row = bySlug.get(journey.id);
      return row ? mergeJourneyRow(row, journey) ?? journey : journey;
    });

    const knownSlugs = new Set(fallback.map((j) => j.id));
    for (const row of data as DbJourneyRow[]) {
      if (knownSlugs.has(row.slug)) continue;
      const extra = mergeJourneyRow(row);
      if (extra) merged.push(extra);
    }

    return merged;
  } catch {
    return fallback;
  }
});

export async function getPublicJourneyBySlug(
  slug: string
): Promise<CosmicJourney | undefined> {
  const normalized = slug.trim().toLowerCase();
  const journeys = await getPublicJourneys();
  return journeys.find(
    (j) =>
      j.id === normalized ||
      (j.aliases ?? []).some((alias) => alias.toLowerCase() === normalized)
  );
}
