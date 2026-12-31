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
import { Card } from '@/components/ui';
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
      <Card
        role="status"
        aria-label="Loading NASA Astronomy Picture of the Day"
        className={cn('rounded-[4px] p-5 sm:p-6', className)}
      >
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="abyss-neumo-inset h-44 w-full animate-pulse rounded-[4px] sm:w-64 shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="abyss-neumo-inset h-3.5 w-44 animate-pulse rounded-full" />
            <div className="abyss-neumo-inset h-6 w-72 max-w-full animate-pulse rounded-[3px]" />
            <div className="abyss-neumo-inset h-16 w-full animate-pulse rounded-[4px]" />
          </div>
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className={cn('rounded-[4px] p-5 sm:p-6', className)}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="abyss-eyebrow text-[#e9c48c]">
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
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-medium text-[#f1e9d8]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <a
              href="https://apod.nasa.gov/apod/astropix.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[#62c7d6]/35 bg-[#62c7d6]/10 px-3.5 text-xs font-medium text-[#8ad6e2] transition-colors hover:border-[#62c7d6]/60 hover:bg-[#62c7d6]/20"
            >
              <span>NASA APOD</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Card>
    );
  }

  const { record } = data;
  const mediaSrc = record.imageUrl;

  return (
    <Card
      data-testid="nasa-apod-card"
      className={cn('overflow-hidden rounded-[4px] p-5 sm:p-6', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.06em] text-[#8ad6e2]">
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

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#96a1aa]">
          <span>Feature date: {record.date}</span>
          <span aria-hidden="true">·</span>
          <span>Retrieved: {formatRetrievedTimestamp(data.retrievedAt)}</span>
        </div>
      </div>

      <div
        className={cn(
          'mt-5 grid grid-cols-1 gap-5',
          compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
        )}
      >
        <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-white/10 bg-[#0b0f14] shadow-[0_20px_44px_-26px_rgba(5,_8,_11,0.92)] lg:col-span-5">
          <NasaSafeImage
            src={mediaSrc}
            localAssetKey={record.localAssetKey ?? 'orion-nebula'}
            alt={`${record.title} (${record.visualClassification})`}
            className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070b0f]/95 via-[#070b0f]/40 to-transparent p-3">
            <p className="inline-flex rounded-full border border-white/12 bg-[#070b0f]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.04em] text-[#e9c48c] backdrop-blur-md">
              {record.visualClassification}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8] sm:text-xl">
              {record.title}
            </h3>

            {record.copyright && (
              <p className="mt-1.5 font-mono text-[11px] text-[#e8be7e]">
                Credit / Copyright: {record.copyright}
              </p>
            )}

            <p
              className={cn(
                'mt-3 text-xs leading-relaxed text-[#96a1aa] sm:text-sm',
                !expanded && (compact ? 'line-clamp-3' : 'line-clamp-4')
              )}
            >
              {record.explanation}
            </p>

            {record.explanation.length > 220 && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="mt-2 text-xs font-medium text-[#8ad6e2] transition-colors hover:text-[#f1e9d8]"
              >
                {expanded ? 'Show shorter summary' : 'Read full NASA explanation'}
              </button>
            )}
          </div>

          <div className="space-y-3 border-t border-white/10 pt-3.5">
            <p className="abyss-neumo-inset flex items-start gap-2 rounded-[4px] px-3 py-2.5 text-[11px] leading-relaxed text-[#96a1aa]">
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
                className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[#62c7d6]/35 bg-[#62c7d6]/10 px-3.5 text-xs font-medium text-[#8ad6e2] transition-colors hover:border-[#62c7d6]/60 hover:bg-[#62c7d6]/20"
              >
                <span>Open Official APOD Record</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>

              {record.hdImageUrl && (
                <a
                  href={record.hdImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-medium text-[#f1e9d8]"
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
                  className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[#e3a64b]/35 bg-[#e3a64b]/12 px-3.5 text-xs font-medium text-[#e8be7e] transition-colors hover:border-[#e3a64b]/60 hover:bg-[#e3a64b]/20 hover:text-white"
                >
                  <span>Watch APOD Video Feature</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                aria-label="Refresh NASA APOD"
                className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3 text-xs text-[#c9c6b8] hover:text-[#f1e9d8] disabled:opacity-50"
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
    </Card>
  );
}
