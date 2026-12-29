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
import { Card } from '@/components/ui';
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
    <Card
      data-testid="nasa-exoplanet-panel"
      className={cn('relative space-y-5 overflow-hidden rounded-[26px] p-5 sm:p-6', className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[90px]"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.06em] text-[#7FD8F0]">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>NASA Exoplanet Archive (Caltech/IPAC TAP)</span>
            </span>
            {data && <NasaSourceModeBadge mode={data.sourceMode} />}
            <VisualBasisBadge
              basis="observed"
              customLabel="Observed Catalog Measurements (PSCompPars)"
            />
          </div>
          <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
            {fixedHost
              ? `Confirmed ${fixedHost} System Measurements`
              : 'Confirmed Exoplanet Telemetry'}
          </h3>
          <p className="max-w-2xl text-xs leading-relaxed text-[#A5A7C4] sm:text-[13px]">
            {data?.note ??
              'Peer-reviewed orbital periods, radii, masses, and equilibrium temperature estimates from PSCompPars.'}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2.5 sm:items-end">
          {data && (
            <span className="font-mono text-[11px] text-[#A5A7C4]/85">
              Retrieved: {formatRetrievedTimestamp(data.retrievedAt)}
            </span>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://eyes.nasa.gov/apps/exo/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/60 hover:bg-[#A78BFA]/20 hover:text-white whitespace-nowrap"
            >
              <span>NASA Eyes on Exoplanets</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Refresh NASA Exoplanet Archive records"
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

      {!fixedHost && (
        <div
          role="group"
          aria-label="Filter exoplanets by host star"
          className="abyss-neumo-inset relative flex flex-wrap items-center gap-1.5 rounded-[16px] p-1.5"
        >
          {HOST_FILTER_CHIPS.map((host) => {
            const active = selectedHost === host;
            return (
              <button
                key={host}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectHost(host)}
                className={cn(
                  'rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 whitespace-nowrap',
                  active
                    ? 'abyss-liquid text-[#F5F4FF]'
                    : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
                )}
              >
                {host === 'All' ? 'All Highlighted Systems' : host}
              </button>
            );
          })}
        </div>
      )}

      {loading && !data ? (
        <div className="relative space-y-2.5 py-4">
          <div className="abyss-neumo-inset h-9 w-full animate-pulse rounded-xl" />
          <div className="abyss-neumo-inset h-9 w-full animate-pulse rounded-xl" />
          <div className="abyss-neumo-inset h-9 w-full animate-pulse rounded-xl" />
        </div>
      ) : !data || data.records.length === 0 ? (
        <div className="abyss-neumo-inset relative rounded-[18px] p-5 text-xs leading-relaxed text-[#A5A7C4]">
          No confirmed exoplanet rows matched the current filter. Try refreshing or
          switching host stars.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[20px] abyss-neumo-inset">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#0D1024]/80 font-mono text-[11px] text-[#A5A7C4]">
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
            <tbody className="divide-y divide-white/8 text-[#F5F4FF]">
              {data.records.map((planet) => (
                <tr
                  key={planet.name}
                  className="transition-colors hover:bg-[#17182B]/60"
                >
                  <td className="px-3.5 py-3 font-medium">
                    {planet.name === 'TRAPPIST-1 e' ? (
                      <Link
                        href="/explorer/trappist-1e"
                        className="inline-flex items-center gap-1 text-[#7FD8F0] hover:underline"
                      >
                        <span>{planet.name}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span>{planet.name}</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 text-[#A5A7C4]">
                    <span>{planet.hostStar}</span>
                    {planet.stellarType && (
                      <span className="ml-1.5 font-mono text-[10px] text-[#C4B5FD]">
                        ({planet.stellarType})
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    {planet.orbitalPeriodDays}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums text-[#A5A7C4]">
                    {planet.semiMajorAxisAu !== null ? planet.semiMajorAxisAu : '—'}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    {planet.radiusEarth !== null ? planet.radiusEarth : '—'}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums text-[#A5A7C4]">
                    {planet.massEarth !== null ? planet.massEarth : '—'}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums text-[#F0C377]">
                    {planet.equilibriumTempK !== null
                      ? `${planet.equilibriumTempK} K`
                      : '—'}
                  </td>
                  <td className="px-3.5 py-3 text-[#A5A7C4]">
                    {planet.discoveryMethod} ({planet.discoveryYear})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-[#A5A7C4]">
        <span>
          Source:{' '}
          <a
            href={data?.sourceUrl ?? 'https://exoplanetarchive.ipac.caltech.edu/'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7FD8F0] hover:underline"
          >
            Caltech / IPAC NASA Exoplanet Archive
          </a>
          . Missing upstream parameters are shown as &mdash; rather than estimated.
        </span>

        <Link
          href="/physics-lab?lab=stellar&preset=trappist-1-star"
          className="inline-flex items-center gap-1 font-medium text-[#C4B5FD] transition-colors hover:text-[#F5F4FF]"
        >
          <span>Model Habitable Zone in Stellar Lab</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
