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
  BookOpen,
  Box,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Image as ImageIcon,
  Info,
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
        className="flex h-[340px] w-full items-center justify-center bg-[#05080b] p-6 font-mono text-[11px] tracking-[0.1em] text-[#96a1aa] sm:h-[430px] lg:h-[500px]"
      >
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
          Initializing 3D Observatory Scene...
        </span>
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
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import {
  EXPLORER_OBJECT_IMAGES,
  JOURNEY_COVER_IMAGES,
} from '@/lib/data/media-assets';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import NasaMediaGallerySection from '@/components/nasa/NasaMediaGallerySection';
import { Button } from '@/components/ui';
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
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/explorer"
          className="abyss-glass group inline-flex items-center gap-2 rounded-[4px] px-3.5 py-2 text-xs font-medium text-[#c9c6b8] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#e3a64b]/45 hover:text-white"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 text-[#62c7d6] transition-transform duration-300 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to Cosmic Explorer</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#070b0f]/55 px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] text-[#96a1aa] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#62c7d6] shadow-[0_0_8px_rgba(98,_199,_214,0.8)]" />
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
              className={`h-3.5 w-3.5 ${isBookmarked ? 'text-[#e3a64b]' : 'text-[#96a1aa]'}`}
              fill={isBookmarked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </Button>
        </div>
      </div>

      {/* Immersive full-width hero: editorial identity + live 3D / image stage */}
      <section
        aria-labelledby="dossier-title"
        className="abyss-border-glow relative overflow-hidden rounded-[4px] border border-white/10 bg-[#070a0e] shadow-[0_46px_120px_-54px_rgba(5,_8,_11,0.98)]"
      >
        <Image
          src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="(max-width: 1320px) 100vw, 1320px"
          referrerPolicy="no-referrer"
          className="scale-110 object-cover object-center opacity-25 blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070a0e] via-[#070a0e]/90 to-[#070a0e]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070a0e] via-transparent to-[#070a0e]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_70%_at_8%_35%,rgba(227,_166,_75,0.22),transparent_65%)]"
        />

        {/* Observatory coordinate hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 640"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <circle
            cx="940"
            cy="310"
            r="230"
            fill="none"
            stroke="#96a1aa"
            strokeOpacity="0.26"
            strokeWidth="0.75"
            strokeDasharray="3 8"
          />
          <circle
            cx="940"
            cy="310"
            r="360"
            fill="none"
            stroke="#62c7d6"
            strokeOpacity="0.18"
            strokeWidth="0.75"
          />
          <circle
            cx="940"
            cy="310"
            r="470"
            fill="none"
            stroke="#e3a64b"
            strokeOpacity="0.12"
            strokeWidth="0.75"
            strokeDasharray="2 11"
          />
          <line
            x1="0"
            y1="564"
            x2="1200"
            y2="564"
            stroke="#96a1aa"
            strokeOpacity="0.08"
            strokeWidth="0.75"
          />
        </svg>

        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-[#e3a64b]/25 blur-[120px]"
        />

        <div className="relative grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
          {/* Identity, description & actions */}
          <div className="flex min-w-0 flex-col lg:col-span-6">
            <Reveal className="flex flex-wrap items-center gap-2.5">
              <span className="abyss-pill inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#8ad6e2] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#62c7d6] shadow-[0_0_8px_rgba(98,_199,_214,0.8)]" />
                {object.category}
              </span>
              <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#c9c6b8]">
                <Compass className="h-3 w-3 text-[#e3a64b]" aria-hidden="true" />
                {object.region}
              </span>
              <span className="font-mono text-[10px] tracking-[0.1em] text-[#96a1aa]">
                {object.catalogDesignation}
              </span>
            </Reveal>

            <Reveal delay={0.05}>
              <h1
                id="dossier-title"
                className="abyss-hero-title mt-5 text-[clamp(2.5rem,4.8vw,4.1rem)] leading-[1.02] text-[#f1e9d8]"
              >
                {object.name}
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium tracking-[0.01em] text-[#e8be7e]">
                <span
                  aria-hidden="true"
                  className="h-px w-6 bg-gradient-to-r from-[#e3a64b] to-transparent"
                />
                {object.classification}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#e4ddce] sm:text-[15px]">
                {object.shortDescription}
              </p>
            </Reveal>

            <Reveal delay={0.16} className="mt-7 flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="md" onClick={() => handleAskAbyssAI()}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Ask Abyss AI</span>
              </Button>

              {object.relatedSimulation && (
                <Link
                  href={`/physics-lab?lab=${object.relatedSimulation.labId}&preset=${object.relatedSimulation.presetId}`}
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-[4px] border border-[#62c7d6]/32 bg-[#62c7d6]/10 px-4 py-2 text-sm font-medium text-[#8ad6e2] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#62c7d6]/60 hover:bg-[#62c7d6]/20 sm:whitespace-nowrap"
                >
                  <Atom className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{object.relatedSimulation.label}</span>
                </Link>
              )}
            </Reveal>

            <Reveal delay={0.22} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[11px] text-[#96a1aa]">
              <span className="inline-flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                Illustrative {visualMode === '3d' ? '3D model' : 'observatory image'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                {object.keyFacts.length} key facts · {object.interestingDiscoveries.length} discoveries
              </span>
            </Reveal>
          </div>

          {/* Stage column: mode switch + live stage + provenance note.
              Kept outside motion wrappers so fallback fullscreen can cover the viewport. */}
          <div className="min-w-0 lg:col-span-6">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                <div
                  role="group"
                  aria-label="Hero visual mode"
                  className="abyss-neumo-inset inline-flex max-w-full flex-wrap items-center rounded-[3px] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setVisualMode('3d')}
                    aria-pressed={visualMode === '3d'}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                      visualMode === '3d'
                        ? 'abyss-liquid text-[#f1e9d8]'
                        : 'text-[#96a1aa] hover:bg-[#151c24]/70 hover:text-[#f1e9d8]'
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
                      'inline-flex shrink-0 items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                      visualMode === 'image'
                        ? 'abyss-liquid text-[#f1e9d8]'
                        : 'text-[#96a1aa] hover:bg-[#151c24]/70 hover:text-[#f1e9d8]'
                    )}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Observatory Image</span>
                  </button>
                </div>

                <span className="font-mono text-[10px] tracking-[0.08em] text-[#96a1aa]">
                  {visualMode === '3d'
                    ? 'Drag to orbit · scroll to zoom'
                    : 'Illustrative observatory plate'}
                </span>
              </div>

              <div className="abyss-border-glow overflow-hidden rounded-[4px] border border-white/12 bg-[#05080b] shadow-[0_36px_90px_-42px_rgba(5,_8,_11,0.98),0_0_70px_-36px_rgba(227,_166,_75,0.55)]">
                {visualMode === '3d' ? (
                  <Celestial3DViewer
                    preset={object.modelPreset}
                    title={object.name}
                    subtitle={`${object.catalogDesignation} · ${object.classification}`}
                    illustrativeLabel="Illustrative 3D visualization"
                    heightClassName="h-[340px] sm:h-[430px] lg:h-[500px]"
                    hideTitleOverlay
                  />
                ) : (
                  <div className="group relative h-[340px] overflow-hidden bg-[#0b0f14] sm:h-[430px] lg:h-[500px]">
                    <Image
                      src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                      alt={object.imageAlt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0b0f14]/92 via-[#0b0f14]/10 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_60%_at_50%_35%,transparent_35%,rgba(5,_8,_11,0.55)_100%)]"
                    />
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/12 bg-[#070b0f]/70 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#8ad6e2] uppercase backdrop-blur-md">
                        Observatory Image
                      </span>
                      <span className="rounded-full border border-white/12 bg-[#070b0f]/70 px-2.5 py-1 font-mono text-[10px] text-[#c9c6b8] backdrop-blur-md">
                        {object.modelPreset}
                      </span>
                    </div>
                    <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-end justify-between gap-2">
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#e4ddce]">
                        {object.catalogDesignation}
                      </span>
                      <span className="rounded-full border border-white/12 bg-[#070b0f]/62 px-2.5 py-1 text-[11px] text-[#c9c6b8] backdrop-blur-md">
                        {object.region}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-start gap-2.5 rounded-[6px] border border-[#e3a64b]/16 bg-[#0e141a]/55 px-4 py-3 text-[11px] leading-relaxed text-[#96a1aa]">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e3a64b]"
                  aria-hidden="true"
                />
                <p>
                  <span className="font-medium text-[#e9c48c]">
                    Illustrative Visualization Note.
                  </span>{' '}
                  {object.illustrativeNote}
                  {settings.showCitations && (
                    <span className="mt-1 block text-[#96a1aa]/80">
                      Reference: {object.sourceCitation}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key facts: one unified instrument strip */}
      <section aria-labelledby="key-facts-heading">
        <Reveal className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="abyss-eyebrow">Measured &amp; Modeled</p>
            <h2
              id="key-facts-heading"
              className="mt-2.5 font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
            >
              Key Facts
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#96a1aa]">
            Observed data &amp; astrophysical model estimates
          </span>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-px overflow-hidden rounded-[4px] border border-white/10 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
          {object.keyFacts.map((fact) => (
            <StaggerItem key={fact.label} className="h-full bg-[#0f151b]/85">
              <div className="flex h-full flex-col justify-between gap-5 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-[#96a1aa]">{fact.label}</p>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 font-mono text-[9px] tracking-[0.1em] uppercase',
                      fact.dataKind === 'observed' ? 'text-[#8ad6e2]' : 'text-[#e8be7e]'
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        fact.dataKind === 'observed'
                          ? 'bg-[#62c7d6] shadow-[0_0_8px_rgba(98,_199,_214,0.8)]'
                          : 'bg-[#e3a64b] shadow-[0_0_8px_rgba(227,_166,_75,0.8)]'
                      )}
                    />
                    {fact.dataKind === 'observed' ? 'Observed' : 'Model-derived'}
                  </span>
                </div>
                <p className="font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums sm:text-xl">
                  {fact.value}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Scientific context: narrative column + significance/discoveries panel */}
      <section
        aria-label="Scientific context"
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
      >
        <Reveal className="lg:col-span-7">
          <p className="abyss-eyebrow">Scientific Context</p>
          <h2 className="mt-2.5 font-display text-[clamp(1.55rem,2.5vw,2.1rem)] font-semibold tracking-[-0.025em] text-[#f1e9d8]">
            Overview
          </h2>
          <div className="mt-5 space-y-4 text-sm leading-[1.8] text-[#e4ddce]/88 sm:text-[15px]">
            {object.overview.map((paragraph, index) => (
              <p
                key={paragraph}
                className={index === 0 ? 'text-[#f1e9d8]' : undefined}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-5">
          <div className="abyss-glass-flat relative overflow-hidden rounded-[4px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-14 h-52 w-52 rounded-full bg-[#62c7d6]/10 blur-[80px]"
            />
            <div className="relative">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#62c7d6]/25 bg-[#62c7d6]/10">
                  <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                </span>
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#f1e9d8]">
                  Scientific Significance
                </h2>
              </div>
              <p className="mt-3.5 text-sm leading-relaxed text-[#e4ddce]/90">
                {object.scientificSignificance}
              </p>
            </div>

            <div className="relative mt-6 border-t border-white/10 pt-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#e3a64b]/25 bg-[#e3a64b]/10">
                  <Sparkles className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                </span>
                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#f1e9d8]">
                  Interesting Discoveries
                </h3>
              </div>
              <ul className="mt-3.5 space-y-3 text-sm leading-relaxed text-[#96a1aa]">
                {object.interestingDiscoveries.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#62c7d6] shadow-[0_0_10px_rgba(98,_199,_214,0.7)]"
                    />
                    <span className="text-[#e4ddce]/90">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Contextual AI band */}
      <Reveal>
        <section
          aria-labelledby="dossier-ai-heading"
          className="abyss-border-glow relative isolate overflow-hidden rounded-[4px] border border-white/10 bg-[#0e141a]/75 p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-[#e3a64b]/22 blur-[90px]"
          />
          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="abyss-liquid flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] text-white">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="abyss-eyebrow">Contextual Learning Companion</p>
              </div>
              <h2
                id="dossier-ai-heading"
                className="mt-4 font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-[#f1e9d8]"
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
                  className="group mt-5 flex items-start gap-3 rounded-[6px] border border-[#62c7d6]/22 bg-[#62c7d6]/6 px-4 py-3.5 transition-all duration-300 hover:border-[#62c7d6]/50 hover:bg-[#62c7d6]/12"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#62c7d6]/25 bg-[#070b0f]/60 text-[#62c7d6]">
                    <Atom className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10px] tracking-[0.12em] text-[#8ad6e2] uppercase">
                      Physics Lab Connection
                    </span>
                    <span className="mt-1 block text-sm font-medium text-[#f1e9d8]">
                      {object.relatedSimulation.label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-[#96a1aa]">
                      {object.relatedSimulation.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-[#8ad6e2] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>

            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                Suggested questions
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {object.suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleAskAbyssAI(question)}
                    className="group flex h-full items-start justify-between gap-3 rounded-[6px] border border-white/10 bg-[#0b0f14]/60 px-4 py-3.5 text-left text-xs leading-relaxed text-[#e4ddce] transition-all duration-300 hover:border-[#e3a64b]/45 hover:bg-[#11171e]/90 hover:text-white"
                  >
                    <span>{question}</span>
                    <ArrowUpRight
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Related lessons */}
      {relatedLessons.length > 0 && (
        <section aria-labelledby="related-lessons-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Study Alongside</p>
              <div className="mt-2.5 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                <h2
                  id="related-lessons-heading"
                  className="font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
                >
                  Related Lessons
                </h2>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
                Guided reading from the Learning Hub that expands on {object.name}.
              </p>
            </div>
            <Link
              href="/learning"
              className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#e9c48c] transition-colors hover:border-[#e3a64b]/45 hover:text-white"
            >
              Open Learning Hub
            </Link>
          </Reveal>

          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedLessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              return (
                <StaggerItem key={lesson.id} className="h-full">
                  <Link
                    href={`/learning/${lesson.id}`}
                    className="abyss-card abyss-card-hover group flex h-full flex-col justify-between rounded-[4px] p-5 sm:p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate rounded-full border border-white/10 bg-[#070b0f]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#8ad6e2] uppercase">
                          {lesson.category}
                        </span>
                        {completed ? (
                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#8ad6e2]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Completed
                          </span>
                        ) : (
                          <span className="shrink-0 font-mono text-[10px] text-[#96a1aa]">
                            {lesson.difficulty}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                        {lesson.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#96a1aa]">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-[#96a1aa]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {lesson.readMinutes} min read
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#f1e9d8] transition-colors group-hover:text-[#8ad6e2]">
                        <span>{completed ? 'Review lesson' : 'Start lesson'}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      )}

      {/* Suggested journeys */}
      {suggestedJourneys.length > 0 && (
        <section aria-labelledby="suggested-journeys-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Guided Expeditions</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Route className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                <h2
                  id="suggested-journeys-heading"
                  className="font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
                >
                  Suggested Learning Journeys
                </h2>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
                Multi-chapter expeditions that place {object.name} in a wider cosmic
                narrative.
              </p>
            </div>
            <Link
              href="/journeys"
              className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#e8be7e] transition-colors hover:border-[#e3a64b]/45 hover:text-white"
            >
              View all journeys
            </Link>
          </Reveal>

          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {suggestedJourneys.map((journey) => (
              <StaggerItem key={journey.id} className="h-full">
                <Link
                  href={`/journeys/${journey.id}`}
                  className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[4px] sm:flex-row"
                >
                  <div className="relative h-40 w-full shrink-0 overflow-hidden bg-[#0b0f14] sm:h-auto sm:w-44">
                    <Image
                      src={JOURNEY_COVER_IMAGES[journey.imageKey]}
                      alt={journey.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11171e]/70 via-transparent to-transparent sm:bg-gradient-to-r" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.08em] text-[#8ad6e2] uppercase">
                        {journey.difficulty} · {journey.durationLabel}
                      </p>
                      <h3 className="mt-1.5 font-display text-base font-semibold tracking-[-0.015em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                        {journey.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#96a1aa]">
                        {journey.overview}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#f1e9d8]">
                      <span>Start Journey</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5"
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

      <NasaMediaGallerySection targetType="object" targetKey={object.slug} />

      {object.slug === 'trappist-1e' && (
        <NasaExoplanetPanel fixedHost="TRAPPIST-1" compact />
      )}

      {/* Related objects */}
      <section aria-labelledby="related-objects-heading" className="space-y-5">
        <Reveal className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="abyss-eyebrow">Continue Exploring</p>
            <div className="mt-2.5 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
              <h2
                id="related-objects-heading"
                className="font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
              >
                Related Celestial Objects
              </h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
              Neighbouring dossiers connected by category, scale, and physics.
            </p>
          </div>
          <Link
            href="/explorer"
            className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#e8be7e] transition-colors hover:border-[#e3a64b]/45 hover:text-white"
          >
            Browse full catalog
          </Link>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {relatedObjects.map((rel) => (
            <StaggerItem key={rel.slug} className="h-full">
              <Link
                href={`/explorer/${rel.slug}`}
                className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[4px]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0f14]">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[rel.imageKey]}
                    alt={rel.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11171e] via-[#11171e]/15 to-transparent" />
                  <div className="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-[#8ad6e2] uppercase">
                      {rel.category}
                    </span>
                    <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-2.5 py-1 font-mono text-[10px] text-[#c9c6b8]">
                      {rel.catalogDesignation}
                    </span>
                  </div>
                  {rel.keyFacts[0] && (
                    <p className="absolute right-4 bottom-3 left-4 truncate font-mono text-[10px] text-[#e4ddce]/90">
                      {rel.keyFacts[0].label}: {rel.keyFacts[0].value}
                    </p>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                      {rel.name}
                    </h3>
                    <p className="mt-1 text-[11px] text-[#e8be7e]">{rel.classification}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#96a1aa]">
                      {rel.shortDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 border-t border-white/10 pt-3.5 text-xs font-medium text-[#f1e9d8] transition-colors group-hover:text-[#8ad6e2]">
                    <span>Explore dossier</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5"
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
