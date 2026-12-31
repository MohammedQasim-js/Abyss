'use client';

import * as React from 'react';
import { ExternalLink, RefreshCw, Sparkles, Telescope } from 'lucide-react';
import type { NasaApodResponseEnvelope } from '@/lib/nasa/apod';
import { fetchNasaJson } from '@/lib/nasa/client-cache';
import {
  formatRetrievedTimestamp,
  NasaSafeImage,
  NasaSourceModeBadge,
  VisualBasisBadge,
} from '@/components/nasa/NasaStatusBadge';
import { cn } from '@/lib/utils';

interface NasaApodCardProps {
  compact?: boolean;
  className?: string;
}

export default function NasaApodCard({
  compact = false,
  className,
}: NasaApodCardProps) {
  const [data, setData] = React.useState<NasaApodResponseEnvelope | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [expanded, setExpanded] = React.useState(false);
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
    fetchNasaJson<NasaApodResponseEnvelope>('/api/nasa/apod', { forceRefresh })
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
  }, [refreshTick]);

  if (loading && !data) {
    return (
      <div
        role="status"
        aria-label="Loading NASA Astronomy Picture of the Day"
        className={cn('border border-[#f1e9d8]/12 bg-[#070b0f]/55 p-5 sm:p-6', className)}
      >
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="h-44 w-full shrink-0 animate-pulse bg-[#111820] sm:w-64" />
          <div className="flex-1 space-y-3">
            <div className="h-3.5 w-44 animate-pulse bg-[#111820]" />
            <div className="h-6 w-72 max-w-full animate-pulse bg-[#111820]" />
            <div className="h-16 w-full animate-pulse bg-[#111820]" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={cn('border border-[#f1e9d8]/12 bg-[#070b0f]/55 p-5 sm:p-6', className)}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="atlas-kicker text-[#e9c48c]">
              NASA Astronomy Picture of the Day
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#96a1aa]">
              Unable to reach the local NASA APOD route right now. Try refreshing or
              visit the official NASA APOD archive directly.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="atlas-cta atlas-cta-outline"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <a
              href="https://apod.nasa.gov/apod/astropix.html"
              target="_blank"
              rel="noopener noreferrer"
              className="atlas-cta atlas-cta-outline"
            >
              <span>NASA APOD</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const { record } = data;
  const mediaSrc = record.imageUrl;

  return (
    <div
      data-testid="nasa-apod-card"
      className={cn('border border-[#f1e9d8]/12 bg-[#070b0f]/55 p-5 sm:p-6', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1e9d8]/12 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.03em] text-[#8ad6e2]">
            <Telescope className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{data.sourceName}</span>
          </span>
          <NasaSourceModeBadge mode={data.sourceMode} />
          <VisualBasisBadge
            basis={record.isArtistConcept ? 'artistic' : 'observed'}
            customLabel={
              record.isArtistConcept
                ? 'Artist Concept / Model Feature'
                : 'Observed Imagery'
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#96a1aa]">
          <span>Feature date: {record.date}</span>
          <span aria-hidden="true" className="text-[#96a1aa]/50">
            ·
          </span>
          <span>Retrieved: {formatRetrievedTimestamp(data.retrievedAt)}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="group atlas-figure relative aspect-[16/10] w-full border border-[#f1e9d8]/12 lg:col-span-5">
          <NasaSafeImage
            src={mediaSrc}
            localAssetKey={record.localAssetKey ?? 'orion-nebula'}
            alt={`${record.title} (${record.visualClassification})`}
            className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070b0f]/95 via-[#070b0f]/40 to-transparent p-3">
            <p className="inline-flex border border-[#f1e9d8]/16 bg-[#070b0f]/92 px-2.5 py-1 font-mono text-xs tracking-[0.02em] text-[#e9c48c]">
              {record.visualClassification}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div>
            <h3 className="font-display text-xl leading-tight tracking-[-0.015em] text-[#f1e9d8]">
              {record.title}
            </h3>

            {record.copyright && (
              <p className="mt-1.5 font-mono text-xs text-[#e8be7e]">
                Credit / Copyright: {record.copyright}
              </p>
            )}

            <p
              className={cn(
                'mt-3 text-sm leading-relaxed text-[#96a1aa]',
                !expanded && (compact ? 'line-clamp-3' : 'line-clamp-4')
              )}
            >
              {record.explanation}
            </p>

            {record.explanation.length > 220 && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="atlas-link mt-2"
              >
                {expanded ? 'Show shorter summary' : 'Read full NASA explanation'}
              </button>
            )}
          </div>

          <div className="space-y-3 border-t border-[#f1e9d8]/12 pt-3.5">
            <p className="flex items-start gap-2 border-l-2 border-[#e3a64b]/55 bg-[#0b1015] px-3 py-2.5 text-xs leading-relaxed text-[#96a1aa]">
              <Sparkles
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e3a64b]"
                aria-hidden="true"
              />
              <span>{data.notice}</span>
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={record.archivePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="atlas-cta atlas-cta-outline"
              >
                <span>Open Official APOD Record</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>

              {record.hdImageUrl && (
                <a
                  href={record.hdImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="atlas-cta atlas-cta-outline"
                >
                  <span>Full-Resolution Image</span>
                  <ExternalLink className="h-3 w-3 text-[#62c7d6]" aria-hidden="true" />
                </a>
              )}

              {record.externalMediaUrl && (
                <a
                  href={record.externalMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="atlas-cta atlas-cta-outline"
                >
                  <span>Watch APOD Video Feature</span>
                  <ExternalLink className="h-3 w-3 text-[#e3a64b]" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                aria-label="Refresh NASA APOD"
                className="atlas-cta atlas-cta-quiet disabled:opacity-50"
              >
                <RefreshCw
                  className={cn('h-3 w-3 text-[#e3a64b]', loading && 'animate-spin')}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
