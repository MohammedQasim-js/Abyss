'use client';

import * as React from 'react';
import Image, { type StaticImageData } from 'next/image';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { EXPLORER_OBJECT_IMAGES } from '@/lib/data/media-assets';
import type { NasaDataSourceMode } from '@/lib/nasa/cache';
import { cn } from '@/lib/utils';

export function formatRetrievedTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Unknown time';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return `${parsed.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export function NasaSourceModeBadge({ mode }: { mode: NasaDataSourceMode }) {
  const meta =
    mode === 'live'
      ? {
          label: 'Live NASA Feed',
          tone: 'border-[#50C6E8]/35 bg-[#50C6E8]/12 text-[#50C6E8]',
          icon: <CheckCircle2 className="h-3 w-3" aria-hidden="true" />,
        }
      : mode === 'cached'
        ? {
            label: 'Cached NASA Feed',
            tone: 'border-[#A78BFA]/35 bg-[#A78BFA]/12 text-[#A78BFA]',
            icon: <Clock className="h-3 w-3" aria-hidden="true" />,
          }
        : {
            label: 'Curated Fallback Snapshot',
            tone: 'border-[#E5A952]/35 bg-[#E5A952]/12 text-[#E5A952]',
            icon: <Sparkles className="h-3 w-3" aria-hidden="true" />,
          };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap',
        meta.tone
      )}
    >
      {meta.icon}
      <span>{meta.label}</span>
    </span>
  );
}

export function VisualBasisBadge({
  basis,
  customLabel,
}: {
  basis: 'observed' | 'artistic' | 'hybrid';
  customLabel?: string;
}) {
  const tone =
    basis === 'observed'
      ? 'border-[#50C6E8]/35 bg-[#50C6E8]/10 text-[#50C6E8]'
      : basis === 'artistic'
        ? 'border-[#E5A952]/35 bg-[#E5A952]/10 text-[#E5A952]'
        : 'border-[#A78BFA]/35 bg-[#A78BFA]/10 text-[#A78BFA]';

  const label =
    customLabel ??
    (basis === 'observed'
      ? 'Observed / Real Imagery'
      : basis === 'artistic'
        ? 'Artist Concept / Visualization'
        : 'Hybrid Observed & Modeled');

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium',
        tone
      )}
    >
      {label}
    </span>
  );
}

export function resolveFallbackStaticImage(
  localAssetKey?: string | null
): StaticImageData {
  if (localAssetKey && localAssetKey in EXPLORER_OBJECT_IMAGES) {
    return EXPLORER_OBJECT_IMAGES[
      localAssetKey as keyof typeof EXPLORER_OBJECT_IMAGES
    ];
  }
  return EXPLORER_OBJECT_IMAGES['orion-nebula'];
}

export function NasaSafeImage({
  src,
  localAssetKey,
  alt,
  className,
}: {
  src: string | null;
  localAssetKey?: string | null;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const showFallback = !src || failedSrc === src;

  if (showFallback) {
    const fallbackAsset = resolveFallbackStaticImage(localAssetKey);
    return (
      <Image
        src={fallbackAsset}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className={cn('object-cover', className)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Validated HTTPS NASA & contributor APOD domains may vary dynamically
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
