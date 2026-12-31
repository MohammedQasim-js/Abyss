'use client';

import { useEffect, useRef, useState } from 'react';
import { useRenderActivity } from '@/lib/browser/render-activity';
import type { RelativityMetrics, RelativityParams } from '@/lib/physics/relativity';

interface RelativityLabVisualProps {
  params: RelativityParams;
  metrics: RelativityMetrics;
}

export default function RelativityLabVisual({
  params,
  metrics,
}: RelativityLabVisualProps) {
  const [distantSeconds, setDistantSeconds] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  // Educational time-dilation clock: stays live under reduced motion while on screen.
  const tickerActive = useRenderActivity(rootRef);

  // Twin clock visual ticker advancing distant time at 1x and probe time at exact sqrt(1 - Rs/r)
  useEffect(() => {
    if (!tickerActive) return;
    let lastTs = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastTs) / 1000);
      lastTs = now;
      setDistantSeconds((s) => (s + dt) % 60);
    }, 100);
    return () => window.clearInterval(interval);
  }, [tickerActive]);

  const probeSeconds = (distantSeconds * metrics.timeDilationFactor) % 60;
  const maxDisplayRs = 12;
  const clampedR = Math.min(maxDisplayRs, Math.max(1.01, params.observerDistanceRs));

  // Map radial coordinate r/R_s -> horizontal SVG coordinate [120, 560]
  const mapRToX = (rRs: number) => 110 + ((rRs - 1) / (maxDisplayRs - 1)) * 450;
  // Flamm's paraboloid-inspired gravitational potential depth curve y(r)
  const mapRToY = (rRs: number) => 68 + 165 / Math.pow(Math.max(1.0, rRs), 0.78);

  const curvePath = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const r = 1.0 + (i / 50) * (maxDisplayRs - 1);
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapRToX(r).toFixed(1)} ${mapRToY(r).toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const probeX = mapRToX(clampedR);
  const probeY = mapRToY(clampedR);
  const photonX = mapRToX(1.5);
  const iscoX = mapRToX(3.0);

  return (
    <div ref={rootRef} className="space-y-4">
      {/* Spacetime Potential & Characteristic Radii Diagram */}
      <div className="rounded-[3px] border border-[#96a1aa]/15 bg-[#0b0f14] p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-[#96a1aa]">
          <span>Schwarzschild Radial Potential Profile</span>
          <span className="font-mono text-[#62c7d6] tabular-nums">
            r = {params.observerDistanceRs.toFixed(2)} R_s
          </span>
        </div>

        <svg
          viewBox="0 0 600 265"
          role="img"
          aria-label="Schwarzschild black hole spacetime curvature diagram showing Event Horizon, Photon Sphere, ISCO, and observer probe position"
          className="h-auto w-full"
        >
          {/* Event Horizon Shaded Interior */}
          <rect x="20" y="20" width="90" height="225" fill="#05080b" />
          <line x1="110" y1="20" x2="110" y2="245" stroke="#e3a64b" strokeWidth="2" />
          <text x="64" y="128" fill="#96a1aa" fontSize="10" textAnchor="middle" fontFamily="monospace">
            Event
          </text>
          <text x="64" y="142" fill="#96a1aa" fontSize="10" textAnchor="middle" fontFamily="monospace">
            Horizon
          </text>
          <text x="64" y="158" fill="#e3a64b" fontSize="10" textAnchor="middle" fontFamily="monospace">
            1.0 R_s
          </text>

          {/* Photon Sphere Marker (1.5 R_s) */}
          <line
            x1={photonX}
            y1="26"
            x2={photonX}
            y2="242"
            stroke="#e3a64b"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={photonX + 4}
            y="38"
            fill="#e3a64b"
            fontSize="10"
            fontFamily="monospace"
          >
            Photon Sphere (1.5 R_s)
          </text>

          {/* ISCO Marker (3.0 R_s) */}
          <line
            x1={iscoX}
            y1="46"
            x2={iscoX}
            y2="242"
            stroke="#62c7d6"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x={iscoX + 5} y="58" fill="#62c7d6" fontSize="10" fontFamily="monospace">
            ISCO (3.0 R_s)
          </text>

          {/* Asymptotic Flat Space Reference Line */}
          <line
            x1="110"
            y1="68"
            x2="570"
            y2="68"
            stroke="rgba(241, 233, 216,0.18)"
            strokeWidth="1"
          />
          <text x="568" y="62" fill="#96a1aa" fontSize="9.5" textAnchor="end" fontFamily="monospace">
            Flat Spacetime (r → ∞)
          </text>

          {/* Gravitational Well Curve */}
          <path
            d={curvePath}
            fill="none"
            stroke="#e3a64b"
            strokeWidth="2.5"
          />

          {/* Probe Drop Line & Marker */}
          <line
            x1={probeX}
            y1="68"
            x2={probeX}
            y2={probeY}
            stroke="rgba(98, 199, 214, 0.45)"
            strokeWidth="1.2"
          />
          <circle cx={probeX} cy={probeY} r="7" fill="#62c7d6" stroke="#f1e9d8" strokeWidth="2" />
          <text
            x={Math.min(545, probeX + 12)}
            y={Math.max(85, probeY - 6)}
            fill="#f1e9d8"
            fontSize="11"
            fontFamily="monospace"
          >
            Probe ({params.observerDistanceRs.toFixed(2)} R_s)
          </text>
        </svg>
      </div>

      {/* Twin-Clock Synchronization Readout */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-[3px] border border-[#96a1aa]/15 bg-[#151c24] p-4">
          <p className="text-xs text-[#96a1aa]">Distant Observer Clock (r → ∞)</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#f1e9d8] tabular-nums">
            {distantSeconds.toFixed(1)}
            <span className="ml-1.5 text-xs font-normal text-[#96a1aa]">s elapsed</span>
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-\[2px\] bg-[#0b0f14]">
            <div
              className="h-full bg-[#e3a64b]"
              style={{ width: `${(distantSeconds / 60) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-[3px] border border-[#62c7d6]/25 bg-[#151c24] p-4">
          <p className="text-xs text-[#96a1aa]">
            Hovering Probe Clock ({params.observerDistanceRs.toFixed(2)} R_s)
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#62c7d6] tabular-nums">
            {probeSeconds.toFixed(1)}
            <span className="ml-1.5 text-xs font-normal text-[#96a1aa]">
              s ({(metrics.timeDilationFactor * 100).toFixed(1)}% rate)
            </span>
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-\[2px\] bg-[#0b0f14]">
            <div
              className="h-full bg-[#62c7d6]"
              style={{ width: `${(probeSeconds / 60) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
