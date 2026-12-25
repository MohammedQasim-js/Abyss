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
        className="abyss-glass-flat flex h-[340px] w-full items-center justify-center rounded-[24px] border-white/10 bg-[#060714] p-6 font-mono text-xs tracking-[0.08em] text-[#A5A7C4] sm:h-[430px] lg:h-[470px]"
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
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

function CelestialObjectCard({ object }: { object: ExplorerObject }) {
  return (
    <Link
      href={`/explorer/${object.slug}`}
      data-testid={`explorer-card-${object.slug}`}
      className="abyss-card abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[24px]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B1B]">
        <Image
          src={EXPLORER_OBJECT_IMAGES[object.imageKey]}
          alt={object.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          referrerPolicy="no-referrer"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101329] via-[#101329]/20 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(109,74,255,0.12),transparent_65%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <p className="font-mono text-[11px] tracking-[0.06em] text-[#7FD8F0]">
            {object.category}
            <span aria-hidden="true" className="mx-1.5 text-[#A5A7C4]/45">
              ·
            </span>
            <span className="text-[#A5A7C4]">{object.catalogDesignation}</span>
          </p>
          <h3 className="mt-1.5 font-display text-lg font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
            {object.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A5A7C4]">
            {object.shortDescription}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
          <span className="truncate pr-3 text-[#A5A7C4]/85">{object.region}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#F5F4FF] transition-colors group-hover:text-[#7FD8F0]">
            <span>Explore</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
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
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="abyss-eyebrow">
              Interactive 3D Observatory Catalog
            </p>
            <h1
              id="cosmic-explorer-title"
              className="abyss-hero-title mt-3 text-[clamp(2.2rem,4.6vw,3.4rem)] text-[#F5F4FF]"
            >
              <span className="abyss-gradient-text">Cosmic Explorer</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
              Inspect procedural 3D astronomical visualizations, search curated celestial
              dossiers across seven cosmic categories, and jump directly into physics
              simulations or guided journeys.
            </p>
          </div>

          <Link
            href={`/explorer/${activeShowcase.slug}`}
            className="abyss-liquid group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl px-5 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap lg:self-auto"
          >
            <span>Open {activeShowcase.label} Dossier</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </Reveal>

        <div className="abyss-border-glow overflow-hidden rounded-[26px]">
          <Celestial3DViewer
            preset={activeShowcase.preset}
            title={activeShowcase.label}
            subtitle={activeShowcase.subtitle}
            illustrativeLabel={activeShowcase.illustrativeLabel}
            heightClassName="h-[340px] sm:h-[430px] lg:h-[470px]"
          />
        </div>

        {/* Hero 3D Stage Target Switcher */}
        <div className="abyss-glass-flat flex flex-wrap items-center justify-between gap-3 rounded-[20px] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#C9CBE0]">
            <Orbit className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
            <span>Preview in 3D stage:</span>
          </div>

          <div
            role="tablist"
            aria-label="3D showcase presets"
            className="abyss-neumo-inset flex flex-wrap items-center gap-1 rounded-[14px] p-1"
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
                    'rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0',
                    active
                      ? 'abyss-liquid text-[#F5F4FF]'
                      : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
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
        <Reveal className="relative">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#7FD8F0]"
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
              className="h-13 rounded-xl pl-11 pr-11 text-sm sm:h-14"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="abyss-neumo abyss-neumo-hover absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {searchFocused && searchQuery.trim().length > 0 && liveSuggestions.length > 0 && (
            <div
              role="listbox"
              aria-label="Matching celestial objects"
              className="abyss-glass-strong absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-[20px] shadow-[0_30px_70px_-28px_rgba(2,4,14,0.95)]"
            >
              {liveSuggestions.map((item) => (
                <Link
                  key={item.slug}
                  href={`/explorer/${item.slug}`}
                  className="group flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3 text-xs transition-colors last:border-b-0 hover:bg-[#17182B]/70"
                >
                  <div>
                    <p className="font-medium text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[#A5A7C4]">
                      {item.classification} · {item.catalogDesignation}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#7FD8F0]">
                    {item.category}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Reveal>

        {/* Clickable Search Suggestions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[11px] tracking-[0.08em] text-[#A5A7C4] uppercase">
            Suggestions:
          </span>
          {QUICK_SEARCH_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleSuggestionClick(term)}
              className="abyss-pill rounded-full px-3 py-1.5 text-xs text-[#C9CBE0] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#50C6E8]/50 hover:text-[#F5F4FF]"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter celestial objects by category"
          className="abyss-neumo-inset flex flex-wrap items-center gap-1.5 rounded-[18px] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'All'}
            onClick={() => setActiveCategory('All')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0',
              activeCategory === 'All'
                ? 'abyss-liquid text-[#F5F4FF]'
                : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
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
                  'inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0',
                  active
                    ? 'abyss-liquid text-[#F5F4FF]'
                    : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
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
        <section aria-labelledby="recently-explored-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Personal Log</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <h2
                  id="recently-explored-heading"
                  className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]"
                >
                  Recently Explored
                </h2>
              </div>
            </div>
            <Link
              href="/progress"
              className="abyss-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/45 hover:text-white"
            >
              View exploration log
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyExploredObjects.map((obj) => (
              <Link
                key={obj.slug}
                href={`/explorer/${obj.slug}`}
                className="abyss-card abyss-card-hover group flex items-center gap-3.5 rounded-[20px] p-3"
              >
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#090B1B]">
                  <Image
                    src={EXPLORER_OBJECT_IMAGES[obj.imageKey]}
                    alt={obj.imageAlt}
                    fill
                    sizes="64px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] tracking-[0.06em] text-[#7FD8F0]">
                    {obj.category}
                  </p>
                  <p className="truncate font-display text-sm font-semibold text-[#F5F4FF] transition-colors group-hover:text-[#C4B5FD]">
                    {obj.name}
                  </p>
                  <p className="truncate text-[11px] text-[#A5A7C4]">
                    {obj.catalogDesignation}
                  </p>
                </div>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-[#A5A7C4] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[#50C6E8]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Celestial Objects Spotlight */}
      {!isFiltered && (
        <section aria-labelledby="featured-objects-heading" className="space-y-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="abyss-eyebrow">Observatory Spotlight</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
                <h2
                  id="featured-objects-heading"
                  className="font-display text-[clamp(1.5rem,2.4vw,1.9rem)] font-semibold tracking-[-0.02em] text-[#F5F4FF]"
                >
                  Featured Celestial Objects
                </h2>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
                Flagship observatory targets spanning stellar physics, planetary systems,
                nebulae, galaxies, and event horizons.
              </p>
            </div>
            <span className="abyss-pill rounded-full px-3.5 py-1.5 font-mono text-[11px] text-[#C9CBE0]">
              {featuredObjects.length} highlights
            </span>
          </Reveal>

          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {featuredObjects.map((object) => (
              <StaggerItem key={object.slug} className="h-full">
                <CelestialObjectCard object={object} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Full Searchable & Filterable Catalog */}
      <section aria-labelledby="catalog-results-heading" className="space-y-5">
        <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="abyss-eyebrow">Deep-Sky Catalog</p>
            <div className="mt-2.5 flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <h2
                id="catalog-results-heading"
                className="font-display text-[clamp(1.5rem,2.4vw,1.9rem)] font-semibold tracking-[-0.02em] text-[#F5F4FF]"
              >
                {activeCategory === 'All'
                  ? 'All Celestial Objects'
                  : `${activeCategory} Catalog`}
              </h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
              {isFiltered
                ? `Showing ${filteredObjects.length} matching ${filteredObjects.length === 1 ? 'object' : 'objects'}${searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}.`
                : 'Select any celestial object to inspect its interactive 3D model, key scientific facts, discoveries, and related simulations.'}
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
            className="flex flex-col items-center justify-center rounded-[26px] px-6 py-16 text-center"
          >
            <div className="abyss-neumo flex h-14 w-14 items-center justify-center rounded-2xl text-[#50C6E8]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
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
