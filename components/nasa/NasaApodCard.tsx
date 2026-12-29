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
        className={cn('rounded-[26px] p-5 sm:p-6', className)}
      >
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="abyss-neumo-inset h-44 w-full animate-pulse rounded-[20px] sm:w-64 shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="abyss-neumo-inset h-3.5 w-44 animate-pulse rounded-full" />
            <div className="abyss-neumo-inset h-6 w-72 max-w-full animate-pulse rounded-lg" />
            <div className="abyss-neumo-inset h-16 w-full animate-pulse rounded-xl" />
          </div>
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className={cn('rounded-[26px] p-5 sm:p-6', className)}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="abyss-eyebrow text-[#F0C377]">
              NASA Astronomy Picture of the Day
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#A5A7C4]">
              Unable to reach the local NASA APOD route right now. Try refreshing or
              visit the official NASA APOD archive directly.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium text-[#F5F4FF]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <a
              href="https://apod.nasa.gov/apod/astropix.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-3.5 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/60 hover:bg-[#50C6E8]/20"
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
      className={cn('overflow-hidden rounded-[26px] p-5 sm:p-6', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.06em] text-[#7FD8F0]">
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

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#A5A7C4]">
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
        <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-white/10 bg-[#090B1B] shadow-[0_20px_44px_-26px_rgba(2,4,14,0.92)] lg:col-span-5">
          <NasaSafeImage
            src={mediaSrc}
            localAssetKey={record.localAssetKey ?? 'orion-nebula'}
            alt={`${record.title} (${record.visualClassification})`}
            className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070A1A]/95 via-[#070A1A]/40 to-transparent p-3">
            <p className="inline-flex rounded-full border border-white/12 bg-[#070A1A]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.04em] text-[#F0C377] backdrop-blur-md">
              {record.visualClassification}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#F5F4FF] sm:text-xl">
              {record.title}
            </h3>

            {record.copyright && (
              <p className="mt-1.5 font-mono text-[11px] text-[#C4B5FD]">
                Credit / Copyright: {record.copyright}
              </p>
            )}

            <p
              className={cn(
                'mt-3 text-xs leading-relaxed text-[#A5A7C4] sm:text-sm',
                !expanded && (compact ? 'line-clamp-3' : 'line-clamp-4')
              )}
            >
              {record.explanation}
            </p>

            {record.explanation.length > 220 && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="mt-2 text-xs font-medium text-[#7FD8F0] transition-colors hover:text-[#F5F4FF]"
              >
                {expanded ? 'Show shorter summary' : 'Read full NASA explanation'}
              </button>
            )}
          </div>

          <div className="space-y-3 border-t border-white/10 pt-3.5">
            <p className="abyss-neumo-inset flex items-start gap-2 rounded-xl px-3 py-2.5 text-[11px] leading-relaxed text-[#A5A7C4]">
              <Sparkles
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5A952]"
                aria-hidden="true"
              />
              <span>{data.notice}</span>
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={record.archivePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-3.5 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/60 hover:bg-[#50C6E8]/20"
              >
                <span>Open Official APOD Record</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>

              {record.hdImageUrl && (
                <a
                  href={record.hdImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium text-[#F5F4FF]"
                >
                  <span>Full-Resolution Image</span>
                  <ExternalLink className="h-3 w-3 text-[#50C6E8]" aria-hidden="true" />
                </a>
              )}

              {record.externalMediaUrl && (
                <a
                  href={record.externalMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/60 hover:bg-[#A78BFA]/20 hover:text-white"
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
                className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs text-[#C9CBE0] hover:text-[#F5F4FF] disabled:opacity-50"
              >
                <RefreshCw
                  className={cn('h-3 w-3 text-[#A78BFA]', loading && 'animate-spin')}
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
