'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Bookmark,
  Box,
  Compass,
  Image as ImageIcon,
  MessageSquare,
  Route,
  Sparkles,
} from 'lucide-react';
import { useAbyss } from '@/components/providers/AbyssProvider';

const Celestial3DViewer = dynamic(
  () => import('@/components/explorer/Celestial3DViewer'),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading 3D celestial scene"
        className="flex h-[340px] w-full items-center justify-center rounded-2xl border border-[#A5A7C4]/16 bg-[#060714] p-6 text-xs font-mono text-[#A5A7C4] sm:h-[430px]"
      >
        Initializing 3D Observatory Scene...
      </div>
    ),
  }
);
import {
  EXPLORER_OBJECTS,
  getRelatedExplorerObjects,
  type ExplorerObject,
} from '@/lib/data/explorer-objects';
import { COSMIC_JOURNEYS } from '@/lib/data/journeys';
import {
  EXPLORER_OBJECT_IMAGES,
  JOURNEY_COVER_IMAGES,
} from '@/lib/data/media-assets';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import NasaMediaGallerySection from '@/components/nasa/NasaMediaGallerySection';
import { Button, Card } from '@/components/ui';
import { cn } from '@/lib/utils';

type VisualStageMode = '3d' | 'image';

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
    <div className="mx-auto max-w-[1320px] space-y-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/explorer"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Cosmic Explorer</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Hero visual mode"
            className="inline-flex max-w-full flex-wrap items-center rounded-lg border border-[#A5A7C4]/18 bg-[#101329] p-1"
          >
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              aria-pressed={visualMode === '3d'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                visualMode === '3d'
                  ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                  : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
              )}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive 3D</span>
            </button>
            <button
              type="button"
              onClick={() => setVisualMode('image')}
              aria-pressed={visualMode === 'image'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                visualMode === 'image'
                  ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                  : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
              )}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Observatory Image</span>
            </button>
          </div>

          <Button
            variant={isBookmarked ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => toggleBookmark(trackingId)}
            aria-label={
              isBookmarked ? `Remove ${object.name} bookmark` : `Bookmark ${object.name}`
            }
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isBookmarked ? 'text-[#E5A952]' : 'text-[#A5A7C4]'}`}
              fill={isBookmarked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {visualMode === '3d' ? (
            <Celestial3DViewer
              preset={object.modelPreset}
              title={object.name}
              subtitle={`${object.catalogDesignation} · ${object.classification}`}
              illustrativeLabel="Illustrative 3D visualization"
              heightClassName="h-[340px] sm:h-[430px]"
              hideTitleOverlay
            />
          ) : (
            <div className="relative h-[340px] overflow-hidden rounded-2xl border border-[#A5A7C4]/18 bg-[#090B1B] sm:h-[430px]">
              <Image
                src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                alt={object.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B1B]/85 via-transparent to-transparent" />
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#50C6E8]">{object.catalogDesignation}</span>
                <span className="text-[#A5A7C4]">{object.region}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div>
            <p className="font-mono text-xs text-[#50C6E8]">
              {object.category}
              <span aria-hidden="true" className="mx-1.5 text-[#A5A7C4]/50">
                ·
              </span>
              <span className="text-[#A5A7C4]">{object.region}</span>
            </p>

            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F4FF] sm:text-4xl">
              {object.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#A78BFA]">
              {object.classification}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#F5F4FF]/90 sm:text-base">
              {object.shortDescription}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="md" onClick={() => handleAskAbyssAI()}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Ask Abyss AI</span>
              </Button>

              {object.relatedSimulation && (
                <Link
                  href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-4 py-2 text-sm font-medium text-[#50C6E8] transition-colors hover:bg-[#50C6E8]/20 sm:whitespace-nowrap"
                >
                  <Atom className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{object.relatedSimulation.label}</span>
                </Link>
              )}
            </div>
          </div>

          <Card variant="subtle" className="p-4">
            <p className="font-mono text-[11px] font-medium text-[#E5A952]">
              Illustrative Visualization Note
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
              {object.illustrativeNote}
            </p>
            {settings.showCitations && (
              <p className="mt-2.5 border-t border-[#A5A7C4]/12 pt-2 text-[11px] text-[#A5A7C4]/85">
                Reference: {object.sourceCitation}
              </p>
            )}
          </Card>
        </div>
      </section>

      <section aria-labelledby="key-facts-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="key-facts-heading"
            className="font-display text-lg font-semibold text-[#F5F4FF]"
          >
            Key Facts
          </h2>
          <span className="font-mono text-[11px] text-[#A5A7C4]">
            Observed data &amp; astrophysical model estimates
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {object.keyFacts.map((fact) => (
            <Card key={fact.label} className="p-4">
              <p className="text-xs text-[#A5A7C4]">{fact.label}</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums sm:text-xl">
                {fact.value}
              </p>
              <p
                className={cn(
                  'mt-1.5 font-mono text-[10px]',
                  fact.dataKind === 'observed' ? 'text-[#50C6E8]' : 'text-[#A78BFA]'
                )}
              >
                {fact.dataKind === 'observed' ? 'Observed data' : 'Model-derived'}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="space-y-4 p-6">
            <h2 className="font-display text-xl font-semibold text-[#F5F4FF]">
              Overview
            </h2>
            <div className="space-y-3.5 text-sm leading-relaxed text-[#F5F4FF]/88">
              {object.overview.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Card>

          <Card className="space-y-3 p-6">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#F5F4FF]">
                Scientific Significance
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#F5F4FF]/88">
              {object.scientificSignificance}
            </p>
          </Card>

          <Card className="space-y-4 p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#F5F4FF]">
                Interesting Discoveries
              </h2>
            </div>
            <ul className="space-y-3 text-sm leading-relaxed text-[#A5A7C4]">
              {object.interestingDiscoveries.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8]"
                  />
                  <span className="text-[#F5F4FF]/85">{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card variant="elevated" className="flex flex-col justify-between p-6">
            <div>
              <p className="font-mono text-xs text-[#50C6E8]">Contextual Companion</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#F5F4FF]">
                Ask Abyss AI about {object.name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#A5A7C4]">
                Launch the AI Learning Companion pre-loaded with {object.name}&apos;s
                observational metrics, discoveries, and scientific context.
              </p>

              <div className="mt-5 space-y-2.5">
                {object.suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleAskAbyssAI(question)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#A5A7C4]/16 bg-[#090B1B]/75 px-4 py-3 text-left text-xs leading-relaxed text-[#F5F4FF]/90 transition-colors hover:border-[#6D4AFF]/60 hover:bg-[#101329]"
                  >
                    <span>{question}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              className="mt-6 w-full"
              onClick={() => handleAskAbyssAI()}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Ask Abyss AI a Custom Question</span>
            </Button>
          </Card>

          {object.relatedSimulation && (
            <Card className="p-6">
              <p className="font-mono text-xs text-[#50C6E8]">Physics Lab Connection</p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#F5F4FF]">
                {object.relatedSimulation.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#A5A7C4]">
                {object.relatedSimulation.description}
              </p>
              <Link
                href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-3.5 text-xs font-medium text-[#50C6E8] transition-colors hover:bg-[#50C6E8]/20 whitespace-nowrap shrink-0"
              >
                <Atom className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Interactive Simulation</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          )}
        </div>
      </section>

      <NasaMediaGallerySection targetType="object" targetKey={object.slug} />

      {object.slug === 'trappist-1e' && (
        <NasaExoplanetPanel fixedHost="TRAPPIST-1" compact />
      )}

      {suggestedJourneys.length > 0 && (
        <section aria-labelledby="suggested-journeys-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A7C4]/14 pb-3">
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              <h2
                id="suggested-journeys-heading"
                className="font-display text-xl font-semibold text-[#F5F4FF]"
              >
                Suggested Learning Journeys
              </h2>
            </div>
            <Link
              href="/journeys"
              className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
            >
              View all journeys
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {suggestedJourneys.map((journey) => (
              <Link
                key={journey.id}
                href={`/journeys/${journey.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors hover:border-[#A78BFA]/55 sm:flex-row"
              >
                <div className="relative h-40 w-full shrink-0 bg-[#090B1B] sm:h-auto sm:w-44">
                  <Image
                    src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                    alt={journey.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, 176px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[11px] text-[#50C6E8]">
                      {journey.difficulty} · {journey.durationLabel}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#A78BFA]">
                      {journey.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A5A7C4]">
                      {journey.overview}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F4FF]">
                    <span>Start Journey</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#A78BFA] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="related-objects-heading" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#A5A7C4]/14 pb-3">
          <h2
            id="related-objects-heading"
            className="font-display text-xl font-semibold text-[#F5F4FF]"
          >
            Related Celestial Objects
          </h2>
          <Link
            href="/explorer"
            className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
          >
            Browse full catalog
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {relatedObjects.map((rel) => (
            <Link
              key={rel.slug}
              href={`/explorer/${rel.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors hover:border-[#A78BFA]/55 hover:bg-[#141730]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090B1B]">
                <Image
                  src={EXPLORER_OBJECT_IMAGES[rel.imageKey]}
                  alt={rel.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-transparent to-transparent" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="font-mono text-[11px] text-[#50C6E8]">
                    {rel.category} · {rel.catalogDesignation}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#A78BFA]">
                    {rel.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A5A7C4]">
                    {rel.shortDescription}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F4FF]">
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
