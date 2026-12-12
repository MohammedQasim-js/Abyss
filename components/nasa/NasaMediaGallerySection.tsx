'use client';

import * as React from 'react';
import { Compass, ExternalLink, Image as ImageIcon, RefreshCw } from 'lucide-react';
import type { NasaMediaSearchResponseEnvelope } from '@/lib/nasa/images';
import {
  formatRetrievedTimestamp,
  NasaSafeImage,
  NasaSourceModeBadge,
  VisualBasisBadge,
} from '@/components/nasa/NasaStatusBadge';
import { Card } from '@/components/ui';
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

  const handleRefresh = React.useCallback(() => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams();
    if (targetType === 'object') qs.set('slug', targetKey);
    else qs.set('lesson', targetKey);
    qs.set('limit', String(limit));
    fetch(`/api/nasa/media?${qs.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('NASA media request failed');
        return (await res.json()) as NasaMediaSearchResponseEnvelope;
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
      className={cn('space-y-4', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#A5A7C4]/14 pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#50C6E8]">
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{data?.sourceName ?? 'NASA Image & Video Library'}</span>
            </span>
            {data && <NasaSourceModeBadge mode={data.sourceMode} />}
          </div>
          <h2 className="font-display text-xl font-semibold text-[#F5F4FF]">
            {sectionHeading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#A5A7C4]">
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
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/20 bg-[#101329] px-2.5 text-xs text-[#A5A7C4] hover:text-[#F5F4FF] disabled:opacity-50"
          >
            <RefreshCw
              className={cn('h-3 w-3', loading && 'animate-spin')}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {data && (
        <p className="text-xs leading-relaxed text-[#A5A7C4]">{data.note}</p>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="h-60 animate-pulse rounded-xl border border-[#A5A7C4]/12 bg-[#101329]" />
          <div className="h-60 animate-pulse rounded-xl border border-[#A5A7C4]/12 bg-[#101329]" />
          <div className="h-60 animate-pulse rounded-xl border border-[#A5A7C4]/12 bg-[#101329]" />
        </div>
      ) : !data || data.items.length === 0 ? (
        <Card className="p-5 text-xs text-[#A5A7C4]">
          Unable to load archival imagery from NASA right now. Check the official NASA
          archive directly at{' '}
          <a
            href="https://images.nasa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#50C6E8] hover:underline"
          >
            images.nasa.gov
          </a>
          .
        </Card>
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
            <Card
              key={item.nasaId}
              className="flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B1B]">
                <NasaSafeImage
                  src={item.imageUrl}
                  localAssetKey={item.localAssetKey}
                  alt={item.title}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090B1B]/90 via-[#090B1B]/45 to-transparent p-3">
                  <VisualBasisBadge
                    basis={item.visualBasis}
                    customLabel={item.visualBasisLabel}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-[#A5A7C4]">
                    <span className="text-[#50C6E8]">
                      NASA {item.center} · {item.nasaId}
                    </span>
                    <span>
                      {item.dateCreated
                        ? `Captured: ${item.dateCreated}`
                        : 'Archive Reference'}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-sm font-semibold text-[#F5F4FF]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#A5A7C4]">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#A5A7C4]/12 pt-2.5 text-[11px]">
                  {item.photographerOrCredit ? (
                    <span className="truncate text-[#A5A7C4]/85 max-w-[65%]">
                      Credit: {item.photographerOrCredit}
                    </span>
                  ) : (
                    <span className="text-[#A5A7C4]/80">Public NASA Archive</span>
                  )}

                  <a
                    href={item.archiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#50C6E8] hover:underline whitespace-nowrap"
                  >
                    <span>Source Record</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {data?.nasaEyes && (
        <Card variant="subtle" className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A78BFA]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{data.nasaEyes.sourceLabel}</span>
              </span>
              <VisualBasisBadge
                basis="hybrid"
                customLabel="Real Telemetry + 3D Visualization"
              />
            </div>
            <p className="font-display text-sm font-semibold text-[#F5F4FF]">
              {data.nasaEyes.title}
            </p>
            <p className="text-xs leading-relaxed text-[#A5A7C4]">
              {data.nasaEyes.subtitle} {data.nasaEyes.visualNote}
            </p>
          </div>

          <a
            href={data.nasaEyes.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/12 px-3.5 text-xs font-medium text-[#A78BFA] transition-colors hover:bg-[#A78BFA]/22 hover:text-[#F5F4FF] whitespace-nowrap sm:self-center"
          >
            <span>Open NASA Eyes</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </Card>
      )}
    </section>
  );
}
