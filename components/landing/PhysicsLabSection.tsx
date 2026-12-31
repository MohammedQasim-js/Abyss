import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const SIMULATIONS = [
  'Orbital Mechanics',
  'Gravitational Lensing',
  'Relativity & Spacetime',
  'Stellar Evolution & Habitable Zones',
];

const READOUTS = [
  { label: 'Central mass', value: '1.0 M☉' },
  { label: 'Orbit radius', value: '1.0 AU' },
  { label: 'Eccentricity', value: '0.17' },
];

/**
 * Section 05 — Experiment with Science.
 * Introduces Physics Lab with a flat instrument-plate illustration showing
 * the kind of parameters a learner can manipulate.
 */
export default function PhysicsLabSection() {
  return (
    <section
      id="physics"
      aria-labelledby="physics-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#05080b] py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Instrument plate */}
          <div className="lg:col-span-7">
            <figure>
              <div className="overflow-hidden rounded-[4px] border border-[#f1e9d8]/12 bg-[#0b0f14] shadow-[var(--abyss-shadow-md)]">
                <div className="flex items-center justify-between gap-4 border-b border-[#f1e9d8]/10 px-4 py-3 font-mono text-[11px] tracking-[0.18em] uppercase sm:px-5">
                  <span className="text-[#8ad6e2]">Physics Lab · Orbital mechanics</span>
                  <span className="text-[#96a1aa]">Illustrative preview</span>
                </div>

                <div className="relative aspect-[16/10]">
                  <div
                    aria-hidden="true"
                    className="abyss-grid-lines absolute inset-0 opacity-60"
                  />
                  <svg
                    viewBox="0 0 640 400"
                    preserveAspectRatio="xMidYMid slice"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id="physics-orbit-arrow"
                        viewBox="0 0 10 10"
                        refX="6"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 8 5 L 0 9" fill="none" stroke="#62c7d6" strokeWidth="1.4" />
                      </marker>
                    </defs>

                    {/* Orbit guide rings */}
                    <g fill="none" stroke="rgba(241,233,216,0.14)" strokeWidth="1">
                      <circle cx="320" cy="205" r="60" />
                      <circle cx="320" cy="205" r="118" />
                      <circle cx="320" cy="205" r="176" />
                    </g>
                    <g fill="none" stroke="rgba(241,233,216,0.12)" strokeWidth="1">
                      <line x1="320" y1="18" x2="320" y2="382" strokeDasharray="2 9" />
                      <line x1="130" y1="205" x2="510" y2="205" strokeDasharray="2 9" />
                    </g>

                    {/* Elliptical trajectory */}
                    <ellipse
                      cx="320"
                      cy="205"
                      rx="188"
                      ry="104"
                      fill="none"
                      stroke="rgba(98,199,214,0.65)"
                      strokeWidth="1.4"
                      transform="rotate(-16 320 205)"
                    />
                    <ellipse
                      cx="320"
                      cy="205"
                      rx="130"
                      ry="72"
                      fill="none"
                      stroke="rgba(227,166,75,0.32)"
                      strokeWidth="1"
                      strokeDasharray="3 7"
                      transform="rotate(-16 320 205)"
                    />

                    {/* Central star */}
                    <circle cx="320" cy="205" r="15" fill="#e3a64b" />
                    <circle cx="320" cy="205" r="24" fill="none" stroke="rgba(227,166,75,0.4)" strokeWidth="1" />

                    {/* Orbiting body and direction arc */}
                    <path
                      d="M 496 156 A 188 104 -16 0 1 466 232"
                      fill="none"
                      stroke="#62c7d6"
                      strokeWidth="1.4"
                      markerEnd="url(#physics-orbit-arrow)"
                    />
                    <circle cx="493" cy="160" r="6" fill="#f1e9d8" />
                    <circle cx="493" cy="160" r="12" fill="none" stroke="rgba(98,199,214,0.45)" strokeWidth="1" />

                    {/* Axis annotations */}
                    <g
                      fill="rgba(201,198,184,0.78)"
                      fontFamily="var(--font-mono), monospace"
                      fontSize="11"
                      letterSpacing="1.6"
                    >
                      <text x="432" y="372" textAnchor="end">
                        ORBIT PATH
                      </text>
                      <text x="34" y="372">
                        MODEL VIEW
                      </text>
                    </g>
                  </svg>

                  <div className="absolute top-4 left-4 font-mono text-[11px] tracking-[0.18em] text-[#96a1aa] uppercase sm:top-5 sm:left-5">
                    Fig. 05.1 · Two-body orbit
                  </div>
                </div>

                <div className="grid grid-cols-3 divide-x divide-[#f1e9d8]/10 border-t border-[#f1e9d8]/10 bg-[#151c24]/60">
                  {READOUTS.map((readout) => (
                    <div key={readout.label} className="px-3 py-3.5 sm:px-5 sm:py-4">
                      <p className="font-mono text-[11px] tracking-[0.16em] text-[#96a1aa] uppercase">
                        {readout.label}
                      </p>
                      <p className="mt-1.5 font-mono text-[12px] text-[#f1e9d8] tabular-nums sm:text-[13px]">
                        {readout.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[#f1e9d8]/10 pt-2.5 font-mono text-[11px] tracking-[0.16em] text-[#96a1aa] uppercase">
                <span>Variable parameters · deterministic models</span>
                <span className="text-[#62c7d6]">Physics Lab</span>
              </figcaption>
            </figure>
          </div>

          {/* Copy */}
          <div className="lg:col-span-5">
            <p className="abyss-eyebrow">05 · Experiment with Science</p>
            <h2
              id="physics-title"
              className="abyss-hero-title mt-5 text-[clamp(2.1rem,4.8vw,4rem)] text-[#f1e9d8]"
            >
              Change a number.
              <span className="mt-1 block text-[#96a1aa]">Watch the physics answer.</span>
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
              Physics Lab turns equations into instruments. Adjust a central mass,
              a lens alignment or a probe&rsquo;s distance, and watch a
              deterministic model respond — so the relationship between a
              parameter and its consequence becomes visible.
            </p>

            <ul className="mt-8 grid gap-x-6 gap-y-0 border-t border-[#f1e9d8]/10 sm:grid-cols-2">
              {SIMULATIONS.map((simulation, index) => (
                <li
                  key={simulation}
                  className="flex items-baseline gap-3 border-b border-[#f1e9d8]/10 py-3.5 text-[14px] text-[#c9c6b8]"
                >
                  <span className="font-mono text-[11px] text-[#62c7d6] tabular-nums">
                    0{index + 1}
                  </span>
                  {simulation}
                </li>
              ))}
            </ul>

            <Link
              href="/physics-lab"
              className="group mt-8 inline-flex h-11 items-center gap-2 rounded-[3px] border border-[#f1e9d8]/20 px-5 text-sm font-medium text-[#f1e9d8] transition-colors duration-200 hover:border-[#e3a64b]/50 hover:bg-[#151c24]"
            >
              Open Physics Lab
              <ArrowUpRight
                className="h-4 w-4 text-[#e3a64b] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
