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
        className="abyss-glass-flat flex h-[340px] w-full items-center justify-center rounded-[24px] border-white/10 bg-[#060714] p-6 font-mono text-xs tracking-[0.08em] text-[#A5A7C4] sm:h-[430px]"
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
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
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
          className="abyss-neumo abyss-neumo-hover group inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#C9CBE0] hover:text-[#F5F4FF]"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 text-[#50C6E8] transition-transform duration-300 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to Cosmic Explorer</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Hero visual mode"
            className="abyss-neumo-inset inline-flex max-w-full flex-wrap items-center rounded-[14px] p-1"
          >
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              aria-pressed={visualMode === '3d'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0',
                visualMode === '3d'
                  ? 'abyss-liquid text-[#F5F4FF]'
                  : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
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
                'inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0',
                visualMode === 'image'
                  ? 'abyss-liquid text-[#F5F4FF]'
                  : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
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

      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-7">
          {visualMode === '3d' ? (
            <div className="abyss-border-glow overflow-hidden rounded-[26px]">
              <Celestial3DViewer
                preset={object.modelPreset}
                title={object.name}
                subtitle={`${object.catalogDesignation} · ${object.classification}`}
                illustrativeLabel="Illustrative 3D visualization"
                heightClassName="h-[340px] sm:h-[430px]"
                hideTitleOverlay
              />
            </div>
          ) : (
            <div className="group relative h-[340px] overflow-hidden rounded-[26px] border border-white/10 bg-[#090B1B] shadow-[0_30px_70px_-32px_rgba(1,3,10,0.95),0_0_60px_-30px_rgba(109,74,255,0.4)] sm:h-[430px]">
              <Image
                src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                alt={object.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B1B]/90 via-[#090B1B]/10 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full border border-white/12 bg-[#070A1A]/60 px-2.5 py-1 font-mono text-[#7FD8F0] backdrop-blur-md">
                  {object.catalogDesignation}
                </span>
                <span className="rounded-full border border-white/12 bg-[#070A1A]/60 px-2.5 py-1 text-[#C9CBE0] backdrop-blur-md">
                  {object.region}
                </span>
              </div>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.08} className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div>
            <p className="abyss-eyebrow">
              {object.category}
              <span aria-hidden="true" className="mx-2 text-[#A5A7C4]/50">
                ·
              </span>
              <span className="text-[#A5A7C4]">{object.region}</span>
            </p>

            <h1 className="abyss-hero-title mt-3 text-[clamp(2.1rem,4vw,3.1rem)] text-[#F5F4FF]">
              {object.name}
            </h1>
            <p className="mt-2 text-sm font-medium tracking-[0.01em] text-[#C4B5FD]">
              {object.classification}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#E4E2F5] sm:text-[15px]">
              {object.shortDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="md" onClick={() => handleAskAbyssAI()}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Ask Abyss AI</span>
              </Button>

              {object.relatedSimulation && (
                <Link
                  href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-xl border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-4 py-2 text-sm font-medium text-[#7FD8F0] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#50C6E8]/60 hover:bg-[#50C6E8]/20 sm:whitespace-nowrap"
                >
                  <Atom className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{object.relatedSimulation.label}</span>
                </Link>
              )}
            </div>
          </div>

          <Card variant="subtle" className="relative overflow-hidden rounded-[22px] p-4 sm:p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-[#E5A952]/10 blur-[60px]"
            />
            <div className="relative">
              <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#F0C377]">
                Illustrative Visualization Note
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#A5A7C4]">
                {object.illustrativeNote}
              </p>
              {settings.showCitations && (
                <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-[#A5A7C4]/85">
                  Reference: {object.sourceCitation}
                </p>
              )}
            </div>
          </Card>
        </Reveal>
      </section>

      <section aria-labelledby="key-facts-heading">
        <Reveal className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="abyss-eyebrow">Measured &amp; Modeled</p>
            <h2
              id="key-facts-heading"
              className="mt-2.5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]"
            >
              Key Facts
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#A5A7C4]">
            Observed data &amp; astrophysical model estimates
          </span>
        </Reveal>

        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {object.keyFacts.map((fact) => (
            <StaggerItem key={fact.label} className="h-full">
              <Card
                variant="subtle"
                className="h-full rounded-[22px] p-4 transition-colors duration-300 hover:border-[#A78BFA]/30 sm:p-5"
              >
                <p className="text-xs text-[#A5A7C4]">{fact.label}</p>
                <p className="mt-2 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums sm:text-xl">
                  {fact.value}
                </p>
                <p
                  className={cn(
                    'mt-2 font-mono text-[10px] tracking-[0.06em]',
                    fact.dataKind === 'observed' ? 'text-[#7FD8F0]' : 'text-[#C4B5FD]'
                  )}
                >
                  {fact.dataKind === 'observed' ? 'Observed data' : 'Model-derived'}
                </p>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="relative space-y-4 overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-14 h-52 w-52 rounded-full bg-[#6D4AFF]/12 blur-[80px]"
            />
            <h2 className="relative font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
              Overview
            </h2>
            <div className="relative space-y-3.5 text-sm leading-relaxed text-[#E4E2F5]/90">
              {object.overview.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Card>

          <Card className="space-y-3 rounded-[26px] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#50C6E8]/25 bg-[#50C6E8]/10">
                <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                Scientific Significance
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#E4E2F5]/90">
              {object.scientificSignificance}
            </p>
          </Card>

          <Card className="space-y-4 rounded-[26px] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5A952]/25 bg-[#E5A952]/10">
                <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                Interesting Discoveries
              </h2>
            </div>
            <ul className="space-y-3 text-sm leading-relaxed text-[#A5A7C4]">
              {object.interestingDiscoveries.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8] shadow-[0_0_10px_rgba(80,198,232,0.7)]"
                  />
                  <span className="text-[#E4E2F5]/90">{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card
            variant="elevated"
            className="relative flex flex-col justify-between overflow-hidden rounded-[26px] p-6 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="abyss-animate-glow pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 rounded-full bg-[#6D4AFF]/22 blur-[90px]"
            />
            <div className="relative">
              <p className="abyss-eyebrow">Contextual Companion</p>
              <h2 className="mt-2.5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                Ask Abyss AI about {object.name}
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#A5A7C4]">
                Launch the AI Learning Companion pre-loaded with {object.name}&apos;s
                observational metrics, discoveries, and scientific context.
              </p>

              <div className="mt-5 space-y-2.5">
                {object.suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleAskAbyssAI(question)}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#090B1B]/60 px-4 py-3 text-left text-xs leading-relaxed text-[#E4E2F5] transition-all duration-300 hover:border-[#A78BFA]/45 hover:bg-[#101329]/90 hover:text-white"
                  >
                    <span>{question}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              className="relative mt-6 w-full"
              onClick={() => handleAskAbyssAI()}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Ask Abyss AI a Custom Question</span>
            </Button>
          </Card>

          {object.relatedSimulation && (
            <Card className="rounded-[26px] p-6 sm:p-7">
              <p className="abyss-eyebrow">Physics Lab Connection</p>
              <h3 className="mt-2.5 font-display text-lg font-semibold tracking-[-0.015em] text-[#F5F4FF]">
                {object.relatedSimulation.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#A5A7C4]">
                {object.relatedSimulation.description}
              </p>
              <Link
                href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
                className="abyss-neumo abyss-neumo-hover mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-[#F5F4FF] hover:text-white whitespace-nowrap shrink-0"
              >
                <Atom className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
                <span>Open Interactive Simulation</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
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
        <section aria-labelledby="suggested-journeys-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Guided Expeditions</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Route className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                <h2
                  id="suggested-journeys-heading"
                  className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]"
                >
                  Suggested Learning Journeys
                </h2>
              </div>
            </div>
            <Link
              href="/journeys"
              className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
            >
              View all journeys
            </Link>
          </Reveal>

          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {suggestedJourneys.map((journey) => (
              <StaggerItem key={journey.id} className="h-full">
                <Link
                  href={`/journeys/${journey.id}`}
                  className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[24px] sm:flex-row"
                >
                  <div className="relative h-40 w-full shrink-0 overflow-hidden bg-[#090B1B] sm:h-auto sm:w-44">
                    <Image
                      src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                      alt={journey.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101329]/70 via-transparent to-transparent sm:bg-gradient-to-r" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.06em] text-[#7FD8F0]">
                        {journey.difficulty} · {journey.durationLabel}
                      </p>
                      <h3 className="mt-1.5 font-display text-base font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                        {journey.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A5A7C4]">
                        {journey.overview}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F4FF]">
                      <span>Start Journey</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <section aria-labelledby="related-objects-heading" className="space-y-5">
        <Reveal className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="abyss-eyebrow">Continue Exploring</p>
            <h2
              id="related-objects-heading"
              className="mt-2.5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]"
            >
              Related Celestial Objects
            </h2>
          </div>
          <Link
            href="/explorer"
            className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
          >
            Browse full catalog
          </Link>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {relatedObjects.map((rel) => (
            <StaggerItem key={rel.slug} className="h-full">
              <Link
                href={`/explorer/${rel.slug}`}
                className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[24px]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090B1B]">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[rel.imageKey]}
                    alt={rel.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/15 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.06em] text-[#7FD8F0]">
                      {rel.category} · {rel.catalogDesignation}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                      {rel.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A5A7C4]">
                      {rel.shortDescription}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F4FF]">
                    <span>Explore</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </div>
  );
}
