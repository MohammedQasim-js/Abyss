'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Database, ExternalLink, RefreshCw } from 'lucide-react';
import type {
  AllowedExoplanetHost,
  NasaExoplanetResponseEnvelope,
} from '@/lib/nasa/exoplanets';
import { fetchNasaJson } from '@/lib/nasa/client-cache';
import {
  formatRetrievedTimestamp,
  NasaSourceModeBadge,
  VisualBasisBadge,
} from '@/components/nasa/NasaStatusBadge';
import { cn } from '@/lib/utils';

const HOST_FILTER_CHIPS: ReadonlyArray<'All' | AllowedExoplanetHost> = [
  'All',
  'TRAPPIST-1',
  'Proxima Cen',
  'Kepler-186',
  'K2-18',
  '51 Peg',
];

interface NasaExoplanetPanelProps {
  fixedHost?: AllowedExoplanetHost;
  compact?: boolean;
  className?: string;
}

export default function NasaExoplanetPanel({
  fixedHost,
  compact = false,
  className,
}: NasaExoplanetPanelProps) {
  const [selectedHost, setSelectedHost] = React.useState<'All' | AllowedExoplanetHost>(
    fixedHost ?? 'All'
  );
  const [data, setData] = React.useState<NasaExoplanetResponseEnvelope | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshTick, setRefreshTick] = React.useState(0);
  const forceRefreshRef = React.useRef(false);

  const activeHost = fixedHost ?? (selectedHost === 'All' ? null : selectedHost);

  const handleRefresh = React.useCallback(() => {
    forceRefreshRef.current = true;
    setLoading(true);
    setRefreshTick((t) => t + 1);
  }, []);

  const handleSelectHost = React.useCallback((host: 'All' | AllowedExoplanetHost) => {
    setLoading(true);
    setSelectedHost(host);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    const forceRefresh = forceRefreshRef.current;
    forceRefreshRef.current = false;
    const qs = new URLSearchParams();
    if (activeHost) qs.set('host', activeHost);
    qs.set('limit', compact ? '8' : '14');
    fetchNasaJson<NasaExoplanetResponseEnvelope>(
      `/api/nasa/exoplanets?${qs.toString()}`,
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
  }, [activeHost, compact, refreshTick]);

  return (
    <div
      data-testid="nasa-exoplanet-panel"
      className={cn(
        'space-y-5 border border-[#f1e9d8]/12 bg-[#070b0f]/55 p-5 sm:p-6',
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f1e9d8]/12 pb-5">
        <div className="min-w-0 flex-1 basis-full space-y-2 sm:basis-80">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-start gap-1.5 font-mono text-xs font-medium tracking-[0.03em] text-[#8ad6e2]">
              <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>NASA Exoplanet Archive (Caltech/IPAC TAP)</span>
            </span>
            {data && <NasaSourceModeBadge mode={data.sourceMode} />}
            <VisualBasisBadge
              basis="observed"
              customLabel="Observed Catalog Measurements (PSCompPars)"
            />
          </div>
          <h3 className="font-display text-xl leading-tight tracking-[-0.02em] text-[#f1e9d8]">
            {fixedHost
              ? `Confirmed ${fixedHost} System Measurements`
              : 'Confirmed Exoplanet Telemetry'}
          </h3>
          <p className="max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
            {data?.note ??
              'Peer-reviewed orbital periods, radii, masses, and equilibrium temperature estimates from PSCompPars.'}
          </p>
        </div>

        <div className="flex min-w-0 max-w-full shrink-0 flex-col items-start gap-2.5 sm:items-end">
          {data && (
            <span className="font-mono text-xs text-[#96a1aa]">
              Retrieved: {formatRetrievedTimestamp(data.retrievedAt)}
            </span>
          )}
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            <a
              href="https://eyes.nasa.gov/apps/exo/"
              target="_blank"
              rel="noopener noreferrer"
              className="atlas-cta atlas-cta-outline h-10 min-h-0 max-w-full px-3.5 text-xs whitespace-nowrap"
            >
              <span>NASA Eyes on Exoplanets</span>
              <ExternalLink className="h-3 w-3 text-[#e3a64b]" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Refresh NASA Exoplanet Archive records"
              className="atlas-cta atlas-cta-quiet h-10 min-h-0 px-3 text-xs disabled:opacity-50"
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

      {!fixedHost && (
        <div
          role="group"
          aria-label="Filter exoplanets by host star"
          className="flex flex-wrap items-center gap-1.5"
        >
          {HOST_FILTER_CHIPS.map((host) => {
            const active = selectedHost === host;
            return (
              <button
                key={host}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectHost(host)}
                className="atlas-chip whitespace-nowrap font-mono text-xs"
              >
                {host === 'All' ? 'All Highlighted Systems' : host}
              </button>
            );
          })}
        </div>
      )}

      {loading && !data ? (
        <div className="space-y-2.5 py-2">
          <div className="h-9 w-full animate-pulse bg-[#111820]" />
          <div className="h-9 w-full animate-pulse bg-[#111820]" />
          <div className="h-9 w-full animate-pulse bg-[#111820]" />
        </div>
      ) : !data || data.records.length === 0 ? (
        <div className="border border-dashed border-[#f1e9d8]/16 p-5 text-sm leading-relaxed text-[#96a1aa]">
          No confirmed exoplanet rows matched the current filter. Try refreshing or
          switching host stars.
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#f1e9d8]/12">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#f1e9d8]/12 bg-[#0b1015] font-mono text-xs text-[#96a1aa]">
                <th className="px-3.5 py-3 font-medium">Planet</th>
                <th className="px-3.5 py-3 font-medium">Host Star</th>
                <th className="px-3.5 py-3 font-medium">Period (d)</th>
                <th className="px-3.5 py-3 font-medium">Orbit (AU)</th>
                <th className="px-3.5 py-3 font-medium">Radius (R⊕)</th>
                <th className="px-3.5 py-3 font-medium">Mass (M⊕)</th>
                <th className="px-3.5 py-3 font-medium">Eq. Temp (K)</th>
                <th className="px-3.5 py-3 font-medium">Method / Year</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1e9d8]/8 text-[#f1e9d8]">
              {data.records.map((planet) => (
                <tr
                  key={planet.name}
                  className="transition-colors hover:bg-[#111820]"
                >
                  <td className="px-3.5 py-3 font-medium">
                    {planet.name === 'TRAPPIST-1 e' ? (
                      <Link
                        href="/explorer/trappist-1e"
                        className="inline-flex items-center gap-1 text-[#8ad6e2] hover:underline"
                      >
                        <span>{planet.name}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span>{planet.name}</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 text-[#96a1aa]">
                    <span>{planet.hostStar}</span>
                    {planet.stellarType && (
                      <span className="ml-1.5 font-mono text-xs text-[#e8be7e]">
                        ({planet.stellarType})
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    {planet.orbitalPeriodDays}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums text-[#96a1aa]">
                    {planet.semiMajorAxisAu !== null ? planet.semiMajorAxisAu : '—'}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    {planet.radiusEarth !== null ? planet.radiusEarth : '—'}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums text-[#96a1aa]">
                    {planet.massEarth !== null ? planet.massEarth : '—'}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums text-[#e9c48c]">
                    {planet.equilibriumTempK !== null
                      ? `${planet.equilibriumTempK} K`
                      : '—'}
                  </td>
                  <td className="px-3.5 py-3 text-[#96a1aa]">
                    {planet.discoveryMethod} ({planet.discoveryYear})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f1e9d8]/12 pt-4 text-xs leading-relaxed text-[#96a1aa]">
        <span>
          Source:{' '}
          <a
            href={data?.sourceUrl ?? 'https://exoplanetarchive.ipac.caltech.edu/'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8ad6e2] hover:underline"
          >
            Caltech / IPAC NASA Exoplanet Archive
          </a>
          . Missing upstream parameters are shown as &mdash; rather than estimated.
        </span>

        <Link
          href="/physics-lab?lab=stellar&preset=trappist-1-star"
          className="atlas-link"
        >
          <span>Model Habitable Zone in Stellar Lab</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
