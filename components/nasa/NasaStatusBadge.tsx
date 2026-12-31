'use client';

import * as React from 'react';
import Image, { type StaticImageData } from 'next/image';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { EXPLORER_OBJECT_IMAGES } from '@/lib/data/media-assets';
import type { NasaDataSourceMode } from '@/lib/nasa/cache';
import { sanitizeNasaDisplayImageUrl } from '@/lib/security/media-hosts';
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
          tone: 'border-[#62c7d6]/35 bg-[#62c7d6]/12 text-[#8ad6e2] shadow-[0_0_16px_-8px_rgba(98,_199,_214,0.7),inset_0_1px_0_rgba(255,255,255,0.07)]',
          icon: <CheckCircle2 className="h-3 w-3" aria-hidden="true" />,
        }
      : mode === 'cached'
        ? {
            label: 'Cached NASA Feed',
            tone: 'border-[#e3a64b]/35 bg-[#e3a64b]/12 text-[#e8be7e] shadow-[0_0_16px_-8px_rgba(227,_166,_75,0.65),inset_0_1px_0_rgba(255,255,255,0.07)]',
            icon: <Clock className="h-3 w-3" aria-hidden="true" />,
          }
        : {
            label: 'Curated Fallback Snapshot',
            tone: 'border-[#e3a64b]/35 bg-[#e3a64b]/12 text-[#e9c48c] shadow-[0_0_16px_-8px_rgba(227,_166,_75,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]',
            icon: <Sparkles className="h-3 w-3" aria-hidden="true" />,
          };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.04em] whitespace-nowrap',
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
      ? 'border-[#62c7d6]/35 bg-[#62c7d6]/12 text-[#8ad6e2] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
      : basis === 'artistic'
        ? 'border-[#e3a64b]/35 bg-[#e3a64b]/12 text-[#e9c48c] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
        : 'border-[#e3a64b]/35 bg-[#e3a64b]/12 text-[#e8be7e] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]';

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
        'inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium leading-relaxed tracking-[0.03em]',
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
  if (localAssetKey && Object.hasOwn(EXPLORER_OBJECT_IMAGES, localAssetKey)) {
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
  const safeSrc = sanitizeNasaDisplayImageUrl(src);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const showFallback = !safeSrc || failedSrc === safeSrc;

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
    // eslint-disable-next-line @next/next/no-img-element -- Validated HTTPS NASA/video CDN hosts match the CSP img-src allowlist
    <img
      src={safeSrc}
      alt={alt}
      width={640}
      height={400}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(safeSrc)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
