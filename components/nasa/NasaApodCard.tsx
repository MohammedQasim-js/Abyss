'use client';

import * as React from 'react';
import { ExternalLink, RefreshCw, Sparkles, Telescope } from 'lucide-react';
import type { NasaApodResponseEnvelope } from '@/lib/nasa/apod';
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

  const handleRefresh = React.useCallback(() => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    fetch('/api/nasa/apod')
      .then(async (res) => {
        if (!res.ok) throw new Error('APOD fetch failed');
        return (await res.json()) as NasaApodResponseEnvelope;
      })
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
        className={cn('p-5 sm:p-6', className)}
      >
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="h-44 w-full animate-pulse rounded-xl bg-[#17182B] sm:w-64 shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="h-3.5 w-44 animate-pulse rounded bg-[#17182B]" />
            <div className="h-6 w-72 max-w-full animate-pulse rounded bg-[#17182B]" />
            <div className="h-16 w-full animate-pulse rounded bg-[#17182B]/80" />
          </div>
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className={cn('p-5 sm:p-6', className)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-[#E5A952]">
              NASA Astronomy Picture of the Day
            </p>
            <p className="mt-1 text-sm text-[#A5A7C4]">
              Unable to reach the local NASA APOD route right now. Try refreshing or
              visit the official NASA APOD archive directly.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3 text-xs font-medium text-[#F5F4FF] hover:border-[#6D4AFF]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <a
              href="https://apod.nasa.gov/apod/astropix.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-3 text-xs font-medium text-[#50C6E8] hover:bg-[#50C6E8]/20"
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
      className={cn('overflow-hidden p-5 sm:p-6', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A7C4]/14 pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#50C6E8]">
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
          'mt-4 grid grid-cols-1 gap-5',
          compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
        )}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#A5A7C4]/16 bg-[#090B1B] lg:col-span-5">
          <NasaSafeImage
            src={mediaSrc}
            localAssetKey={record.localAssetKey ?? 'orion-nebula'}
            alt={`${record.title} (${record.visualClassification})`}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090B1B]/90 via-[#090B1B]/45 to-transparent p-3">
            <p className="font-mono text-[10px] text-[#E5A952]">
              {record.visualClassification}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F5F4FF] sm:text-xl">
              {record.title}
            </h3>

            {record.copyright && (
              <p className="mt-1 font-mono text-[11px] text-[#A78BFA]">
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
                className="mt-1.5 text-xs font-medium text-[#50C6E8] hover:text-[#F5F4FF]"
              >
                {expanded ? 'Show shorter summary' : 'Read full NASA explanation'}
              </button>
            )}
          </div>

          <div className="space-y-2.5 border-t border-[#A5A7C4]/12 pt-3">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#A5A7C4]">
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
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/10 px-3 text-xs font-medium text-[#50C6E8] hover:bg-[#50C6E8]/20"
              >
                <span>Open Official APOD Record</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>

              {record.hdImageUrl && (
                <a
                  href={record.hdImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3 text-xs font-medium text-[#F5F4FF] hover:border-[#A78BFA]"
                >
                  <span>Full-Resolution Image</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}

              {record.externalMediaUrl && (
                <a
                  href={record.externalMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3 text-xs font-medium text-[#A78BFA] hover:bg-[#A78BFA]/20"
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
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/18 bg-[#090B1B] px-2.5 text-xs text-[#A5A7C4] hover:text-[#F5F4FF] disabled:opacity-50"
              >
                <RefreshCw
                  className={cn('h-3 w-3', loading && 'animate-spin')}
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
