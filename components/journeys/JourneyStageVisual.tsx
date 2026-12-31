'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image, { type StaticImageData } from 'next/image';
import { Eye, ImageOff, Info, Loader2, SlidersHorizontal } from 'lucide-react';
import { JOURNEY_COVER_IMAGES } from '@/lib/data/media-assets';
import { computeRelativityMetrics } from '@/lib/physics/relativity';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import { useRenderActivity } from '@/lib/browser/render-activity';
import type { CosmicJourney, JourneyChapter } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Range } from '@/components/ui';

const BlackHoleScene = dynamic(() => import('@/components/journeys/JourneyBlackHoleScene'), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      aria-label="Loading cinematic black hole scene"
      className="absolute inset-0 overflow-hidden bg-[#080c11]"
    >
      <Image
        src={JOURNEY_COVER_IMAGES.event_horizon}
        alt=""
        fill
        sizes="100vw"
        referrerPolicy="no-referrer"
        className="object-cover opacity-50"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[#070b0f]/55" />
      <div
        aria-hidden="true"
        className="abyss-grid-lines absolute inset-0 opacity-30"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
        <span className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-[#62c7d6]/25 bg-[#0e141a]/70 text-[#62c7d6] backdrop-blur-md">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </span>
        <span className="font-mono text-[10px] tracking-[0.18em] text-[#96a1aa] uppercase">
          Resolving event-horizon scene…
        </span>
      </div>
    </div>
  ),
});

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackSrc: string | StaticImageData; fallbackAlt: string },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#070b0f]">
          <Image
            src={this.props.fallbackSrc}
            alt={this.props.fallbackAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 900px"
            referrerPolicy="no-referrer"
            className="object-cover opacity-75"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080c11] via-[#070b0f]/35 to-[#070b0f]/10"
          />
          <p
            role="status"
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[#e3a64b]/35 bg-[#070b0f]/75 px-3 py-1.5 font-mono text-[10px] text-[#e3a64b] backdrop-blur-md"
          >
            <ImageOff className="h-3 w-3" aria-hidden="true" />
            Cinematic scene unavailable · showing observatory cover
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface JourneyStageVisualProps {
  journey: CosmicJourney;
  stage: JourneyChapter;
  isPaused: boolean;
}

/**
 * Interactive deterministic visualizers for "Into the Abyss" stages, plus
 * responsible artistic/scientific representation disclosures on every stage.
 * The five black-hole stages share one continuously morphing, lazily loaded
 * cinematic scene; the deterministic diagrams below it are unchanged.
 */
export default function JourneyStageVisual({
  journey,
  stage,
  isPaused,
}: JourneyStageVisualProps) {
  // Stage 1: Approach radius in Schwarzschild radii (100 R_s down to 3.2 R_s)
  const [approachRs, setApproachRs] = React.useState<number>(18);

  // Stage 2: Photon impact parameter b in R_s (1.8 R_s to 7.5 R_s)
  const [impactParamRs, setImpactParamRs] = React.useState<number>(3.4);

  // Stage 3: Hovering probe altitude in R_s (1.05 R_s to 20 R_s) + ticking clocks
  const [dilationRs, setDilationRs] = React.useState<number>(1.35);
  const [distantSeconds, setDistantSeconds] = React.useState<number>(0);
  const [probeSeconds, setProbeSeconds] = React.useState<number>(0);

  // Stage 4: Probe radius for light-cone tilt (4.0 R_s down to 0.70 R_s)
  const [coneRs, setConeRs] = React.useState<number>(1.4);

  // Stage 5: Observer perspective & mass selector
  const [perspective, setPerspective] = React.useState<'distant' | 'infalling'>('distant');
  const [massPreset, setMassPreset] = React.useState<'stellar' | 'supermassive'>('supermassive');

  const dilationMetrics = React.useMemo(
    () =>
      computeRelativityMetrics({
        massSolar: 4.3e6,
        observerDistanceRs: dilationRs,
      }),
    [dilationRs]
  );

  // Smooth ticking clock effect for Stage 3 (respects pause, tab visibility,
  // and offscreen position; keeps running under reduced motion as an
  // educational readout). Runs at ~10 Hz instead of re-rendering React on
  // every animation frame.
  const clockSectionRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useAbyssMotionPreference();
  const clockActive = useRenderActivity(
    clockSectionRef,
    stage.interactiveType === 'bh-time-dilation' && !isPaused
  );

  React.useEffect(() => {
    if (!clockActive) return;

    let lastTs = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastTs) / 1000);
      lastTs = now;
      setDistantSeconds((s) => (s + dt) % 60);
      setProbeSeconds((s) => (s + dt * dilationMetrics.timeDilationFactor) % 60);
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [clockActive, dilationMetrics.timeDilationFactor]);

  const stage5Metrics = React.useMemo(
    () =>
      computeRelativityMetrics({
        massSolar: massPreset === 'stellar' ? 10 : 6.5e9,
        observerDistanceRs: 1.05,
      }),
    [massPreset]
  );

  // Stage 1 derived deterministic values (Schwarzschild exterior)
  const escapeSpeedFracC = Math.sqrt(1 / Math.max(approachRs, 1.01));
  const circularSpeedFracC = Math.sqrt(1 / (2 * Math.max(approachRs - 1.5, 1.5)));
  const approachRelMetrics = React.useMemo(
    () =>
      computeRelativityMetrics({
        massSolar: 4.3e6,
        observerDistanceRs: approachRs,
      }),
    [approachRs]
  );

  // Stage 2 deterministic bending path
  const isPhotonCaptured = impactParamRs <= 2.6;
  const deflectionStrength = Math.min(1.6, 2.5 / Math.max(impactParamRs, 1.2));

  // Stage 4 light cone tilt angle (degrees): 0° far away, 45° at r = R_s, >55° inside
  const coneTiltDeg = Math.min(68, Math.max(4, 45 * (1 / Math.max(coneRs, 0.55))));
  const insideHorizon = coneRs <= 1.0;

  const stageIndex = Math.max(
    0,
    journey.chapters.findIndex((ch) => ch.id === stage.id)
  );
  const coverImage = JOURNEY_COVER_IMAGES[journey.imageKey];
  const hasInteractiveVisual = Boolean(
    stage.interactiveType && stage.interactiveType !== 'none'
  );
  const isBlackHoleStage = Boolean(
    stage.interactiveType && stage.interactiveType.startsWith('bh-')
  );

  return (
    <div className="abyss-glass-flat overflow-hidden rounded-[4px]">
      {/* Cinematic Scene Hero (continuous black-hole backdrop / cover fallback) */}
      <div className="relative h-[320px] w-full overflow-hidden bg-[#070b0f] sm:h-[400px] lg:h-[480px]">
        {isBlackHoleStage ? (
          <SceneErrorBoundary fallbackSrc={coverImage} fallbackAlt={journey.imageAlt}>
            <BlackHoleScene
              stageIndex={stageIndex}
              stageCount={journey.chapters.length}
              isPaused={isPaused}
              fallbackImageSrc={coverImage}
              fallbackImageAlt={journey.imageAlt}
            />
          </SceneErrorBoundary>
        ) : (
          <>
            <Image
              src={coverImage}
              alt={journey.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 900px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080c11] via-[#070b0f]/40 to-[#070b0f]/10"
            />
            <div
              aria-hidden="true"
              className="abyss-grid-lines absolute inset-0 opacity-25"
            />
          </>
        )}

        {/* HUD Corner Brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4"
        >
          <span className="absolute top-0 left-0 h-4 w-4 border-t border-l border-white/20" />
          <span className="absolute top-0 right-0 h-4 w-4 border-t border-r border-white/20" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/20" />
          <span className="absolute right-0 bottom-0 h-4 w-4 border-r border-b border-white/20" />
        </div>

        {/* Scene HUD Overlay */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-6">
          <div className="relative flex flex-wrap items-start justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#070b0f]/65 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#8ad6e2] uppercase backdrop-blur-md">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                {!isPaused && !reducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62c7d6] opacity-60" />
                )}
                <span
                  className={cn(
                    'relative inline-flex h-1.5 w-1.5 rounded-full',
                    isPaused ? 'bg-[#e3a64b]' : 'bg-[#62c7d6]'
                  )}
                />
              </span>
              {isBlackHoleStage
                ? isPaused
                  ? 'Scene frozen'
                  : reducedMotion
                    ? 'Static scene · reduced motion'
                    : 'Live cinematic scene'
                : 'Observatory cover'}
              <span className="text-[#96a1aa]" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">
                {String(stage.chapterNumber).padStart(2, '0')} /{' '}
                {String(journey.chapters.length).padStart(2, '0')}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3a64b]/25 bg-[#070b0f]/65 px-3 py-1.5 font-mono text-[10px] text-[#e3a64b] backdrop-blur-md">
              <Eye className="h-3 w-3" aria-hidden="true" />
              {stage.representationBasis}
            </span>
          </div>

          <div className="relative flex items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#62c7d6] uppercase sm:text-[11px]">
                Stage {stage.chapterNumber} · {stage.coordinateLabel}
              </p>
              <p className="mt-1.5 font-display text-[clamp(1.65rem,3.4vw,2.6rem)] leading-[1.04] font-bold tracking-[-0.025em] text-[#f1e9d8] [text-shadow:0_2px_24px_rgba(5,_8,_11,0.9)]">
                {stage.title}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 font-mono text-[11px] text-[#c9c6b8] [text-shadow:0_1px_12px_rgba(5,_8,_11,0.9)]">
                {stage.distanceFromEarth}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex"
            >
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#96a1aa] uppercase">
                Scene Sequence
              </span>
              <span className="flex items-center gap-1">
                {Array.from({ length: journey.chapters.length }, (_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-1 rounded-full transition-all duration-500',
                      idx === stageIndex
                        ? 'w-6 bg-[#62c7d6] shadow-[0_0_10px_rgba(98,_199,_214,0.75)]'
                        : idx < stageIndex
                          ? 'w-3 bg-[#e3a64b]/70'
                          : 'w-3 bg-white/15'
                    )}
                  />
                ))}
              </span>
              <span className="font-mono text-[9px] tabular-nums text-[#96a1aa]/80">
                {String(stageIndex + 1).padStart(2, '0')} /{' '}
                {String(journey.chapters.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Deterministic Diagram Header */}
      {hasInteractiveVisual && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#96a1aa]/12 bg-[#0f151b]/75 px-4 py-2.5 sm:px-6">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#e3a64b] uppercase">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Demonstration · Deterministic Model
          </p>
          <span className="font-mono text-[10px] text-[#96a1aa]/85">
            Adjust the control · readouts update live
          </span>
        </div>
      )}

      {/* Interactive Stage Visual Canvas / Scene */}
      {stage.interactiveType === 'bh-approach' && (
        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <svg
                viewBox="0 0 460 220"
                role="img"
                aria-label="Interactive approach schematic showing spacecraft distance from a supermassive black hole"
                className="h-auto w-full rounded-[4px] border border-[#96a1aa]/12 bg-[#080c11]"
              >
                <defs>
                  <radialGradient id="bhApproachHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#000000" stopOpacity="1" />
                    <stop offset="46%" stopColor="#000000" stopOpacity="1" />
                    <stop offset="60%" stopColor="#e3a64b" stopOpacity="0.65" />
                    <stop offset="78%" stopColor="#e3a64b" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#080c11" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Reference distance rings */}
                {[52, 92, 138, 186].map((rx) => (
                  <circle
                    key={rx}
                    cx="118"
                    cy="110"
                    r={rx}
                    fill="none"
                    stroke="rgba(241, 233, 216,0.12)"
                    strokeDasharray="3 4"
                  />
                ))}
                {/* Black hole & accretion glow */}
                <circle cx="118" cy="110" r="56" fill="url(#bhApproachHalo)" />
                <circle
                  cx="118"
                  cy="110"
                  r="24"
                  fill="#05080b"
                  stroke="#e3a64b"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                />
                <text x="108" y="114" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  R_s
                </text>

                {/* Spacecraft marker mapped smoothly from 3.2 R_s to 100 R_s */}
                {(() => {
                  const norm = Math.log(approachRs / 3.2) / Math.log(100 / 3.2);
                  const shipX = 166 + norm * 255;
                  return (
                    <g>
                      <line
                        x1="142"
                        y1="110"
                        x2={shipX}
                        y2="110"
                        stroke="#62c7d6"
                        strokeOpacity="0.45"
                        strokeDasharray="4 3"
                      />
                      <circle cx={shipX} cy="110" r="11" fill="rgba(98, 199, 214,0.18)" />
                      <circle
                        cx={shipX}
                        cy="110"
                        r="5.5"
                        fill="#f1e9d8"
                        stroke="#62c7d6"
                        strokeWidth="2"
                      />
                      <text
                        x={Math.min(390, shipX - 24)}
                        y="88"
                        fill="#62c7d6"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        r = {approachRs.toFixed(1)} R_s
                      </text>
                    </g>
                  );
                })()}
                <text x="16" y="204" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  Sgr A* analog (4.3M M☉) · Exterior Schwarzschild Field
                </text>
              </svg>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="stage1-approach-slider" className="font-medium text-[#f1e9d8]">
                    Spacecraft Orbital Distance
                  </label>
                  <span className="font-mono text-[#62c7d6] tabular-nums">
                    {approachRs.toFixed(1)} R_s
                  </span>
                </div>
                <Range
                  id="stage1-approach-slider"
                  min={3.2}
                  max={100}
                  step={0.4}
                  value={approachRs}
                  onChange={(e) => setApproachRs(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e3a64b]"
                />
                <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#96a1aa]">
                  <span>3.2 R_s (near ISCO)</span>
                  <span>100 R_s (calm exterior)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="abyss-neumo-inset rounded-[4px] p-3">
                  <p className="text-[11px] text-[#96a1aa]">Escape Velocity</p>
                  <p className="mt-1 font-mono text-base font-semibold text-[#62c7d6] tabular-nums">
                    {(escapeSpeedFracC * 100).toFixed(1)}% c
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-[4px] p-3">
                  <p className="text-[11px] text-[#96a1aa]">Clock Rate (dτ/dt)</p>
                  <p className="mt-1 font-mono text-base font-semibold text-[#f1e9d8] tabular-nums">
                    {approachRelMetrics.timeDilationFactor.toFixed(3)}×
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#96a1aa]">
                {approachRs > 30
                  ? `At ${approachRs.toFixed(0)} R_s, orbital speed (~${(circularSpeedFracC * 100).toFixed(1)}% c) and clock rate (${approachRelMetrics.timeDilationFactor.toFixed(3)}×) remain nearly Newtonian.`
                  : `Inside ${approachRs.toFixed(1)} R_s, spacetime curvature steepens rapidly: local escape speed climbs to ${(escapeSpeedFracC * 100).toFixed(1)}% the speed of light.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {stage.interactiveType === 'bh-lensing' && (
        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <svg
                viewBox="0 0 460 220"
                role="img"
                aria-label="Interactive light-bending visualizer around a black hole photon sphere"
                className="h-auto w-full rounded-[4px] border border-[#96a1aa]/12 bg-[#080c11]"
              >
                {/* Critical capture & photon sphere rings */}
                <circle
                  cx="230"
                  cy="110"
                  r="58"
                  fill="none"
                  stroke="#e3a64b"
                  strokeOpacity="0.35"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="230"
                  cy="110"
                  r="34"
                  fill="none"
                  stroke="#e3a64b"
                  strokeOpacity="0.55"
                  strokeDasharray="2 3"
                />
                <circle cx="230" cy="110" r="22" fill="#05080b" stroke="#f1e9d8" strokeOpacity="0.45" />

                {/* Interactive Photon Path */}
                {(() => {
                  const yStart = 110 - impactParamRs * 13.5;
                  if (isPhotonCaptured) {
                    return (
                      <path
                        d={`M 24 ${yStart} Q 190 ${yStart + 4}, 230 110`}
                        fill="none"
                        stroke="#FB7185"
                        strokeWidth="2.5"
                      />
                    );
                  }
                  const yMid = yStart + deflectionStrength * 16;
                  const yEnd = Math.min(205, yStart + deflectionStrength * 56);
                  return (
                    <>
                      {/* Straight undeflected reference */}
                      <line
                        x1="24"
                        y1={yStart}
                        x2="436"
                        y2={yStart}
                        stroke="rgba(241, 233, 216,0.18)"
                        strokeDasharray="4 4"
                      />
                      {/* Curved deflected light path */}
                      <path
                        d={`M 24 ${yStart} Q 230 ${yMid}, 436 ${yEnd}`}
                        fill="none"
                        stroke="#62c7d6"
                        strokeWidth="2.5"
                      />
                    </>
                  );
                })()}

                <circle
                  cx="24"
                  cy={110 - impactParamRs * 13.5}
                  r="4.5"
                  fill={isPhotonCaptured ? '#FB7185' : '#62c7d6'}
                />
                <text x="16" y="204" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  Horizon (1.0 R_s) · Photon Sphere (1.5 R_s) · Shadow Capture (~2.60 R_s)
                </text>
              </svg>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="stage2-impact-slider" className="font-medium text-[#f1e9d8]">
                    Light-Ray Impact Parameter (b)
                  </label>
                  <span className="font-mono text-[#62c7d6] tabular-nums">
                    {impactParamRs.toFixed(2)} R_s
                  </span>
                </div>
                <Range
                  id="stage2-impact-slider"
                  min={1.8}
                  max={7.5}
                  step={0.1}
                  value={impactParamRs}
                  onChange={(e) => setImpactParamRs(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e3a64b]"
                />
                <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#96a1aa]">
                  <span>1.8 R_s (captured)</span>
                  <span>2.60 R_s (shadow edge)</span>
                  <span>7.5 R_s</span>
                </div>
              </div>

              <div
                className={cn(
                  'rounded-[3px] border p-3.5 text-xs leading-relaxed',
                  isPhotonCaptured
                    ? 'border-rose-400/40 bg-rose-500/10 text-rose-100'
                    : 'border-[#62c7d6]/35 bg-[#62c7d6]/10 text-[#f1e9d8]'
                )}
              >
                <p className="font-mono font-semibold">
                  {isPhotonCaptured
                    ? 'Outcome: Photon Captured by Black Hole'
                    : 'Outcome: Deflected & Escapes to Distant Telescope'}
                </p>
                <p className="mt-1 text-[#96a1aa]">
                  {isPhotonCaptured
                    ? 'At b ≤ 2.60 R_s, curved spacetime bends the photon inward past the photon sphere so it plunges into the horizon—creating the enlarged ~5.2 R_s dark shadow.'
                    : `At b = ${impactParamRs.toFixed(2)} R_s, gravity bends the ray inward toward the mass, creating lensed arcs and shifted mirror images of background stars.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage.interactiveType === 'bh-time-dilation' && (
        <div ref={clockSectionRef} className="p-5 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              {[
                {
                  label: 'Distant Ship Clock',
                  sub: 'Far from black hole (1.000×)',
                  seconds: distantSeconds,
                  accent: '#62c7d6',
                },
                {
                  label: 'Hovering Probe Clock',
                  sub: `At ${dilationRs.toFixed(2)} R_s (${dilationMetrics.timeDilationFactor.toFixed(3)}×)`,
                  seconds: probeSeconds,
                  accent: '#e3a64b',
                },
              ].map((clock) => {
                const angleRad = ((clock.seconds / 60) * 360 - 90) * (Math.PI / 180);
                const handX = 60 + Math.cos(angleRad) * 36;
                const handY = 60 + Math.sin(angleRad) * 36;
                return (
                  <div
                    key={clock.label}
                    className="abyss-neumo-inset flex flex-col items-center rounded-[6px] p-4 text-center"
                  >
                    <svg
                      viewBox="0 0 120 120"
                      aria-hidden="true"
                      className="h-28 w-28"
                    >
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="#080c11"
                        stroke={clock.accent}
                        strokeOpacity="0.45"
                        strokeWidth="2"
                      />
                      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                        (deg) => {
                          const rad = (deg * Math.PI) / 180;
                          return (
                            <line
                              key={deg}
                              x1={60 + Math.cos(rad) * 42}
                              y1={60 + Math.sin(rad) * 42}
                              x2={60 + Math.cos(rad) * 47}
                              y2={60 + Math.sin(rad) * 47}
                              stroke="rgba(241, 233, 216,0.4)"
                              strokeWidth="1.5"
                            />
                          );
                        }
                      )}
                      <line
                        x1="60"
                        y1="60"
                        x2={handX}
                        y2={handY}
                        stroke={clock.accent}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="60" cy="60" r="3.5" fill={clock.accent} />
                    </svg>
                    <p className="mt-2 text-xs font-semibold text-[#f1e9d8]">
                      {clock.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#96a1aa] tabular-nums">
                      {clock.sub}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="stage3-dilation-slider" className="font-medium text-[#f1e9d8]">
                    Hovering Probe Altitude
                  </label>
                  <span className="font-mono text-[#e3a64b] tabular-nums">
                    {dilationRs.toFixed(2)} R_s
                  </span>
                </div>
                <Range
                  id="stage3-dilation-slider"
                  min={1.05}
                  max={20}
                  step={0.05}
                  value={dilationRs}
                  onChange={(e) => setDilationRs(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e3a64b]"
                />
                <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#96a1aa]">
                  <span>1.05 R_s (extreme)</span>
                  <span>20.0 R_s (mild)</span>
                </div>
              </div>

              <div className="abyss-neumo-inset rounded-[4px] p-3.5 text-xs leading-relaxed">
                <p className="font-mono text-[#62c7d6] tabular-nums">
                  1.00 hr distant = {(dilationMetrics.timeDilationFactor * 60).toFixed(1)} min on probe
                </p>
                <p className="mt-1.5 text-[#96a1aa]">
                  Gravitational redshift factor{' '}
                  <span className="font-mono text-[#f1e9d8] tabular-nums">
                    z = {dilationMetrics.gravitationalRedshiftZ.toFixed(2)}
                  </span>
                  . Slide closer to 1.05 R_s to watch the probe clock slow dramatically relative to the distant ship.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage.interactiveType === 'bh-event-horizon' && (
        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <svg
                viewBox="0 0 460 220"
                role="img"
                aria-label="Spacetime light-cone diagram illustrating why no future path escapes inside the event horizon"
                className="h-auto w-full rounded-[4px] border border-[#96a1aa]/12 bg-[#080c11]"
              >
                {/* Interior horizon shaded region */}
                <rect x="20" y="16" width="150" height="170" fill="rgba(251,113,133,0.08)" />
                {/* Event Horizon vertical boundary at x = 170 */}
                <line
                  x1="170"
                  y1="16"
                  x2="170"
                  y2="186"
                  stroke="#FB7185"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text x="176" y="32" fill="#FB7185" fontSize="10" fontFamily="monospace">
                  Event Horizon (r = 1.0 R_s)
                </text>
                <text x="30" y="32" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  Interior (r &lt; R_s)
                </text>
                <text x="345" y="32" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  Exterior Space →
                </text>

                {/* Interactive Probe & Tilted Future Light Cone */}
                {(() => {
                  const probeX = 60 + ((coneRs - 0.6) / (4.0 - 0.6)) * 340;
                  const probeY = 148;
                  const len = 56;
                  const leftAngle = (-118 - coneTiltDeg * 0.55) * (Math.PI / 180);
                  const rightAngle = (-62 - coneTiltDeg * 1.05) * (Math.PI / 180);
                  const lx = probeX + Math.cos(leftAngle) * len;
                  const ly = probeY + Math.sin(leftAngle) * len;
                  const rx = probeX + Math.cos(rightAngle) * len;
                  const ry = probeY + Math.sin(rightAngle) * len;
                  const fillColor = insideHorizon
                    ? 'rgba(251,113,133,0.28)'
                    : 'rgba(98, 199, 214,0.22)';
                  const strokeColor = insideHorizon ? '#FB7185' : '#62c7d6';

                  return (
                    <g>
                      <polygon
                        points={`${probeX},${probeY} ${lx},${ly} ${rx},${ry}`}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth="1.8"
                      />
                      <circle cx={probeX} cy={probeY} r="5.5" fill="#f1e9d8" stroke={strokeColor} strokeWidth="2" />
                      <text
                        x={Math.max(24, Math.min(340, probeX - 36))}
                        y={probeY + 20}
                        fill={strokeColor}
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        Future light cone ({coneRs.toFixed(2)} R_s)
                      </text>
                    </g>
                  );
                })()}

                <text x="16" y="206" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  Vertical axis = Time (future upward) · Horizontal axis = Radius from black hole
                </text>
              </svg>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="stage4-cone-slider" className="font-medium text-[#f1e9d8]">
                    Probe Radial Position (r)
                  </label>
                  <span
                    className={cn(
                      'font-mono tabular-nums',
                      insideHorizon ? 'text-rose-300' : 'text-[#62c7d6]'
                    )}
                  >
                    {coneRs.toFixed(2)} R_s
                  </span>
                </div>
                <Range
                  id="stage4-cone-slider"
                  min={0.65}
                  max={4.0}
                  step={0.05}
                  value={coneRs}
                  onChange={(e) => setConeRs(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e3a64b]"
                />
                <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#96a1aa]">
                  <span>0.65 R_s (inside)</span>
                  <span>1.00 R_s (horizon)</span>
                  <span>4.00 R_s</span>
                </div>
              </div>

              <div
                className={cn(
                  'rounded-[3px] border p-3.5 text-xs leading-relaxed',
                  insideHorizon
                    ? 'border-rose-400/40 bg-rose-500/10 text-rose-100'
                    : 'border-[#62c7d6]/35 bg-[#62c7d6]/10 text-[#f1e9d8]'
                )}
              >
                <p className="font-mono font-semibold">
                  {insideHorizon
                    ? 'Inside the Event Horizon: All Future Paths Point Inward'
                    : 'Outside the Horizon: Outward Light Can Still Escape'}
                </p>
                <p className="mt-1 text-[#96a1aa]">
                  {insideHorizon
                    ? 'Even a laser aimed directly outward remains inside the tilted future light cone and moves strictly toward smaller radius.'
                    : 'The right edge of the light cone still extends toward larger radius, allowing outgoing light signals to reach distant observers.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage.interactiveType === 'bh-observer-perspectives' && (
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Choose observer perspective"
              className="abyss-neumo-inset inline-flex flex-wrap gap-1 rounded-[4px] p-1"
            >
              <button
                type="button"
                aria-pressed={perspective === 'distant'}
                onClick={() => setPerspective('distant')}
                className={cn(
                  'rounded-[3px] px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                  perspective === 'distant'
                    ? 'abyss-liquid text-[#f1e9d8]'
                    : 'text-[#96a1aa] hover:text-[#f1e9d8]'
                )}
              >
                Distant Telescope View
              </button>
              <button
                type="button"
                aria-pressed={perspective === 'infalling'}
                onClick={() => setPerspective('infalling')}
                className={cn(
                  'rounded-[3px] px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                  perspective === 'infalling'
                    ? 'abyss-liquid text-[#f1e9d8]'
                    : 'text-[#96a1aa] hover:text-[#f1e9d8]'
                )}
              >
                Infalling Probe View
              </button>
            </div>

            <div
              role="group"
              aria-label="Mass scale selector"
              className="inline-flex items-center gap-1.5 text-xs"
            >
              <span className="text-[#96a1aa]">Mass scale:</span>
              <button
                type="button"
                aria-pressed={massPreset === 'stellar'}
                onClick={() => setMassPreset('stellar')}
                className={cn(
                  'rounded-[3px] border px-2.5 py-1 font-mono text-[11px] transition-all',
                  massPreset === 'stellar'
                    ? 'border-[#62c7d6]/60 bg-[#62c7d6]/15 text-[#62c7d6]'
                    : 'border-[#96a1aa]/20 text-[#96a1aa] hover:text-[#f1e9d8]'
                )}
              >
                10 M☉ Stellar
              </button>
              <button
                type="button"
                aria-pressed={massPreset === 'supermassive'}
                onClick={() => setMassPreset('supermassive')}
                className={cn(
                  'rounded-[3px] border px-2.5 py-1 font-mono text-[11px] transition-all',
                  massPreset === 'supermassive'
                    ? 'border-[#62c7d6]/60 bg-[#62c7d6]/15 text-[#62c7d6]'
                    : 'border-[#96a1aa]/20 text-[#96a1aa] hover:text-[#f1e9d8]'
                )}
              >
                6.5B M☉ (M87*)
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="abyss-neumo-inset rounded-[4px] p-4">
              <p className="font-mono text-[11px] text-[#62c7d6]">What Is Observed</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#f1e9d8]">
                {perspective === 'distant'
                  ? 'The infalling probe appears to decelerate, redden into infrared and radio wavelengths, and dim exponentially just outside r = R_s—never visibly crossing.'
                  : 'The probe’s onboard clock ticks completely normally. It crosses r = R_s smoothly in finite proper time with no physical wall or pause at the boundary.'}
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-[4px] p-4">
              <p className="font-mono text-[11px] text-[#e3a64b]">Horizon Scale (R_s)</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                {massPreset === 'stellar'
                  ? `${stage5Metrics.schwarzschildRadiusKm.toFixed(1)} km`
                  : `${stage5Metrics.schwarzschildRadiusAu.toFixed(1)} AU`}
              </p>
              <p className="mt-1 text-[11px] text-[#96a1aa]">
                {massPreset === 'stellar'
                  ? 'About the width of a large city'
                  : 'Wider than Pluto’s entire Solar System orbit'}
              </p>
            </div>
            <div className="abyss-neumo-inset rounded-[4px] p-4">
              <p className="font-mono text-[11px] text-[#e3a64b]">Tidal Gradient at Horizon</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-[#f1e9d8] tabular-nums">
                {(stage5Metrics.tidalAcceleration2mMS2 / 2).toExponential(1)} s⁻²
              </p>
              <p className="mt-1 text-[11px] text-[#96a1aa]">
                {massPreset === 'stellar'
                  ? 'Extreme stretching destroys matter far outside R_s.'
                  : 'Gentler than Earth’s ocean tides when crossing R_s.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Honest Representation Disclosure Footer */}
      <div className="flex items-start gap-2 border-t border-[#96a1aa]/12 bg-[#0e141a]/85 px-4 py-3 text-[11px] leading-relaxed text-[#96a1aa] sm:px-6">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#62c7d6]" aria-hidden="true" />
        <span>
          <strong className="font-medium text-[#f1e9d8]/90">
            Visual Note ({stage.representationBasis}):
          </strong>{' '}
          {stage.representationNote}
        </span>
      </div>
    </div>
  );
}
