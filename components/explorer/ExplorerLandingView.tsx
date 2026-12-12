'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Compass,
  Orbit,
  RotateCcw,
  Search,
  Sparkles,
  X,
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
        className="flex h-[340px] w-full items-center justify-center rounded-2xl border border-[#A5A7C4]/16 bg-[#060714] p-6 text-xs font-mono text-[#A5A7C4] sm:h-[430px] lg:h-[470px]"
      >
        Initializing 3D Observatory Scene...
      </div>
    ),
  }
);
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
import { cn } from '@/lib/utils';

function CelestialObjectCard({ object }: { object: ExplorerObject }) {
  return (
    <Link
      href={`/explorer/${object.slug}`}
      data-testid={`explorer-card-${object.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/15 bg-[#101329] transition-colors hover:border-[#A78BFA]/55 hover:bg-[#141730]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B1B]">
        <Image
          src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
          alt={object.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          referrerPolicy="no-referrer"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/15 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="font-mono text-[11px] text-[#50C6E8]">
            {object.category}
            <span aria-hidden="true" className="mx-1.5 text-[#A5A7C4]/45">
              ·
            </span>
            <span className="text-[#A5A7C4]">{object.catalogDesignation}</span>
          </p>
          <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#A78BFA]">
            {object.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A5A7C4]">
            {object.shortDescription}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#A5A7C4]/12 pt-3.5 text-xs">
          <span className="truncate pr-3 text-[#A5A7C4]/85">{object.region}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#F5F4FF] transition-colors group-hover:text-[#50C6E8]">
            <span>Explore</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#A78BFA] transition-transform group-hover:translate-x-0.5"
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
  const { progress } = useAbyss();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<ExplorerCategory | 'All'>('All');
  const [showcaseSlug, setShowcaseSlug] = React.useState<string>(
    HERO_SHOWCASE_PRESETS[0].slug
  );
  const [searchFocused, setSearchFocused] = React.useState(false);

  const categoryCounts = React.useMemo(() => getCategoryCounts(objects), [objects]);

  const filteredObjects = React.useMemo(
    () =>
      filterExplorerObjects(objects, {
        query: searchQuery,
        category: activeCategory,
      }),
    [objects, searchQuery, activeCategory]
  );

  const liveSuggestions = React.useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return objects.filter((o) => o.featured).slice(0, 5);
    }
    return filterExplorerObjects(objects, { query: trimmed }).slice(0, 5);
  }, [objects, searchQuery]);

  const featuredObjects = React.useMemo(
    () => objects.filter((obj) => obj.featured).slice(0, 6),
    [objects]
  );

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

  const isFiltered = searchQuery.trim().length > 0 || activeCategory !== 'All';

  const handleSuggestionClick = (suggestion: string) => {
    const matchingCategory = EXPLORER_CATEGORIES.find(
      (cat) => cat.toLowerCase() === suggestion.toLowerCase()
    );
    if (matchingCategory) {
      setActiveCategory(matchingCategory);
      setSearchQuery('');
      return;
    }
    if (suggestion.toLowerCase() === 'ocean moons') {
      setActiveCategory('Moons');
      setSearchQuery('');
      return;
    }
    setActiveCategory('All');
    setSearchQuery(suggestion);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Immersive 3D Cosmic Explorer Hero */}
      <section aria-labelledby="cosmic-explorer-title" className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs text-[#50C6E8]">
              Interactive 3D Observatory Catalog
            </p>
            <h1
              id="cosmic-explorer-title"
              className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F5F4FF] sm:text-4xl"
            >
              Cosmic Explorer
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
              Inspect procedural 3D astronomical visualizations, search curated celestial
              dossiers across seven cosmic categories, and jump directly into physics
              simulations or guided journeys.
            </p>
          </div>

          <Link
            href={`/explorer/${activeShowcase.slug}`}
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg bg-[#6D4AFF] px-4 text-sm font-medium text-[#F5F4FF] transition-colors hover:bg-[#5b38f5] whitespace-nowrap lg:self-auto"
          >
            <span>Open {activeShowcase.label} Dossier</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <Celestial3DViewer
          preset={activeShowcase.preset}
          title={activeShowcase.label}
          subtitle={activeShowcase.subtitle}
          illustrativeLabel={activeShowcase.illustrativeLabel}
          heightClassName="h-[340px] sm:h-[430px] lg:h-[470px]"
        />

        {/* Hero 3D Stage Target Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A5A7C4]/14 bg-[#101329]/80 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#A5A7C4]">
            <Orbit className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
            <span>Preview in 3D stage:</span>
          </div>

          <div
            role="tablist"
            aria-label="3D showcase presets"
            className="flex flex-wrap items-center gap-1.5"
          >
            {HERO_SHOWCASE_PRESETS.map((item) => {
              const active = item.slug === activeShowcase.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setShowcaseSlug(item.slug)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                    active
                      ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                      : 'border border-[#A5A7C4]/15 bg-[#090B1B]/70 text-[#A5A7C4] hover:border-[#A78BFA]/45 hover:text-[#F5F4FF]'
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Search Bar, Live Suggestions & 7 Category Filters */}
      <section aria-label="Search and filter celestial objects" className="space-y-5">
        <div className="relative">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A5A7C4]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
              placeholder="Search stars, planets, moons, nebulae, galaxies, black holes, or exoplanets..."
              aria-label="Search celestial objects"
              className="h-12 pl-11 pr-11 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1.5 text-[#A5A7C4] transition-colors hover:bg-[#17182B] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {searchFocused && searchQuery.trim().length > 0 && liveSuggestions.length > 0 && (
            <div
              role="listbox"
              aria-label="Matching celestial objects"
              className="absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-xl border border-[#A5A7C4]/20 bg-[#101329] shadow-2xl"
            >
              {liveSuggestions.map((item) => (
                <Link
                  key={item.slug}
                  href={`/explorer/${item.slug}`}
                  className="flex items-center justify-between gap-3 border-b border-[#A5A7C4]/10 px-4 py-3 text-xs transition-colors last:border-b-0 hover:bg-[#17182B]"
                >
                  <div>
                    <p className="font-medium text-[#F5F4FF]">{item.name}</p>
                    <p className="mt-0.5 text-[#A5A7C4]">
                      {item.classification} · {item.catalogDesignation}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#50C6E8]">
                    {item.category}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Clickable Search Suggestions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#A5A7C4]">Suggestions:</span>
          {QUICK_SEARCH_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleSuggestionClick(term)}
              className="rounded-md border border-[#A5A7C4]/15 bg-[#101329] px-2.5 py-1 text-xs text-[#A5A7C4] transition-colors hover:border-[#50C6E8]/50 hover:text-[#F5F4FF]"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter celestial objects by category"
          className="flex flex-wrap items-center gap-2 border-t border-[#A5A7C4]/12 pt-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'All'}
            onClick={() => setActiveCategory('All')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
              activeCategory === 'All'
                ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                : 'border border-[#A5A7C4]/16 bg-[#101329] text-[#A5A7C4] hover:border-[#A78BFA]/45 hover:text-[#F5F4FF]'
            )}
          >
            <span>All Categories</span>
            <span className="font-mono text-[11px] opacity-80">
              {objects.length}
            </span>
          </button>

          {EXPLORER_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  active
                    ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                    : 'border border-[#A5A7C4]/16 bg-[#101329] text-[#A5A7C4] hover:border-[#A78BFA]/45 hover:text-[#F5F4FF]'
                )}
              >
                <span>{category}</span>
                <span className="font-mono text-[11px] opacity-80">
                  {categoryCounts[category]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Explored Objects */}
      {!isFiltered && recentlyExploredObjects.length > 0 && (
        <section aria-labelledby="recently-explored-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A7C4]/14 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <h2
                id="recently-explored-heading"
                className="font-display text-lg font-semibold text-[#F5F4FF]"
              >
                Recently Explored
              </h2>
            </div>
            <Link
              href="/progress"
              className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F4FF]"
            >
              View exploration log
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyExploredObjects.map((obj) => (
              <Link
                key={obj.slug}
                href={`/explorer/${obj.slug}`}
                className="group flex items-center gap-3.5 rounded-xl border border-[#A5A7C4]/14 bg-[#101329] p-3 transition-colors hover:border-[#50C6E8]/50 hover:bg-[#141730]"
              >
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-[#090B1B]">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[obj.imageKey]}
                    alt={obj.imageAlt}
                    fill
                    sizes="64px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] text-[#50C6E8]">{obj.category}</p>
                  <p className="truncate font-display text-sm font-semibold text-[#F5F4FF] group-hover:text-[#A78BFA]">
                    {obj.name}
                  </p>
                  <p className="truncate text-[11px] text-[#A5A7C4]">
                    {obj.catalogDesignation}
                  </p>
                </div>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-[#A5A7C4] transition-transform group-hover:translate-x-0.5 group-hover:text-[#50C6E8]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Celestial Objects Spotlight */}
      {!isFiltered && (
        <section aria-labelledby="featured-objects-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#A5A7C4]/14 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
                <h2
                  id="featured-objects-heading"
                  className="font-display text-xl font-semibold text-[#F5F4FF]"
                >
                  Featured Celestial Objects
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#A5A7C4]">
                Flagship observatory targets spanning stellar physics, planetary systems,
                nebulae, galaxies, and event horizons.
              </p>
            </div>
            <span className="font-mono text-xs text-[#A5A7C4]">
              {featuredObjects.length} highlights
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredObjects.map((object) => (
              <CelestialObjectCard key={object.slug} object={object} />
            ))}
          </div>
        </section>
      )}

      {/* Full Searchable & Filterable Catalog */}
      <section aria-labelledby="catalog-results-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#A5A7C4]/14 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <h2
                id="catalog-results-heading"
                className="font-display text-xl font-semibold text-[#F5F4FF]"
              >
                {activeCategory === 'All'
                  ? 'All Celestial Objects'
                  : `${activeCategory} Catalog`}
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#A5A7C4]">
              {isFiltered
                ? `Showing ${filteredObjects.length} matching ${filteredObjects.length === 1 ? 'object' : 'objects'}${searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}.`
                : 'Select any celestial object to inspect its interactive 3D model, key scientific facts, discoveries, and related simulations.'}
            </p>
          </div>

          {isFiltered && (
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </Button>
          )}
        </div>

        {filteredObjects.length === 0 ? (
          <Card
            data-testid="explorer-empty-state"
            className="flex flex-col items-center justify-center px-6 py-14 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#A5A7C4]/18 bg-[#090B1B] text-[#50C6E8]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#F5F4FF]">
              No celestial objects matched your search
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A5A7C4]">
              We couldn&apos;t find an entry for{' '}
              <span className="font-medium text-[#F5F4FF]">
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
                variant="outline"
                size="sm"
                onClick={() => handleSuggestionClick('Black Holes')}
              >
                <span>Browse Black Holes</span>
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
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
