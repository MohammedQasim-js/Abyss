'use client';

import type { StellarMetrics, StellarParams } from '@/lib/physics/stellar';

interface StellarLabVisualProps {
  params: StellarParams;
  metrics: StellarMetrics;
}

export default function StellarLabVisual({ params, metrics }: StellarLabVisualProps) {
  // Logarithmic distance axis for Habitable Zone visualization (0.005 AU to 40 AU)
  const minLog = Math.log10(0.005);
  const maxLog = Math.log10(40);
  const mapAuToPct = (au: number) => {
    const clamped = Math.min(40, Math.max(0.005, au));
    return ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 100;
  };

  const hzStartPct = mapAuToPct(metrics.habitableZoneInnerAu);
  const hzEndPct = mapAuToPct(metrics.habitableZoneOuterAu);
  const planetPct = mapAuToPct(params.planetDistanceAu);

  // H-R Diagram coordinate mapping: X inverted temperature (log T: 4.55 left -> 3.35 right), Y log L (-4 bottom -> +5 top)
  const mapTempToX = (tempK: number) => {
    const logT = Math.log10(Math.min(40000, Math.max(2200, tempK)));
    return 56 + ((4.6 - logT) / (4.6 - 3.34)) * 500;
  };
  const mapLumToY = (lumSolar: number) => {
    const logL = Math.log10(Math.min(200000, Math.max(0.0001, lumSolar)));
    return 200 - ((logL - -4) / 9.4) * 170;
  };

  const starX = mapTempToX(metrics.effectiveTempK);
  const starY = mapLumToY(metrics.luminositySolar);

  // Reference main-sequence locus points
  const referenceStars = [
    { label: 'TRAPPIST-1', t: 2566, l: 0.00055 },
    { label: 'Sun (G2V)', t: 5778, l: 1.0 },
    { label: 'Sirius A', t: 9940, l: 25.4 },
    { label: 'Spica (B1)', t: 22400, l: 12100 },
  ];

  return (
    <div className="space-y-4">
      {/* Main-Sequence Hertzsprung-Russell Diagram */}
      <div className="rounded-[3px] border border-[#96a1aa]/15 bg-[#0b0f14] p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-[#96a1aa]">
          <span>Hertzsprung–Russell Main-Sequence Locus</span>
          <span className="font-mono text-[#f1e9d8]">
            Class {metrics.spectralClass} · {Math.round(metrics.effectiveTempK).toLocaleString()} K
          </span>
        </div>

        <svg
          viewBox="0 0 600 230"
          role="img"
          aria-label="Hertzsprung-Russell diagram plotting star luminosity versus effective surface temperature"
          className="h-auto w-full"
        >
          {/* Grid lines */}
          {[0.001, 1, 1000].map((l) => {
            const y = mapLumToY(l);
            return (
              <g key={l}>
                <line x1="56" y1={y} x2="560" y2={y} stroke="rgba(241, 233, 216,0.1)" />
                <text x="48" y={y + 3} fill="#96a1aa" fontSize="9.5" textAnchor="end" fontFamily="monospace">
                  {l === 1 ? '1 L☉' : l < 1 ? '10⁻³' : '10³'}
                </text>
              </g>
            );
          })}

          {[30000, 10000, 6000, 3000].map((t) => {
            const x = mapTempToX(t);
            return (
              <g key={t}>
                <line x1={x} y1="22" x2={x} y2="202" stroke="rgba(241, 233, 216,0.1)" />
                <text x={x} y="218" fill="#96a1aa" fontSize="9.5" textAnchor="middle" fontFamily="monospace">
                  {t / 1000}k K
                </text>
              </g>
            );
          })}

          {/* Diagonal Main-Sequence Band */}
          <path
            d={`M ${mapTempToX(35000)} ${mapLumToY(120000)} Q ${mapTempToX(8000)} ${mapLumToY(12)} ${mapTempToX(2500)} ${mapLumToY(0.0005)}`}
            fill="none"
            stroke="rgba(227, 166, 75, 0.25)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Reference Stars */}
          {referenceStars.map((rs) => {
            const rx = mapTempToX(rs.t);
            const ry = mapLumToY(rs.l);
            return (
              <g key={rs.label}>
                <circle cx={rx} cy={ry} r="3" fill="#96a1aa" />
                <text x={rx + 7} y={ry + 3} fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
                  {rs.label}
                </text>
              </g>
            );
          })}

          {/* Simulated Star Marker */}
          <circle
            cx={starX}
            cy={starY}
            r="14"
            fill={metrics.starColorHex}
            opacity="0.22"
          />
          <circle
            cx={starX}
            cy={starY}
            r="6.5"
            fill={metrics.starColorHex}
            stroke="#f1e9d8"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Logarithmic Circumstellar Habitable Zone Strip */}
      <div className="rounded-[3px] border border-[#96a1aa]/15 bg-[#151c24] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#f1e9d8]">
            Circumstellar Habitable Zone (Log Scale, AU)
          </span>
          <span className="font-mono text-[#62c7d6] tabular-nums">
            {metrics.habitableZoneInnerAu.toFixed(3)} – {metrics.habitableZoneOuterAu.toFixed(3)} AU
          </span>
        </div>

        <div className="relative mt-4 h-9 w-full overflow-hidden rounded-[3px] border border-[#96a1aa]/15 bg-[#0b0f14]">
          {/* Too Hot inner zone tint */}
          <div
            className="absolute top-0 bottom-0 left-0 bg-[#D9644A]/20"
            style={{ width: `${hzStartPct}%` }}
          />
          {/* Habitable Zone band */}
          <div
            className="absolute top-0 bottom-0 border-x border-[#62c7d6]/70 bg-[#62c7d6]/25"
            style={{
              left: `${hzStartPct}%`,
              width: `${Math.max(2, hzEndPct - hzStartPct)}%`,
            }}
          />
          {/* Planet orbital position marker */}
          <div
            className="absolute top-1 bottom-1 w-1 rounded-full bg-[#f1e9d8] shadow"
            style={{ left: `calc(${planetPct}% - 2px)` }}
            title={`Test planet at ${params.planetDistanceAu.toFixed(3)} AU`}
          />
        </div>

        <div className="mt-2 flex justify-between font-mono text-[10px] text-[#96a1aa] tabular-nums">
          <span>0.01 AU</span>
          <span>0.1 AU</span>
          <span>1.0 AU</span>
          <span>10 AU</span>
          <span>40 AU</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#96a1aa]/12 pt-2.5 text-xs">
          <span className="text-[#96a1aa]">
            Test Planet at{' '}
            <strong className="font-mono text-[#f1e9d8] tabular-nums">
              {params.planetDistanceAu.toFixed(3)} AU
            </strong>
          </span>
          <span
            className={`font-medium ${
              metrics.planetZoneStatus === 'Conservative Habitable Zone'
                ? 'text-[#62c7d6]'
                : metrics.planetZoneStatus.startsWith('Too Hot')
                  ? 'text-[#e3a64b]'
                  : 'text-[#e3a64b]'
            }`}
          >
            {metrics.planetZoneStatus}
          </span>
        </div>
      </div>
    </div>
  );
}
