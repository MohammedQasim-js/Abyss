'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CircleDot,
  Clock,
  Cloud,
  Compass,
  Disc3,
  Globe,
  Layers,
  Loader2,
  Moon,
  Orbit,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Telescope,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAbyss } from '@/components/providers/AbyssProvider';
import {
  EXPLORER_CATEGORIES,
  EXPLORER_OBJECTS,
  HERO_SHOWCASE_PRESETS,
  QUICK_SEARCH_SUGGESTIONS,
  filterExplorerObjects,
  getCategoryCounts,
  getExplorerObjectBySlug,
  type ExplorerCategory,
  type ExplorerObject,
} from '@/lib/data/explorer-objects';
import { EXPLORER_OBJECT_IMAGES } from '@/lib/data/media-assets';
import ExplorerNasaHubSection from '@/components/nasa/ExplorerNasaHubSection';
import { Button, Card, Input } from '@/components/ui';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

const Celestial3DViewer = dynamic(
  () => import('@/components/explorer/Celestial3DViewer'),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading 3D celestial scene"
        className="flex h-[320px] w-full items-center justify-center bg-[#070a0e] p-6 font-mono text-[11px] tracking-[0.1em] text-[#96a1aa] sm:h-[400px] lg:h-[460px]"
      >
        <span className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#62c7d6]" aria-hidden="true" />
          Initializing 3D Observatory Stage...
        </span>
      </div>
    ),
  }
);

const CATEGORY_ICONS: Record<ExplorerCategory, LucideIcon> = {
  Stars: Sun,
  Planets: Globe,
  Moons: Moon,
  Nebulae: Cloud,
  Galaxies: Disc3,
  'Black Holes': CircleDot,
  Exoplanets: Telescope,
};

interface ExplorerCollectionDef {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  slugs: readonly string[];
}

/**
 * Thematic collections assembled from real dossier slugs. Any slug missing
 * from the current catalog is dropped before rendering.
 */
const COLLECTION_DEFS: readonly ExplorerCollectionDef[] = [
  {
    id: 'relativistic-depths',
    eyebrow: 'Extreme Gravity',
    title: 'Relativistic Depths',
    description:
      'Event horizons, relativistic jets, and the collapsed remnants of massive stars.',
    slugs: ['sagittarius-a', 'm87-star', 'crab-nebula'],
  },
  {
    id: 'ocean-worlds',
    eyebrow: 'Water & Ice',
    title: 'Ocean Worlds',
    description:
      'Subsurface seas beneath icy shells and worlds inside distant habitable zones.',
    slugs: ['enceladus', 'europa', 'earth', 'trappist-1e'],
  },
  {
    id: 'star-nurseries',
    eyebrow: 'Stellar Lifecycle',
    title: 'Star Nurseries & Remnants',
    description:
      'From the Sun’s photosphere to the nebulae where stars are born and die.',
    slugs: ['sun', 'orion-nebula', 'crab-nebula'],
  },
  {
    id: 'planetary-tour',
    eyebrow: 'Solar Neighborhood',
    title: 'Planetary Grand Tour',
    description:
      'Rocky worlds, gas giants, rings, and the architecture of planetary systems.',
    slugs: ['solar-system', 'jupiter', 'saturn', 'mars'],
  },
];

