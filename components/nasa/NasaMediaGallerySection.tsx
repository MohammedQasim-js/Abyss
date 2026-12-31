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
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#f1e9d8]/12 pt-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="atlas-kicker inline-flex items-center gap-1.5 text-[#8ad6e2]">
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{data?.sourceName ?? 'NASA Image & Video Library'}</span>
            </span>
            {data && <NasaSourceModeBadge mode={data.sourceMode} />}
          </div>
          <h2 className="mt-3 font-display text-[clamp(1.65rem,2.7vw,2.3rem)] leading-[1.05] tracking-[-0.02em] text-[#f1e9d8]">
            {sectionHeading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#96a1aa]">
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
            className="atlas-cta atlas-cta-outline h-9 min-h-0 px-3 text-xs disabled:opacity-50"
          >
            <RefreshCw
              className={cn('h-3 w-3 text-[#e3a64b]', loading && 'animate-spin')}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {data && (
        <p className="text-sm leading-relaxed text-[#96a1aa]">{data.note}</p>
      )}

      {loading && !data ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="Loading NASA archive imagery"
          className="grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          <div className="h-60 animate-pulse border border-[#f1e9d8]/10 bg-[#0b1015]" aria-hidden="true" />
          <div className="h-60 animate-pulse border border-[#f1e9d8]/10 bg-[#0b1015]" aria-hidden="true" />
          <div className="h-60 animate-pulse border border-[#f1e9d8]/10 bg-[#0b1015]" aria-hidden="true" />
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="atlas-panel p-5 text-sm leading-relaxed text-[#96a1aa]">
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
        </div>
      ) : (
        <div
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
            <article
              key={item.nasaId}
              className="group flex h-full flex-col overflow-hidden border border-[#f1e9d8]/12 bg-[#0d1318] transition-colors hover:border-[#e3a64b]/40"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#f1e9d8]/10 bg-[#0b0f14]">
                <NasaSafeImage
                  src={item.imageUrl}
                  localAssetKey={item.localAssetKey}
                  alt={item.title}
                  className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b0f]/85 via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
                  <span className="inline-flex border border-[#f1e9d8]/16 bg-[#070b0f]/92 px-1.5 py-1">
                    <VisualBasisBadge
                      basis={item.visualBasis}
                      customLabel={item.visualBasisLabel}
                    />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-xs text-[#96a1aa]">
                    <span className="text-[#8ad6e2]">
                      NASA {item.center} · {item.nasaId}
                    </span>
                    <span>
                      {item.dateCreated
                        ? `Captured: ${item.dateCreated}`
                        : 'Archive Reference'}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-lg leading-tight text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#96a1aa]">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f1e9d8]/10 pt-3 text-xs">
                  {item.photographerOrCredit ? (
                    <span className="max-w-[65%] truncate text-[#96a1aa]">
                      Credit: {item.photographerOrCredit}
                    </span>
                  ) : (
                    <span className="text-[#96a1aa]">Public NASA Archive</span>
                  )}

                  <a
                    href={item.archiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium whitespace-nowrap text-[#8ad6e2] transition-colors hover:text-[#f1e9d8]"
                  >
                    <span>Source Record</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {data?.nasaEyes && (
        <div className="flex flex-col justify-between gap-4 border border-[#f1e9d8]/12 bg-[#0b1015] p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.03em] text-[#e8be7e]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{data.nasaEyes.sourceLabel}</span>
              </span>
              <VisualBasisBadge
                basis="hybrid"
                customLabel="Real Telemetry + 3D Visualization"
              />
            </div>
            <p className="font-display text-lg leading-tight text-[#f1e9d8]">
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
            className="atlas-cta atlas-cta-outline shrink-0 self-start whitespace-nowrap sm:self-center"
          >
            <span>Open NASA Eyes</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  );
}
