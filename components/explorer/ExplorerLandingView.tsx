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
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';

const Celestial3DViewer = dynamic(
  () => import('@/components/explorer/Celestial3DViewer'),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading 3D celestial scene"
        className="flex h-[360px] w-full items-center justify-center bg-[#070a0e] p-6 font-mono text-xs text-[#96a1aa] sm:h-[460px] lg:h-[560px]"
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

function SectionHeading({
  title,
  description,
  headingId,
  headingClassName,
  action,
}: {
  title: string;
  description: string;
  headingId?: string;
  headingClassName?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#f1e9d8]/12 pt-5">
      <div className="min-w-0 max-w-2xl">
        <h2
          id={headingId}
          className={cn(
            'font-display text-[clamp(1.65rem,2.7vw,2.3rem)] leading-[1.05] tracking-[-0.02em] text-[#f1e9d8]',
            headingClassName
          )}
        >
          {title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#96a1aa]">{description}</p>
      </div>
      {action}
    </div>
  );
}

function CelestialObjectCard({ object }: { object: ExplorerObject }) {
  const [primaryFact] = object.keyFacts;
  return (
    <Link
      href={`/explorer/${object.slug}`}
      data-testid={`explorer-card-${object.slug}`}
      className="group flex h-full flex-col border border-[#f1e9d8]/12 bg-[#0d1318] transition-colors duration-200 hover:border-[#e3a64b]/45"
    >
      <div className="atlas-figure relative aspect-[16/10] w-full">
        <Image
          src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
          alt={object.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          referrerPolicy="no-referrer"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-transparent to-[#05080b]/35"
        />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
          <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-2 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
            {object.category}
          </span>
          <span className="border border-[#f1e9d8]/14 bg-[#070b0f]/90 px-2 py-1 font-mono text-xs text-[#c9c6b8]">
            {object.catalogDesignation}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
          <p className="font-mono text-xs leading-snug text-[#e4ddce]">
            {object.classification}
          </p>
          {primaryFact && (
            <span className="hidden shrink-0 border-l border-[#f1e9d8]/20 pl-3 text-right sm:block">
              <span className="block font-mono text-xs text-[#96a1aa]">
                {primaryFact.label}
              </span>
              <span className="block font-mono text-xs text-[#f1e9d8] tabular-nums">
                {primaryFact.value}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-tight text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
            {object.name}
          </h3>
          <ArrowUpRight
            className="mt-0.5 h-4 w-4 shrink-0 text-[#e3a64b]"
            aria-hidden="true"
          />
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#96a1aa]">
          {object.shortDescription}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#f1e9d8]/10 pt-4 text-xs">
          <span className="truncate text-[#96a1aa]">{object.region}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
            <span>Inspect</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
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
    <div className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-6 lg:px-8">
      {/* Exploration-first hero with dominant live 3D stage */}
      <section
        aria-labelledby="cosmic-explorer-title"
        className="border-b border-[#f1e9d8]/12 pb-8 pt-2"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="min-w-0 lg:col-span-4">
            <h1
              id="cosmic-explorer-title"
              className="font-display text-[clamp(2.9rem,4.7vw,4.5rem)] leading-[0.98] tracking-[-0.02em] text-[#f1e9d8]"
            >
              Cosmic <span className="block text-[#e3a64b]">Explorer</span>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#c9c6b8]">
              Inspect procedural 3D astronomical stages, search curated dossiers
              across seven cosmic categories, and follow the data into physics
              simulations and guided journeys.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={`/explorer/${activeShowcase.slug}`} className="atlas-cta group">
                <span>Open {activeShowcase.label} dossier</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link href="/app" className="atlas-cta atlas-cta-outline">
                <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <span>Observatory Home</span>
              </Link>
            </div>

            <dl className="mt-7 grid grid-cols-3 border-t border-[#f1e9d8]/12 pt-4">
              <div>
                <dt className="atlas-kicker">Dossiers</dt>
                <dd className="mt-1 font-mono text-lg text-[#f1e9d8] tabular-nums">
                  {objects.length}
                </dd>
              </div>
              <div className="border-l border-[#f1e9d8]/12 pl-4">
                <dt className="atlas-kicker">Categories</dt>
                <dd className="mt-1 font-mono text-lg text-[#f1e9d8] tabular-nums">
                  {EXPLORER_CATEGORIES.length}
                </dd>
              </div>
              <div className="border-l border-[#f1e9d8]/12 pl-4">
                <dt className="atlas-kicker">3D stages</dt>
                <dd className="mt-1 font-mono text-lg text-[#f1e9d8] tabular-nums">
                  {HERO_SHOWCASE_PRESETS.length}
                </dd>
              </div>
            </dl>
          </div>

          {/* Stage kept outside motion wrappers so fallback fullscreen can cover the viewport */}
          <div className="min-w-0 lg:col-span-8">
            <div className="atlas-frame">
              <Celestial3DViewer
                preset={activeShowcase.preset}
                title={activeShowcase.label}
                subtitle={activeShowcase.subtitle}
                illustrativeLabel={activeShowcase.illustrativeLabel}
                heightClassName="h-[360px] sm:h-[460px] lg:h-[560px]"
                fallbackImageSrc={showcaseImage ?? undefined}
                fallbackImageAlt={`${activeShowcaseObject.name} observatory illustration`}
              />
            </div>

            <div className="mt-3 flex flex-col gap-3 border border-[#f1e9d8]/12 bg-[#0d1318] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex shrink-0 items-center gap-2">
                <Orbit className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <span className="atlas-kicker">Preview in 3D stage</span>
              </div>

              <div
                role="group"
                aria-label="3D showcase presets"
                className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5"
              >
                {HERO_SHOWCASE_PRESETS.map((item) => {
                  const active = item.slug === activeShowcase.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setShowcaseSlug(item.slug)}
                      className="atlas-chip shrink-0"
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

      {/* Discovery console: search, suggestions, category filters */}
      <section
        aria-label="Search and filter celestial objects"
        className="relative z-30 mt-8"
      >
        <div className="atlas-panel p-3 sm:p-4">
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
              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-[#8ad6e2]"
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
              className="h-12 border-[#f1e9d8]/16 bg-[#070b0f] pr-12 pl-10 text-sm shadow-none placeholder:text-[#8f9aa3] sm:h-13"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#96a1aa] hover:bg-[#f1e9d8]/8 hover:text-[#f1e9d8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {searchFocused &&
              searchQuery.trim().length > 0 &&
              liveSuggestions.length > 0 && (
                <div
                  role="group"
                  aria-label="Matching celestial objects"
                  className="absolute inset-x-0 top-full z-40 mt-1 overflow-hidden border border-[#f1e9d8]/18 bg-[#0b1015] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.92)]"
                >
                  {liveSuggestions.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/explorer/${item.slug}`}
                      className="group flex items-center justify-between gap-3 border-b border-[#f1e9d8]/8 px-4 py-3 text-xs last:border-b-0 hover:bg-[#151c24]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#f1e9d8] group-hover:text-[#e8be7e]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate text-[#96a1aa]">
                          {item.classification} · {item.catalogDesignation}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#8ad6e2]">
                        {item.category}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#f1e9d8]/10 pt-3">
            <span className="atlas-kicker mr-1">Try</span>
            {QUICK_SEARCH_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleSuggestionClick(term)}
                className="border border-[#f1e9d8]/14 px-2.5 py-1.5 text-xs text-[#c9c6b8] transition-colors hover:border-[#62c7d6]/50 hover:text-[#f1e9d8]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter celestial objects by category"
          className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            aria-pressed={activeCategory === 'All'}
            onClick={() => handleCategorySelect('All')}
            className="atlas-chip shrink-0"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Categories</span>
            <span className="font-mono">{objects.length}</span>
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
                className="atlas-chip shrink-0"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{category}</span>
                <span className="font-mono">{categoryCounts[category]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Explored Objects */}
      {!isFiltered && recentlyExploredObjects.length > 0 && (
        <section aria-labelledby="recently-explored-heading" className="mt-12 lg:mt-16">
          <SectionHeading
            title="Recently explored"
            description="Objects you have already opened, kept here for a quick return."
            headingId="recently-explored-heading"
            action={
              <Link
                href="/progress"
                className="atlas-link shrink-0 pb-1"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View exploration log</span>
              </Link>
            }
          />

          <div className="mt-5 grid grid-cols-1 border-t border-l border-[#f1e9d8]/12 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyExploredObjects.map((obj) => (
              <Link
                key={obj.slug}
                href={`/explorer/${obj.slug}`}
                className="group flex items-center gap-3.5 border-r border-b border-[#f1e9d8]/12 bg-[#0b1015]/55 p-4 transition-colors hover:bg-[#111820]"
              >
                <div className="relative h-14 w-16 shrink-0 overflow-hidden border border-[#f1e9d8]/12 bg-[#0b0f14]">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[obj.imageKey]}
                    alt={obj.imageAlt}
                    fill
                    sizes="64px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                    {obj.category}
                  </p>
                  <p className="mt-0.5 truncate font-display text-base text-[#f1e9d8] group-hover:text-[#e8be7e]">
                    {obj.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#96a1aa]">
                    {obj.catalogDesignation}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#96a1aa] group-hover:text-[#8ad6e2]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Object Collections */}
      {!isFiltered && collections.length > 0 && (
        <section aria-labelledby="collections-heading" className="mt-12 lg:mt-16">
          <SectionHeading
            title="Curated paths through the catalog"
            description="Thematic sets drawn from real dossiers — open one to filter the catalog to that collection."
            headingId="collections-heading"
            action={
              <span className="shrink-0 pb-1 font-mono text-xs text-[#96a1aa]">
                {collections.length} collections
              </span>
            }
          />

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((collection, collectionIndex) => {
              const lead = collection.objects[0];
              return (
                <button
                  key={collection.id}
                  type="button"
                  onClick={() => handleCollectionSelect(collection.id)}
                  data-testid={`explorer-collection-${collection.id}`}
                  className="atlas-frame group flex min-h-[280px] w-full flex-col justify-between p-5 text-left transition-colors hover:border-[#e3a64b]/45"
                >
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[lead.imageKey]}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    referrerPolicy="no-referrer"
                    className="object-cover opacity-55 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-[#05080b]/72 to-[#05080b]/25"
                  />

                  <div className="relative flex items-center justify-between gap-2">
                    <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/85 px-2 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                      {collection.eyebrow}
                    </span>
                    <span className="font-mono text-xs text-[#c9c6b8]">
                      {String(collectionIndex + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="relative">
                    <h3 className="font-display text-xl leading-tight text-[#f1e9d8]">
                      {collection.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#c9c6b8]">
                      {collection.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#f1e9d8]/16 pt-3 text-xs">
                      <span className="font-mono text-[#c9c6b8]">
                        {collection.objects.length} objects
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
                        Open collection
                        <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Discoveries */}
      {!isFiltered && spotlightObject && (
        <section aria-labelledby="featured-objects-heading" className="mt-12 lg:mt-16">
          <SectionHeading
            title="Featured discoveries"
            description="Flagship observatory targets spanning stellar physics, planetary systems, nebulae, galaxies, and event horizons."
            headingId="featured-objects-heading"
            action={
              <span className="shrink-0 pb-1 font-mono text-xs text-[#96a1aa]">
                {featuredObjects.length} highlights
              </span>
            }
          />

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Link
              href={`/explorer/${spotlightObject.slug}`}
              data-testid={`explorer-card-${spotlightObject.slug}`}
              className="atlas-frame group isolate flex min-h-[440px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-8 lg:col-span-7"
            >
              <Image
                src={EXPLORER_OBJECT_IMAGES[spotlightObject.imageKey]}
                alt={spotlightObject.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#05080b] via-[#05080b]/55 to-[#05080b]/15"
              />

              <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-5 sm:p-6">
                <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/90 px-2.5 py-1 font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                  {spotlightObject.category}
                </span>
                <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/90 px-2.5 py-1 font-mono text-xs text-[#c9c6b8]">
                  {spotlightObject.catalogDesignation}
                </span>
              </div>

              <div className="relative max-w-xl">
                <p className="font-mono text-xs tracking-[0.03em] text-[#e3a64b] uppercase">
                  Featured discovery · {spotlightObject.region}
                </p>
                <h3 className="mt-2.5 font-display text-[clamp(2.1rem,4vw,3.5rem)] leading-[1] tracking-[-0.02em] text-[#f1e9d8]">
                  {spotlightObject.name}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#e8be7e]">
                  {spotlightObject.classification}
                </p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#d3ccbd]">
                  {spotlightObject.shortDescription}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="atlas-cta">
                    <span>Explore dossier</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {spotlightObject.keyFacts[0] && (
                    <span className="border border-[#f1e9d8]/16 bg-[#070b0f]/85 px-3 py-2 font-mono text-xs text-[#c9c6b8]">
                      {spotlightObject.keyFacts[0].label}: {spotlightObject.keyFacts[0].value}
                    </span>
                  )}
                </div>
              </div>
            </Link>

            {secondaryFeatured.length > 0 && (
              <div className="flex flex-col border-t border-[#f1e9d8]/12 lg:col-span-5">
                {secondaryFeatured.map((object) => (
                  <Link
                    key={object.slug}
                    href={`/explorer/${object.slug}`}
                    data-testid={`explorer-card-${object.slug}`}
                    className="group grid flex-1 grid-cols-[104px_1fr] gap-4 border-b border-[#f1e9d8]/12 py-4 sm:grid-cols-[136px_1fr] sm:gap-5"
                  >
                    <div className="atlas-figure relative min-h-[96px] w-full border border-[#f1e9d8]/10">
                      <Image
                        src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
                        alt={object.imageAlt}
                        fill
                        sizes="136px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-col justify-center">
                      <p className="truncate font-mono text-xs tracking-[0.03em] text-[#8ad6e2] uppercase">
                        {object.category} · {object.catalogDesignation}
                      </p>
                      <h3 className="mt-1 font-display text-xl leading-tight text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                        {object.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#96a1aa]">
                        {object.shortDescription}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#f1e9d8] group-hover:text-[#8ad6e2]">
                        <span>Inspect</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Full Searchable & Filterable Catalog */}
      <section aria-labelledby="catalog-results-heading" className="mt-12 lg:mt-16">
        <SectionHeading
          title={
            activeCollection
              ? activeCollection.title
              : activeCategory === 'All'
                ? 'All celestial objects'
                : `${activeCategory} catalog`
          }
          description={
            isFiltered
              ? activeCollection
                ? `${activeCollection.description} Showing ${filteredObjects.length} ${filteredObjects.length === 1 ? 'object' : 'objects'}.`
                : `Showing ${filteredObjects.length} matching ${filteredObjects.length === 1 ? 'object' : 'objects'}${searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}.`
              : 'Select any celestial object to inspect its interactive 3D stage, key scientific facts, discoveries, and related simulations.'
          }
          headingId="catalog-results-heading"
          headingClassName="scroll-mt-28"
          action={
            isFiltered ? (
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </Button>
            ) : undefined
          }
        />

        {filteredObjects.length === 0 ? (
          <div
            data-testid="explorer-empty-state"
            className="atlas-panel mt-5 flex flex-col items-center justify-center px-6 py-16 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center border border-[#f1e9d8]/12 text-[#62c7d6]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-2xl text-[#f1e9d8]">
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
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {filteredObjects.map((object) => (
              <CelestialObjectCard key={object.slug} object={object} />
            ))}
          </div>
        )}
      </section>

      <div className="mt-14 lg:mt-20">
        <ExplorerNasaHubSection />
      </div>
    </div>
  );
}