function CelestialObjectCard({ object }: { object: ExplorerObject }) {
  const [primaryFact] = object.keyFacts;
  return (
    <Link
      href={`/explorer/${object.slug}`}
      data-testid={`explorer-card-${object.slug}`}
      className="abyss-card abyss-card-hover group relative flex h-full flex-col overflow-hidden rounded-[4px]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0f14]">
        <Image
          src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
          alt={object.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          referrerPolicy="no-referrer"
          className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f151b] via-[#0f151b]/15 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(227,_166,_75,0.16),transparent_65%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4">
          <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#8ad6e2] uppercase">
            {object.category}
          </span>
          <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-2.5 py-1 font-mono text-[10px] text-[#c9c6b8]">
            {object.catalogDesignation}
          </span>
        </div>

        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
          <p className="translate-y-1 font-mono text-[10px] tracking-[0.06em] text-[#d3ccbd]/85 transition-transform duration-500 group-hover:translate-y-0">
            {object.classification}
          </p>
          {primaryFact && (
            <span className="hidden rounded-[4px] border border-white/12 bg-[#070b0f]/72 px-2.5 py-1.5 text-right font-mono text-[10px] text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] sm:block">
              <span className="block text-[9px] tracking-[0.06em] text-[#96a1aa]">
                {primaryFact.label}
              </span>
              {primaryFact.value}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
            {object.name}
          </h3>
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0b0f14]/50 text-[#e3a64b] transition-all duration-300 group-hover:border-[#62c7d6]/45 group-hover:bg-[#62c7d6]/10 group-hover:text-[#8ad6e2]">
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#96a1aa]">
          {object.shortDescription}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
          <span className="truncate text-[11px] text-[#96a1aa]/85">
            {object.region}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#f1e9d8] transition-colors group-hover:text-[#8ad6e2]">
            <span>Inspect</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function ExplorerLandingView({
  objects = EXPLORER_OBJECTS,
}: {
  objects?: readonly ExplorerObject[];
}) {
  const { progress, settings } = useAbyss();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<ExplorerCategory | 'All'>('All');
  const [activeCollectionId, setActiveCollectionId] = React.useState<string | null>(null);
  const [showcaseSlug, setShowcaseSlug] = React.useState<string>(
    HERO_SHOWCASE_PRESETS[0].slug
  );
  const [searchFocused, setSearchFocused] = React.useState(false);

  const categoryCounts = React.useMemo(() => getCategoryCounts(objects), [objects]);

  const collections = React.useMemo(
    () =>
      COLLECTION_DEFS.map((def) => {
        const resolved = def.slugs
          .map((slug) => objects.find((obj) => obj.slug === slug))
          .filter((obj): obj is ExplorerObject => Boolean(obj));
        return { ...def, objects: resolved };
      }).filter((collection) => collection.objects.length > 0),
    [objects]
  );

  const activeCollection = React.useMemo(
    () => collections.find((collection) => collection.id === activeCollectionId) ?? null,
    [collections, activeCollectionId]
  );

  const filteredObjects = React.useMemo(() => {
    const base = filterExplorerObjects(objects, {
      query: searchQuery,
      category: activeCategory,
    });
    if (!activeCollection) return base;
    const allowed = new Set(activeCollection.objects.map((obj) => obj.slug));
    return base.filter((obj) => allowed.has(obj.slug));
  }, [objects, searchQuery, activeCategory, activeCollection]);

  const liveSuggestions = React.useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return objects.filter((o) => o.featured).slice(0, 5);
    }
    return filterExplorerObjects(objects, { query: trimmed }).slice(0, 5);
  }, [objects, searchQuery]);

  const featuredObjects = React.useMemo(
    () => objects.filter((obj) => obj.featured),
    [objects]
  );

  const spotlightObject = React.useMemo(() => {
    const priority = ['sagittarius-a', 'andromeda-galaxy', 'orion-nebula', 'saturn'];
    for (const slug of priority) {
      const match = featuredObjects.find((obj) => obj.slug === slug);
      if (match) return match;
    }
    return featuredObjects[0];
  }, [featuredObjects]);

  const secondaryFeatured = React.useMemo(() => {
    const preferredOrder = ['saturn', 'earth', 'orion-nebula', 'trappist-1e', 'jupiter', 'sun'];
    const remaining = featuredObjects.filter((obj) => obj.slug !== spotlightObject?.slug);
    const ordered = [
      ...preferredOrder
        .map((slug) => remaining.find((obj) => obj.slug === slug))
        .filter((obj): obj is ExplorerObject => Boolean(obj)),
      ...remaining.filter((obj) => !preferredOrder.includes(obj.slug)),
    ];
    return ordered.slice(0, 4);
  }, [featuredObjects, spotlightObject?.slug]);

  const recentlyExploredObjects = React.useMemo(() => {
    const resolved: ExplorerObject[] = [];
    const seen = new Set<string>();
    for (const id of progress.exploredObjectIds) {
      const match =
        objects.find((obj) => obj.slug === id || obj.id === id) ??
        getExplorerObjectBySlug(id);
      if (match && !seen.has(match.slug)) {
        seen.add(match.slug);
        resolved.push(match);
      }
    }
    return resolved.slice(0, 4);
  }, [objects, progress.exploredObjectIds]);

  const activeShowcase =
    HERO_SHOWCASE_PRESETS.find((item) => item.slug === showcaseSlug) ??
    HERO_SHOWCASE_PRESETS[0];

  const activeShowcaseObject = React.useMemo(
    () =>
      objects.find((obj) => obj.slug === activeShowcase.slug) ??
      getExplorerObjectBySlug(activeShowcase.slug) ??
      EXPLORER_OBJECTS[0],
    [objects, activeShowcase.slug]
  );

  const showcaseImage = activeShowcaseObject
    ? EXPLORER_OBJECT_IMAGES[activeShowcaseObject.imageKey]
    : null;

  const isFiltered =
    searchQuery.trim().length > 0 ||
    activeCategory !== 'All' ||
    Boolean(activeCollection);

  const scrollToCatalog = () => {
    window.requestAnimationFrame(() => {
      document.getElementById('catalog-results-heading')?.scrollIntoView({
        behavior: settings.reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setActiveCollectionId(null);
    if (value.trim().length > 0) setSearchFocused(true);
  };

  const handleCategorySelect = (category: ExplorerCategory | 'All') => {
    setActiveCategory(category);
    setActiveCollectionId(null);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setActiveCollectionId(null);
    const matchingCategory = EXPLORER_CATEGORIES.find(
      (cat) => cat.toLowerCase() === suggestion.toLowerCase()
    );
    if (matchingCategory) {
      setActiveCategory(matchingCategory);
      setSearchQuery('');
      scrollToCatalog();
      return;
    }
    if (suggestion.toLowerCase() === 'ocean moons') {
      setActiveCategory('Moons');
      setSearchQuery('');
      scrollToCatalog();
      return;
    }
    setActiveCategory('All');
    setSearchQuery(suggestion);
    scrollToCatalog();
  };

  const handleCollectionSelect = (collectionId: string) => {
    setSearchQuery('');
    setActiveCategory('All');
    setActiveCollectionId(collectionId);
    scrollToCatalog();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setActiveCollectionId(null);
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Immersive 3D Cosmic Explorer Hero */}
      <section
        aria-labelledby="cosmic-explorer-title"
        className="abyss-border-glow relative overflow-hidden rounded-[4px] bg-[#070a0e] shadow-[0_46px_120px_-52px_rgba(5,_8,_11,0.97)]"
      >
        {showcaseImage && (
          <Image
            src={showcaseImage}
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="(max-width: 1320px) 100vw, 1320px"
            referrerPolicy="no-referrer"
            className="scale-105 object-cover object-right opacity-35"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070a0e] via-[#070a0e]/88 to-[#070a0e]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070a0e] via-transparent to-[#070a0e]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_75%_at_10%_40%,rgba(227,_166,_75,0.2),transparent_66%)]"
        />

        {/* Observatory coordinate hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 640"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <circle
            cx="950"
            cy="310"
            r="220"
            fill="none"
            stroke="#96a1aa"
            strokeOpacity="0.28"
            strokeWidth="0.75"
            strokeDasharray="3 8"
          />
          <circle
            cx="950"
            cy="310"
            r="350"
            fill="none"
            stroke="#62c7d6"
            strokeOpacity="0.2"
            strokeWidth="0.75"
          />
          <line
            x1="0"
            y1="560"
            x2="1200"
            y2="560"
            stroke="#96a1aa"
            strokeOpacity="0.08"
            strokeWidth="0.75"
          />
        </svg>

        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-[#e3a64b]/25 blur-[120px]"
        />

        <div className="relative grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:p-10">
          <div className="min-w-0 lg:col-span-5">
            <Reveal>
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.16em] text-[#8ad6e2] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62c7d6] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#62c7d6]" />
                </span>
                Interactive 3D Observatory Catalog
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <h1
                id="cosmic-explorer-title"
                className="abyss-hero-title mt-5 text-[clamp(2.7rem,5.4vw,4.6rem)] text-[#f1e9d8]"
              >
                <span className="abyss-gradient-text">Cosmic</span>{' '}
                <span className="block pb-2">Explorer</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#c9c6b8] sm:text-[15px]">
                Inspect procedural 3D astronomical stages, search curated dossiers
                across seven cosmic categories, and follow the data into physics
                simulations and guided journeys.
              </p>
            </Reveal>

            <Reveal delay={0.18} className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/explorer/${activeShowcase.slug}`}
                className="abyss-liquid group inline-flex h-12 shrink-0 items-center gap-2.5 rounded-[4px] px-5 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>Open {activeShowcase.label} Dossier</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/app"
                className="abyss-glass inline-flex h-12 shrink-0 items-center gap-2 rounded-[4px] px-5 text-sm font-medium text-[#f1e9d8] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#e3a64b]/50 whitespace-nowrap"
              >
                <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <span>Observatory Home</span>
              </Link>
            </Reveal>

            <Reveal
              delay={0.24}
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[11px] text-[#96a1aa]"
            >
              <span>
                <strong className="font-mono text-[13px] font-semibold text-[#f1e9d8] tabular-nums">
                  {objects.length}
                </strong>{' '}
                dossier entries
              </span>
              <span>
                <strong className="font-mono text-[13px] font-semibold text-[#f1e9d8] tabular-nums">
                  {EXPLORER_CATEGORIES.length}
                </strong>{' '}
                cosmic categories
              </span>
              <span>
                <strong className="font-mono text-[13px] font-semibold text-[#f1e9d8] tabular-nums">
                  {HERO_SHOWCASE_PRESETS.length}
                </strong>{' '}
                live 3D showcase stages
              </span>
            </Reveal>
          </div>

          {/*
            Interactive 3D stage — intentionally outside Reveal/Stagger wrappers
            so fallback fullscreen positioning is never constrained by a
            transformed ancestor.
          */}
          <div className="min-w-0 lg:col-span-7">
            <div className="abyss-border-glow overflow-hidden rounded-[4px] border border-white/10 bg-[#05080b] shadow-[0_36px_90px_-42px_rgba(5,_8,_11,0.98),0_0_70px_-34px_rgba(227,_166,_75,0.55)]">
              <Celestial3DViewer
                preset={activeShowcase.preset}
                title={activeShowcase.label}
                subtitle={activeShowcase.subtitle}
                illustrativeLabel={activeShowcase.illustrativeLabel}
                heightClassName="h-[320px] sm:h-[400px] lg:h-[460px]"
              />
            </div>

            {/* Hero 3D Stage Target Switcher */}
            <div className="abyss-glass-flat mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[4px] px-4 py-3">
              <div className="flex shrink-0 items-center gap-2 text-xs text-[#c9c6b8]">
                <Orbit className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <span>Preview in 3D stage:</span>
              </div>

              <div
                role="group"
                aria-label="3D showcase presets"
                className="abyss-neumo-inset flex max-w-full items-center gap-1 overflow-x-auto rounded-[3px] p-1"
              >
                {HERO_SHOWCASE_PRESETS.map((item) => {
                  const active = item.slug === activeShowcase.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setShowcaseSlug(item.slug)}
                      className={cn(
                        'shrink-0 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                        active
                          ? 'abyss-liquid text-[#f1e9d8]'
                          : 'text-[#96a1aa] hover:bg-[#151c24]/70 hover:text-[#f1e9d8]'
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Discovery Console: Search, Suggestions & Category Navigation */}
      <section
        aria-label="Search and filter celestial objects"
        className="relative z-20 space-y-4"
      >
        <Reveal className="relative z-30">
          <div className="abyss-glass-strong rounded-[4px] p-3 sm:p-4">
            <div
              className="relative"
              onBlur={(e) => {
                const next = e.relatedTarget as Node | null;
                if (!next || !e.currentTarget.contains(next)) {
                  setSearchFocused(false);
                }
              }}
            >
              <Search
                className="pointer-events-none absolute top-1/2 left-4 z-10 h-4 w-4 -translate-y-1/2 text-[#8ad6e2]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setSearchFocused(false);
                  }
                }}
                placeholder="Search stars, planets, moons, nebulae, galaxies, black holes, or exoplanets..."
                aria-label="Search celestial objects"
                className="h-13 rounded-[4px] border-white/10 bg-[#070b0f]/70 pr-12 pl-11 text-sm shadow-[inset_4px_4px_10px_rgba(5,_8,_11,0.65),inset_-3px_-3px_8px_rgba(40,_50,_60,0.16)] sm:h-14"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="abyss-neumo abyss-neumo-hover absolute top-1/2 right-3 z-10 -translate-y-1/2 rounded-[3px] p-1.5 text-[#96a1aa] hover:text-[#f1e9d8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              {searchFocused && searchQuery.trim().length > 0 && liveSuggestions.length > 0 && (
                <div
                  role="group"
                  aria-label="Matching celestial objects"
                  className="abyss-glass-strong absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-[4px] shadow-[0_30px_70px_-28px_rgba(5,_8,_11,0.95)]"
                >
                  {liveSuggestions.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/explorer/${item.slug}`}
                      className="group flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3 text-xs transition-colors last:border-b-0 hover:bg-[#151c24]/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate text-[#96a1aa]">
                          {item.classification} · {item.catalogDesignation}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[#8ad6e2]">
                        {item.category}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-xs">
              <span className="font-mono text-[10px] tracking-[0.12em] text-[#96a1aa] uppercase">
                Suggestions:
              </span>
              {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleSuggestionClick(term)}
                  className="abyss-pill rounded-full px-3 py-1.5 text-xs text-[#c9c6b8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#62c7d6]/50 hover:text-[#f1e9d8]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div
            role="group"
            aria-label="Filter celestial objects by category"
            className="abyss-glass-flat flex items-center gap-1.5 overflow-x-auto rounded-[4px] p-2.5"
          >
            <button
              type="button"
              aria-pressed={activeCategory === 'All'}
              onClick={() => handleCategorySelect('All')}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-[3px] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                activeCategory === 'All'
                  ? 'abyss-liquid text-[#f1e9d8]'
                  : 'text-[#96a1aa] hover:bg-[#151c24]/70 hover:text-[#f1e9d8]'
              )}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Categories</span>
              <span className="font-mono text-[11px] opacity-80">
                {objects.length}
              </span>
            </button>

            {EXPLORER_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategorySelect(category)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-[3px] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-all duration-200',
                    active
                      ? 'abyss-liquid text-[#f1e9d8]'
                      : 'text-[#96a1aa] hover:bg-[#151c24]/70 hover:text-[#f1e9d8]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{category}</span>
                  <span className="font-mono text-[11px] opacity-80">
                    {categoryCounts[category]}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* Recently Explored Objects */}
      {!isFiltered && recentlyExploredObjects.length > 0 && (
        <section aria-labelledby="recently-explored-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Personal Log</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <h2
                  id="recently-explored-heading"
                  className="font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
                >
                  Recently Explored
                </h2>
              </div>
            </div>
            <Link
              href="/progress"
              className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#e8be7e] transition-colors hover:border-[#e3a64b]/45 hover:text-white"
            >
              View exploration log
            </Link>
          </Reveal>

          <div
            className={cn(
              'abyss-glass-flat grid grid-cols-1 gap-px overflow-hidden rounded-[4px] bg-[#96a1aa]/10',
              recentlyExploredObjects.length > 2
                ? 'sm:grid-cols-2 lg:grid-cols-4'
                : recentlyExploredObjects.length === 2
                  ? 'sm:grid-cols-2'
                  : ''
            )}
          >
            {recentlyExploredObjects.map((obj) => (
              <Link
                key={obj.slug}
                href={`/explorer/${obj.slug}`}
                className="group flex items-center gap-3.5 bg-[#0b0f14]/75 p-4 transition-colors hover:bg-[#151c24]/85"
              >
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-[3px] border border-white/10 bg-[#0b0f14]">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[obj.imageKey]}
                    alt={obj.imageAlt}
                    fill
                    sizes="64px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[10px] tracking-[0.08em] text-[#8ad6e2] uppercase">
                    {obj.category}
                  </p>
                  <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                    {obj.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#96a1aa]">
                    {obj.catalogDesignation}
                  </p>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#070b0f]/60 text-[#96a1aa] transition-colors group-hover:border-[#62c7d6]/40 group-hover:text-[#8ad6e2]">
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Object Collections */}
      {!isFiltered && collections.length > 0 && (
        <section aria-labelledby="collections-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Object Collections</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                <h2
                  id="collections-heading"
                  className="font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
                >
                  Curated Paths Through the Catalog
                </h2>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
                Thematic sets drawn from real dossiers — open one to filter the
                catalog to that collection.
              </p>
            </div>
            <span className="abyss-pill rounded-full px-3.5 py-1.5 font-mono text-[11px] text-[#c9c6b8]">
              {collections.length} collections
            </span>
          </Reveal>

          <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {collections.map((collection) => {
              const lead = collection.objects[0];
              return (
                <StaggerItem key={collection.id} className="h-full">
                  <button
                    type="button"
                    onClick={() => handleCollectionSelect(collection.id)}
                    data-testid={`explorer-collection-${collection.id}`}
                    className="abyss-card abyss-card-hover group relative isolate flex h-full min-h-[224px] w-full flex-col justify-between overflow-hidden rounded-[4px] p-5 text-left"
                  >
                    <Image
                      src={EXPLORER_OBJECT_IMAGES[lead.imageKey]}
                      alt=""
                      aria-hidden="true"
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-45 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#080c11] via-[#080c11]/76 to-[#080c11]/25"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-[#e3a64b]/25 blur-[60px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />

                    <div className="relative flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#8ad6e2] uppercase">
                        {collection.eyebrow}
                      </span>
                      <span className="font-mono text-[10px] text-[#c9c6b8]">
                        {collection.objects.length} objects
                      </span>
                    </div>

                    <div className="relative mt-10">
                      <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#f1e9d8]">
                        {collection.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#c9c6b8]">
                        {collection.description}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#f1e9d8] transition-colors group-hover:text-[#8ad6e2]">
                        <span>Open collection</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      )}

      {/* Featured Discoveries */}
      {!isFiltered && spotlightObject && (
        <section aria-labelledby="featured-objects-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Observatory Spotlight</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                <h2
                  id="featured-objects-heading"
                  className="font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
                >
                  Featured Discoveries
                </h2>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
                Flagship observatory targets spanning stellar physics, planetary
                systems, nebulae, galaxies, and event horizons.
              </p>
            </div>
            <span className="abyss-pill rounded-full px-3.5 py-1.5 font-mono text-[11px] text-[#c9c6b8]">
              {featuredObjects.length} highlights
            </span>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
            <Reveal className="lg:col-span-7">
              <Link
                href={`/explorer/${spotlightObject.slug}`}
                data-testid={`explorer-card-${spotlightObject.slug}`}
                className="abyss-card abyss-card-hover group relative isolate flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-[4px] p-6 sm:min-h-[480px] sm:p-8"
              >
                <Image
                  src={EXPLORER_OBJECT_IMAGES[spotlightObject.imageKey]}
                  alt={spotlightObject.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#070a0e] via-[#070a0e]/48 to-[#070a0e]/10"
                />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-5 sm:p-6">
                  <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#8ad6e2] uppercase">
                    {spotlightObject.category}
                  </span>
                  <span className="rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1 font-mono text-[10px] text-[#c9c6b8]">
                    {spotlightObject.catalogDesignation}
                  </span>
                </div>

                <div className="relative max-w-xl">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#e3a64b] uppercase">
                    Featured discovery · {spotlightObject.region}
                  </p>
                  <h3 className="mt-2.5 font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-[#f1e9d8]">
                    {spotlightObject.name}
                  </h3>
                  <p className="mt-2 text-sm font-medium text-[#e8be7e]">
                    {spotlightObject.classification}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#d3ccbd]">
                    {spotlightObject.shortDescription}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <span className="abyss-liquid inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-semibold text-white">
                      <span>Explore dossier</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {spotlightObject.keyFacts[0] && (
                      <span className="rounded-full border border-white/12 bg-[#070b0f]/62 px-3 py-1.5 font-mono text-[10px] text-[#c9c6b8]">
                        {spotlightObject.keyFacts[0].label}:{' '}
                        {spotlightObject.keyFacts[0].value}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </Reveal>

            {secondaryFeatured.length > 0 && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5">
                {secondaryFeatured.map((object, index) => (
                  <Reveal key={object.slug} delay={0.06 + index * 0.04} className="h-full">
                    <Link
                      href={`/explorer/${object.slug}`}
                      data-testid={`explorer-card-${object.slug}`}
                      className="abyss-card abyss-card-hover group relative isolate flex h-full min-h-[220px] flex-col justify-end overflow-hidden rounded-[4px] p-5"
                    >
                      <Image
                        src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                        alt={object.imageAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#070a0e] via-[#070a0e]/62 to-[#070a0e]/12"
                      />
                      <div className="relative">
                        <p className="truncate font-mono text-[10px] tracking-[0.1em] text-[#8ad6e2] uppercase">
                          {object.category} · {object.catalogDesignation}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                          {object.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#c9c6b8]">
                          {object.shortDescription}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#f1e9d8] transition-colors group-hover:text-[#8ad6e2]">
                          <span>Inspect</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 text-[#e3a64b] transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Full Searchable & Filterable Catalog */}
      <section aria-labelledby="catalog-results-heading" className="space-y-5">
        <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="abyss-eyebrow">
              {activeCollection ? 'Object Collection' : 'Deep-Sky Catalog'}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
              <h2
                id="catalog-results-heading"
                className="scroll-mt-28 font-display text-[clamp(1.45rem,2.3vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#f1e9d8]"
              >
                {activeCollection
                  ? activeCollection.title
                  : activeCategory === 'All'
                    ? 'All Celestial Objects'
                    : `${activeCategory} Catalog`}
              </h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
              {isFiltered
                ? activeCollection
                  ? `${activeCollection.description} Showing ${filteredObjects.length} ${filteredObjects.length === 1 ? 'object' : 'objects'}.`
                  : `Showing ${filteredObjects.length} matching ${filteredObjects.length === 1 ? 'object' : 'objects'}${searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}.`
                : 'Select any celestial object to inspect its interactive 3D stage, key scientific facts, discoveries, and related simulations.'}
            </p>
          </div>

          {isFiltered && (
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </Button>
          )}
        </Reveal>

        {filteredObjects.length === 0 ? (
          <Card
            data-testid="explorer-empty-state"
            className="flex flex-col items-center justify-center rounded-[4px] px-6 py-16 text-center"
          >
            <div className="abyss-neumo flex h-14 w-14 items-center justify-center rounded-[6px] text-[#62c7d6]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold tracking-[-0.02em] text-[#f1e9d8]">
              No celestial objects matched your search
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#96a1aa]">
              We couldn&apos;t find an entry for{' '}
              <span className="font-medium text-[#f1e9d8]">
                &ldquo;{searchQuery.trim() || activeCategory}&rdquo;
              </span>
              . Try searching for a star, planet, moon, nebula, galaxy, or black hole such
              as Saturn, Orion Nebula, or M87*.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <Button variant="primary" size="sm" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show All Objects</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleSuggestionClick('Black Holes')}
              >
                <span>Browse Black Holes</span>
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {filteredObjects.map((object) => (
              <CelestialObjectCard key={object.slug} object={object} />
            ))}
          </div>
        )}
      </section>

      <ExplorerNasaHubSection />
    </div>
  );
}
