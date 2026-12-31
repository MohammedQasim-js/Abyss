'use client';

import * as React from 'react';
import { Compass, ExternalLink, Image as ImageIcon, RefreshCw } from 'lucide-react';
import type { NasaMediaSearchResponseEnvelope } from '@/lib/nasa/images';
import { fetchNasaJson } from '@/lib/nasa/client-cache';
import {
  formatRetrievedTimestamp,
  NasaSafeImage,
  NasaSourceModeBadge,
  VisualBasisBadge,
} from '@/components/nasa/NasaStatusBadge';
import { Card } from '@/components/ui';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

interface NasaMediaGallerySectionProps {
  targetType: 'object' | 'lesson';
  targetKey: string;
  heading?: string;
  limit?: number;
  className?: string;
}

export default function NasaMediaGallerySection({
  targetType,
  targetKey,
  heading,
  limit = 3,
  className,
}: NasaMediaGallerySectionProps) {
  const [data, setData] = React.useState<NasaMediaSearchResponseEnvelope | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshTick, setRefreshTick] = React.useState(0);
  const forceRefreshRef = React.useRef(false);

  const handleRefresh = React.useCallback(() => {
    forceRefreshRef.current = true;
    setLoading(true);
    setRefreshTick((t) => t + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    const forceRefresh = forceRefreshRef.current;
    forceRefreshRef.current = false;
    const qs = new URLSearchParams();
    if (targetType === 'object') qs.set('slug', targetKey);
    else qs.set('lesson', targetKey);
    qs.set('limit', String(limit));
    fetchNasaJson<NasaMediaSearchResponseEnvelope>(
      `/api/nasa/media?${qs.toString()}`,
      { forceRefresh }
    )
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [targetType, targetKey, limit, refreshTick]);

  const sectionHeading =
    heading ??
    (targetType === 'object'
      ? 'NASA Archival Observations & 3D Exploration'
      : 'NASA Reference Observations & Visual Context');

  return (
    <section
      aria-label={sectionHeading}
      data-testid="nasa-media-gallery-section"
      className={cn('space-y-5', className)}
    >
      <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="abyss-eyebrow inline-flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{data?.sourceName ?? 'NASA Image & Video Library'}</span>
            </span>
            {data && <NasaSourceModeBadge mode={data.sourceMode} />}
          </div>
          <h2 className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight font-semibold tracking-[-0.02em] text-[#f1e9d8]">
            {sectionHeading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#96a1aa]">
          {data && (
            <span className="font-mono">
              Retrieved: {formatRetrievedTimestamp(data.retrievedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            aria-label="Refresh NASA archive imagery"
            className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3 text-xs text-[#c9c6b8] hover:text-[#f1e9d8] disabled:opacity-50"
          >
            <RefreshCw
              className={cn('h-3 w-3 text-[#e3a64b]', loading && 'animate-spin')}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </Reveal>

      {data && (
        <p className="text-xs leading-relaxed text-[#96a1aa] sm:text-[13px]">{data.note}</p>
      )}

      {loading && !data ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="Loading NASA archive imagery"
          className="grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          <div className="abyss-neumo-inset h-60 animate-pulse rounded-[4px]" aria-hidden="true" />
          <div className="abyss-neumo-inset h-60 animate-pulse rounded-[4px]" aria-hidden="true" />
          <div className="abyss-neumo-inset h-60 animate-pulse rounded-[4px]" aria-hidden="true" />
        </div>
      ) : !data || data.items.length === 0 ? (
        <Card className="rounded-[4px] p-5 text-xs leading-relaxed text-[#96a1aa]">
          Unable to load archival imagery from NASA right now. Check the official NASA
          archive directly at{' '}
          <a
            href="https://images.nasa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8ad6e2] hover:underline"
          >
            images.nasa.gov
          </a>
          .
        </Card>
      ) : (
        <Stagger
          className={cn(
            'grid grid-cols-1 gap-5',
            data.items.length === 1
              ? 'md:grid-cols-1'
              : data.items.length === 2
                ? 'md:grid-cols-2'
                : 'md:grid-cols-3'
          )}
        >
          {data.items.map((item) => (
            <StaggerItem key={item.nasaId} className="h-full">
              <Card className="abyss-card-hover group flex h-full flex-col overflow-hidden rounded-[4px]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0f14]">
                  <NasaSafeImage
                    src={item.imageUrl}
                    localAssetKey={item.localAssetKey}
                    alt={item.title}
                    className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11171e]/90 via-[#11171e]/10 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
                    <span className="inline-flex rounded-full border border-white/12 bg-[#070b0f]/60 px-1.5 py-1 backdrop-blur-md">
                      <VisualBasisBadge
                        basis={item.visualBasis}
                        customLabel={item.visualBasisLabel}
                      />
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-[#96a1aa]">
                      <span className="text-[#8ad6e2]">
                        NASA {item.center} · {item.nasaId}
                      </span>
                      <span>
                        {item.dateCreated
                          ? `Captured: ${item.dateCreated}`
                          : 'Archive Reference'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-[15px] font-semibold tracking-[-0.01em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#96a1aa]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px]">
                    {item.photographerOrCredit ? (
                      <span className="truncate text-[#96a1aa]/85 max-w-[65%]">
                        Credit: {item.photographerOrCredit}
                      </span>
                    ) : (
                      <span className="text-[#96a1aa]/80">Public NASA Archive</span>
                    )}

                    <a
                      href={item.archiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#8ad6e2] transition-colors hover:text-white hover:underline whitespace-nowrap"
                    >
                      <span>Source Record</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {data?.nasaEyes && (
        <Card
          variant="subtle"
          className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-[4px] p-4 sm:flex-row sm:items-center sm:p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-[#e3a64b]/12 blur-[70px]"
          />
          <div className="relative space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.06em] text-[#e8be7e]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{data.nasaEyes.sourceLabel}</span>
              </span>
              <VisualBasisBadge
                basis="hybrid"
                customLabel="Real Telemetry + 3D Visualization"
              />
            </div>
            <p className="font-display text-sm font-semibold text-[#f1e9d8]">
              {data.nasaEyes.title}
            </p>
            <p className="text-xs leading-relaxed text-[#96a1aa]">
              {data.nasaEyes.subtitle} {data.nasaEyes.visualNote}
            </p>
          </div>

          <a
            href={data.nasaEyes.url}
            target="_blank"
            rel="noopener noreferrer"
            className="abyss-neumo abyss-neumo-hover relative inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-[4px] px-4 text-xs font-semibold text-[#f1e9d8] hover:text-white whitespace-nowrap sm:self-center"
          >
            <span>Open NASA Eyes</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
          </a>
        </Card>
      )}
    </section>
  );
}
