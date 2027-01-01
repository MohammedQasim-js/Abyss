'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Bookmark,
  Box,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Image as ImageIcon,
  Info,
  Loader2,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { useAbyss } from '@/components/providers/AbyssProvider';
import {
  EXPLORER_OBJECTS,
  getRelatedExplorerObjects,
  type ExplorerObject,
} from '@/lib/data/explorer-objects';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import {
  EXPLORER_OBJECT_IMAGES,
  JOURNEY_COVER_IMAGES,
} from '@/lib/data/media-assets';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import NasaMediaGallerySection from '@/components/nasa/NasaMediaGallerySection';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const Celestial3DViewer = dynamic(
  () => import('@/components/explorer/Celestial3DViewer'),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading 3D celestial scene"
        className="flex h-[360px] w-full items-center justify-center bg-[#05080b] p-6 font-mono text-xs text-[#96a1aa] sm:h-[460px] lg:h-[540px]"
      >
        <span className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#62c7d6]" aria-hidden="true" />
          Initializing 3D Observatory Scene...
        </span>
      </div>
    ),
  }
);

type VisualStageMode = '3d' | 'image';

function SectionHeading({
  title,
  description,
  headingId,
  action,
  icon,
}: {
  title: string;
  description: string;
  headingId?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#f1e9d8]/12 pt-5">
      <div className="min-w-0 max-w-2xl">
        <h2
          id={headingId}
          className="flex items-center gap-2.5 font-display text-[clamp(1.65rem,2.7vw,2.3rem)] leading-[1.05] tracking-[-0.02em] text-[#f1e9d8]"
        >
          {icon}
          {title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#96a1aa]">{description}</p>
      </div>
      {action}
    </div>
  );
}

export default function CelestialDossierView({
  object,
  allObjects = EXPLORER_OBJECTS,
}: {
  object: ExplorerObject;
  allObjects?: readonly ExplorerObject[];
}) {
  const {
    progress,
    settings,
    hydrated,
    markObjectExplored,
    toggleBookmark,
    openCompanion,
    setPageContext,
  } = useAbyss();

  const [visualMode, setVisualMode] = React.useState<VisualStageMode>('3d');

  const trackingId = object.slug;
  const isBookmarked = progress.bookmarkedObjectIds.includes(trackingId);

  React.useEffect(() => {
    if (!hydrated) return;
    markObjectExplored(trackingId);
  }, [hydrated, trackingId, markObjectExplored]);

  const relatedObjects = React.useMemo(
    () => getRelatedExplorerObjects(object, 3, allObjects),
    [object, allObjects]
  );

  const suggestedJourneys = React.useMemo(
    () => COSMIC_JOURNEYS.filter((j) => object.suggestedJourneyIds.includes(j.id)),
    [object.suggestedJourneyIds]
  );

  /** Lessons tied to this slug, plus scene-matched lessons as a fallback. */
  const relatedLessons = React.useMemo(() => {
    const direct = ASTRONOMY_LESSONS.filter((lesson) =>
      lesson.relatedExplorerSlugs?.includes(object.slug)
    );
    const seen = new Set(direct.map((lesson) => lesson.id));
    const sceneMatches = ASTRONOMY_LESSONS.filter(
      (lesson) =>
        !seen.has(lesson.id) &&
        Boolean(lesson.relatedSceneId) &&
        lesson.relatedSceneId === object.modelPreset
    );
    return [...direct, ...sceneMatches].slice(0, 3);
  }, [object.slug, object.modelPreset]);

  const objectCompanionContext = React.useMemo(
    () => ({
      sourceModule: 'explorer' as const,
      currentPage: `/explorer/${object.slug}`,
      title: object.name,
      summary: `${object.classification} — ${object.shortDescription}`,
      selectedObject: {
        id: object.slug,
        name: object.name,
        category: object.category,
        classification: object.classification,
      },
      scientificFacts: [
        ...object.keyFacts.map((f) => `${f.label}: ${f.value}`),
        ...object.interestingDiscoveries,
        `Reference: ${object.sourceCitation}`,
      ],
      suggestedPrompts: object.suggestedQuestions,
    }),
    [object]
  );

  React.useEffect(() => {
    setPageContext(objectCompanionContext);
    return () => setPageContext(null);
  }, [objectCompanionContext, setPageContext]);

  const handleAskAbyssAI = (prompt?: string) => {
    openCompanion(objectCompanionContext, prompt);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-6 lg:px-8">
      {/* Utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1e9d8]/12 pb-4 pt-2">
        <Link
          href="/explorer"
          className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium text-[#c9c6b8] transition-colors hover:text-[#f1e9d8]"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 text-[#62c7d6] transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to Cosmic Explorer</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <span className="hidden font-mono text-xs tracking-[0.03em] text-[#96a1aa] sm:inline">
            Dossier · {object.catalogDesignation}
          </span>
          <Button
            variant={isBookmarked ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => toggleBookmark(trackingId)}
            aria-label={
              isBookmarked ? `Remove ${object.name} bookmark` : `Bookmark ${object.name}`
            }
          >
            <Bookmark
              className={cn('h-3.5 w-3.5', isBookmarked ? 'text-[#e3a64b]' : 'text-[#96a1aa]')}
              fill={isBookmarked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </Button>
        </div>
      </div>

      {/* Atlas entry hero: identity and large 3D / image plate */}
      <section
        aria-labelledby="dossier-title"
        className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-10"
      >
        <div className="flex min-w-0 flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-[#62c7d6]/35 bg-[#62c7d6]/10 px-2.5 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
              {object.category}
            </span>
            <span className="inline-flex items-center gap-1.5 border border-[#f1e9d8]/14 px-2.5 py-1 font-mono text-xs text-[#c9c6b8]">
              <Compass className="h-3 w-3 text-[#e3a64b]" aria-hidden="true" />
              {object.region}
            </span>
            <span className="font-mono text-xs tracking-[0.03em] text-[#96a1aa]">
              {object.catalogDesignation}
            </span>
          </div>

          <h1
            id="dossier-title"
            className="mt-5 font-display text-[clamp(2.6rem,4.9vw,4.3rem)] leading-[0.98] tracking-[-0.02em] text-[#f1e9d8]"
          >
            {object.name}
          </h1>

          <p className="mt-4 flex items-center gap-2.5 text-sm font-medium text-[#e8be7e]">
            <span aria-hidden="true" className="h-px w-6 bg-[#e3a64b]" />
            {object.classification}
          </p>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#d3ccbd]">
            {object.shortDescription}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="md" onClick={() => handleAskAbyssAI()}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Ask Abyss AI</span>
            </Button>

            {object.relatedSimulation && (
              <Link
                href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
                className="inline-flex min-h-10 max-w-full items-center gap-2 border border-[#62c7d6]/35 bg-[#62c7d6]/8 px-4 py-2 text-sm font-medium text-[#8ad6e2] transition-colors hover:border-[#62c7d6]/65 hover:bg-[#62c7d6]/15"
              >
                <Atom className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{object.relatedSimulation.label}</span>
              </Link>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#f1e9d8]/10 pt-4 text-xs text-[#96a1aa]">
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
              Illustrative {visualMode === '3d' ? '3D model' : 'observatory image'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
              {object.keyFacts.length} key facts · {object.interestingDiscoveries.length}{' '}
              discoveries
            </span>
          </div>
        </div>

        {/* Stage column — kept outside motion wrappers so fallback fullscreen can cover the viewport */}
        <div className="min-w-0 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
            <div
              role="group"
              aria-label="Hero visual mode"
              className="inline-flex max-w-full border border-[#f1e9d8]/14 bg-[#0d1318] p-1"
            >
              <button
                type="button"
                onClick={() => setVisualMode('3d')}
                aria-pressed={visualMode === '3d'}
                className="atlas-tab"
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Interactive 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('image')}
                aria-pressed={visualMode === 'image'}
                className="atlas-tab"
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Observatory Image</span>
              </button>
            </div>

            <span className="font-mono text-xs text-[#96a1aa]">
              {visualMode === '3d'
                ? 'Drag to orbit · scroll to zoom'
                : 'Illustrative observatory plate'}
            </span>
          </div>

          <div className="atlas-frame">
            {visualMode === '3d' ? (
              <Celestial3DViewer
                preset={object.modelPreset}
                title={object.name}
                subtitle={`${object.catalogDesignation} · ${object.classification}`}
                illustrativeLabel="Illustrative 3D visualization"
                heightClassName="h-[360px] sm:h-[460px] lg:h-[540px]"
                hideTitleOverlay
                fallbackImageSrc={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                fallbackImageAlt={object.imageAlt}
              />
            ) : (
              <div className="group relative h-[360px] overflow-hidden bg-[#0b0f14] sm:h-[460px] lg:h-[540px]">
                <Image
                  src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                  alt={object.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-transparent to-[#05080b]/40"
                />
                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                  <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/90 px-2.5 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                    Observatory image
                  </span>
                  <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/90 px-2.5 py-1 font-mono text-xs text-[#c9c6b8]">
                    {object.modelPreset}
                  </span>
                </div>
                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-end justify-between gap-2">
                  <span className="font-mono text-xs text-[#e4ddce]">
                    {object.catalogDesignation}
                  </span>
                  <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/90 px-2.5 py-1 text-xs text-[#c9c6b8]">
                    {object.region}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 border-l-2 border-[#e3a64b]/60 pl-4 text-xs leading-relaxed text-[#96a1aa]">
            <p>
              <span className="font-medium text-[#e9c48c]">
                Illustrative visualization note.
              </span>{' '}
              {object.illustrativeNote}
              {settings.showCitations && (
                <span className="mt-1 block text-[#96a1aa]">
                  Reference: {object.sourceCitation}
                </span>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Key facts instrument strip */}
      <section aria-labelledby="key-facts-heading" className="mt-12 lg:mt-16">
        <SectionHeading
          title="Key facts"
          description="Measured values and astrophysical model estimates, tagged by provenance."
          headingId="key-facts-heading"
          action={
            <span className="shrink-0 pb-1 font-mono text-xs text-[#96a1aa]">
              Observed data &amp; model-derived estimates
            </span>
          }
        />

        <div className="mt-5 grid grid-cols-1 border-t border-l border-[#f1e9d8]/12 bg-[#0b1015]/50 sm:grid-cols-2 lg:grid-cols-4">
          {object.keyFacts.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col justify-between gap-5 border-r border-b border-[#f1e9d8]/12 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#96a1aa]">{fact.label}</p>
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 font-mono text-xs tracking-[0.02em] uppercase',
                    fact.dataKind === 'observed' ? 'text-[#8ad6e2]' : 'text-[#e8be7e]'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-1.5 w-1.5',
                      fact.dataKind === 'observed' ? 'bg-[#62c7d6]' : 'bg-[#e3a64b]'
                    )}
                  />
                  {fact.dataKind === 'observed' ? 'Observed' : 'Model-derived'}
                </span>
              </div>
              <p className="font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums sm:text-xl">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Scientific context */}
      <section
        aria-label="Scientific context"
        className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <div className="border-t border-[#f1e9d8]/12 pt-5">
            <h2 className="font-display text-[clamp(1.65rem,2.7vw,2.3rem)] leading-[1.05] tracking-[-0.02em] text-[#f1e9d8]">
              Overview
            </h2>
          </div>
          <div className="mt-5 space-y-4 text-[15px] leading-[1.8] text-[#c9c6b8]">
            {object.overview.map((paragraph, index) => (
              <p key={paragraph} className={index === 0 ? 'text-[#f1e9d8]' : undefined}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 lg:border-l lg:border-[#f1e9d8]/12 lg:pl-8">
          <div className="border-t border-[#f1e9d8]/12 pt-5">
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
              <h2 className="font-display text-xl leading-tight text-[#f1e9d8]">
                Scientific significance
              </h2>
            </div>
            <p className="mt-3.5 text-sm leading-relaxed text-[#e4ddce]">
              {object.scientificSignificance}
            </p>
          </div>

          <div className="mt-7 border-t border-[#f1e9d8]/12 pt-5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
              <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                Interesting discoveries
              </h3>
            </div>
            <ul className="mt-3.5 space-y-3 text-sm leading-relaxed text-[#c9c6b8]">
              {object.interestingDiscoveries.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#62c7d6]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Contextual AI band */}
      <section
        aria-labelledby="dossier-ai-heading"
        className="atlas-panel mt-12 grid grid-cols-1 gap-8 p-6 sm:p-8 lg:mt-16 lg:grid-cols-12 lg:items-start"
      >
        <div className="min-w-0 lg:col-span-5">
          <h2
            id="dossier-ai-heading"
            className="font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.08] text-[#f1e9d8]"
          >
            Ask Abyss AI about {object.name}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#96a1aa]">
            Launch the companion pre-loaded with {object.name}&apos;s observational
            metrics, discoveries, and scientific context.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="md" onClick={() => handleAskAbyssAI()}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Ask Abyss AI</span>
            </Button>
          </div>

          {object.relatedSimulation && (
            <Link
              href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
              className="group mt-5 flex items-start gap-3 border-l-2 border-[#62c7d6]/60 pl-4 transition-colors hover:border-[#62c7d6]"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                  Physics Lab connection
                </span>
                <span className="mt-1 block text-sm font-medium text-[#f1e9d8]">
                  {object.relatedSimulation.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#96a1aa]">
                  {object.relatedSimulation.description}
                </span>
              </span>
              <ArrowUpRight
                className="mt-1 h-4 w-4 shrink-0 text-[#8ad6e2] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>

        <div className="min-w-0 lg:col-span-7">
          <h3 className="atlas-kicker border-b border-[#f1e9d8]/12 pb-3 text-[#f1e9d8]">
            Suggested questions
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {object.suggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => handleAskAbyssAI(question)}
                className="group flex h-full items-start justify-between gap-3 border border-[#f1e9d8]/12 bg-[#070b0f]/45 px-4 py-3.5 text-left text-xs leading-relaxed text-[#e4ddce] transition-colors hover:border-[#e3a64b]/45 hover:bg-[#11171e] hover:text-white"
              >
                <span>{question}</span>
                <ArrowUpRight
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e3a64b]"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Related lessons */}
      {relatedLessons.length > 0 && (
        <section aria-labelledby="related-lessons-heading" className="mt-12 lg:mt-16">
          <SectionHeading
            title="Related lessons"
            description={`Guided reading from the Learning Hub that expands on ${object.name}.`}
            headingId="related-lessons-heading"
            icon={<GraduationCap className="h-5 w-5 text-[#e3a64b]" aria-hidden="true" />}
            action={
              <Link href="/learning" className="atlas-link shrink-0 pb-1">
                <span>Open Learning Hub</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedLessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              return (
                <Link
                  key={lesson.id}
                  href={`/learning/${lesson.id}`}
                  className="group flex h-full flex-col justify-between border-t border-[#f1e9d8]/12 pt-5 transition-colors hover:border-[#e3a64b]/45"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                        {lesson.category}
                      </span>
                      {completed ? (
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[#8ad6e2]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Completed
                        </span>
                      ) : (
                        <span className="shrink-0 font-mono text-xs text-[#96a1aa]">
                          {lesson.difficulty}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 font-display text-xl leading-tight text-[#f1e9d8] group-hover:text-[#e8be7e]">
                      {lesson.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#96a1aa]">
                      {lesson.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#f1e9d8]/10 pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#96a1aa]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {lesson.readMinutes} min read
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
                      <span>{completed ? 'Review lesson' : 'Start lesson'}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Suggested journeys */}
      {suggestedJourneys.length > 0 && (
        <section aria-labelledby="suggested-journeys-heading" className="mt-12 lg:mt-16">
          <SectionHeading
            title="Suggested learning journeys"
            description={`Multi-chapter expeditions that place ${object.name} in a wider cosmic narrative.`}
            headingId="suggested-journeys-heading"
            action={
              <Link href="/journeys" className="atlas-link shrink-0 pb-1">
                <span>View all journeys</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {suggestedJourneys.map((journey) => (
              <Link
                key={journey.id}
                href={`/journeys/${journey.id}`}
                className="group grid border border-[#f1e9d8]/12 bg-[#0d1318] transition-colors hover:border-[#e3a64b]/45 sm:grid-cols-[176px_1fr]"
              >
                <div className="atlas-figure relative h-40 w-full sm:h-auto sm:min-h-[168px]">
                  <Image
                    src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                    alt={journey.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, 176px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#05080b]/65 via-transparent to-transparent sm:bg-gradient-to-r"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                      {journey.difficulty} · {journey.durationLabel}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg leading-tight text-[#f1e9d8] group-hover:text-[#e8be7e]">
                      {journey.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#96a1aa]">
                      {journey.overview}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
                    <span>Start journey</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* NASA observations & exoplanet records */}
      <div className="mt-12 lg:mt-16">
        <NasaMediaGallerySection targetType="object" targetKey={object.slug} />
      </div>

      {object.slug === 'trappist-1e' && (
        <div className="mt-10">
          <NasaExoplanetPanel fixedHost="TRAPPIST-1" compact />
        </div>
      )}

      {/* Related objects */}
      <section aria-labelledby="related-objects-heading" className="mt-12 lg:mt-16">
        <SectionHeading
          title="Related celestial objects"
          description="Neighbouring dossiers connected by category, scale, and physics."
          headingId="related-objects-heading"
          icon={<Box className="h-5 w-5 text-[#62c7d6]" aria-hidden="true" />}
          action={
            <Link href="/explorer" className="atlas-link shrink-0 pb-1">
              <span>Browse full catalog</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {relatedObjects.map((rel) => (
            <Link
              key={rel.slug}
              href={`/explorer/${rel.slug}`}
              className="group flex h-full flex-col border border-[#f1e9d8]/12 bg-[#0d1318] transition-colors hover:border-[#e3a64b]/45"
            >
              <div className="atlas-figure relative aspect-[16/10] w-full">
                <Image
                  src={EXPLORER_OBJECT_IMAGES[rel.imageKey]}
                  alt={rel.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-transparent to-[#05080b]/30"
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                  <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-2 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                    {rel.category}
                  </span>
                  <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-2 py-1 font-mono text-xs text-[#c9c6b8]">
                    {rel.catalogDesignation}
                  </span>
                </div>
                {rel.keyFacts[0] && (
                  <p className="absolute right-3 bottom-3 left-3 truncate font-mono text-xs text-[#e4ddce]">
                    {rel.keyFacts[0].label}: {rel.keyFacts[0].value}
                  </p>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-xl leading-tight text-[#f1e9d8] group-hover:text-[#e8be7e]">
                    {rel.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#e8be7e]">{rel.classification}</p>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#96a1aa]">
                    {rel.shortDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 border-t border-[#f1e9d8]/10 pt-3.5 text-xs font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
                  <span>Explore dossier</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-12 flex justify-center border-t border-[#f1e9d8]/12 pt-6">
        <Link
          href="/explorer"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#c9c6b8] transition-colors hover:text-[#f1e9d8]"
        >
          <ArrowLeft className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
          <span>Return to Cosmic Explorer</span>
        </Link>
      </div>
    </div>
  );
}
