'use client';

import type { LessonIllustrationKey } from '@/lib/types';

interface LessonIllustrationProps {
  illustrationKey: LessonIllustrationKey;
  caption: string;
  basis: string;
  compact?: boolean;
}

export default function LessonIllustration({
  illustrationKey,
  caption,
  basis,
  compact = false,
}: LessonIllustrationProps) {
  const svgHeight = compact
    ? 'h-32 w-full'
    : 'h-64 w-full min-w-[560px] sm:h-72 lg:min-w-0';

  const renderDiagram = () => {
    switch (illustrationKey) {
      case 'gravity-well':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Inverse-square gravitational force diagram showing F dropping to one-quarter at double distance"
            className={svgHeight}
          >
            {/* Coordinate grid */}
            <line x1="48" y1="180" x2="444" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            <line x1="48" y1="24" x2="48" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            {/* 1/r^2 curve */}
            <path
              d="M 88 38 C 122 108, 178 148, 250 162 C 315 172, 378 176, 434 177"
              fill="none"
              stroke="#62c7d6"
              strokeWidth="2.6"
            />
            {/* r = 1 marker (F = 1.0) */}
            <line x1="96" y1="54" x2="96" y2="180" stroke="#e3a64b" strokeDasharray="3 3" strokeOpacity="0.6" />
            <circle cx="96" cy="54" r="5" fill="#e3a64b" />
            <text x="106" y="54" fill="#f1e9d8" fontSize="11" fontFamily="monospace">
              r = 1  -&gt;  F = 1.00
            </text>
            {/* r = 2 marker (F = 0.25) */}
            <line x1="196" y1="149" x2="196" y2="180" stroke="#e3a64b" strokeDasharray="3 3" strokeOpacity="0.6" />
            <circle cx="196" cy="149" r="5" fill="#e3a64b" />
            <text x="206" y="144" fill="#f1e9d8" fontSize="11" fontFamily="monospace">
              r = 2  -&gt;  F = 1/4
            </text>
            {/* r = 3 marker (F = 1/9) */}
            <circle cx="296" cy="167" r="4.5" fill="#62c7d6" />
            <text x="304" y="162" fill="#96a1aa" fontSize="10.5" fontFamily="monospace">
              r = 3  -&gt;  F = 1/9
            </text>
            <text x="58" y="34" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Force (F)
            </text>
            <text x="348" y="200" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Distance (r)
            </text>
          </svg>
        );

      case 'orbital-ellipse':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Elliptical orbit schematic with central star at one focus and periapsis and apoapsis labeled"
            className={svgHeight}
          >
            <defs>
              <radialGradient id="orbLessonStar" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE8B5" />
                <stop offset="55%" stopColor="#e3a64b" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#090d12" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Equal-area sweep wedges */}
            <path d="M 308 110 L 388 86 A 150 76 0 0 1 388 134 Z" fill="rgba(98, 199, 214,0.16)" />
            <path d="M 308 110 L 106 86 A 150 76 0 0 0 106 134 Z" fill="rgba(227, 166, 75,0.16)" />
            {/* Ellipse */}
            <ellipse
              cx="244"
              cy="110"
              rx="150"
              ry="76"
              fill="none"
              stroke="#e3a64b"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            <line x1="94" y1="110" x2="394" y2="110" stroke="rgba(241, 233, 216,0.18)" />
            {/* Star at right focus */}
            <circle cx="308" cy="110" r="28" fill="url(#orbLessonStar)" />
            <circle cx="308" cy="110" r="9" fill="#FFE8B5" />
            {/* Orbiter near periapsis */}
            <circle cx="394" cy="110" r="6" fill="#f1e9d8" stroke="#62c7d6" strokeWidth="2" />
            <text x="352" y="198" fill="#62c7d6" fontSize="10.5" fontFamily="monospace">
              Periapsis (fastest)
            </text>
            <text x="48" y="198" fill="#e3a64b" fontSize="10.5" fontFamily="monospace">
              Apoapsis (slowest)
            </text>
            <text x="192" y="28" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Equal areas swept in equal time
            </text>
          </svg>
        );

      case 'stellar-lifecycle':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Schematic Hertzsprung-Russell diagram showing the main sequence from hot blue O stars to cool red M dwarfs"
            className={svgHeight}
          >
            <line x1="56" y1="180" x2="438" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            <line x1="56" y1="22" x2="56" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            {/* Main sequence diagonal band */}
            <path
              d="M 96 40 C 172 78, 286 120, 404 166"
              fill="none"
              stroke="url(#hrGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeOpacity="0.35"
            />
            <defs>
              <linearGradient id="hrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#62c7d6" />
                <stop offset="50%" stopColor="#FFE8B5" />
                <stop offset="100%" stopColor="#FB7185" />
              </linearGradient>
            </defs>
            {/* Representative stars */}
            <circle cx="102" cy="44" r="9" fill="#62c7d6" />
            <text x="118" y="47" fill="#62c7d6" fontSize="10" fontFamily="monospace">
              Class O (~15+ M☉ · ~10 Myr)
            </text>
            <circle cx="248" cy="108" r="6.5" fill="#FFE8B5" />
            <text x="262" y="106" fill="#f1e9d8" fontSize="10" fontFamily="monospace">
              Sun · Class G (1 M☉ · 10 Gyr)
            </text>
            <circle cx="394" cy="162" r="4.5" fill="#FB7185" />
            <text x="296" y="166" fill="#FB7185" fontSize="10" fontFamily="monospace">
              Class M (&gt;1 Tyr)
            </text>
            {/* Red giants & White dwarfs zones */}
            <ellipse cx="356" cy="58" rx="46" ry="18" fill="rgba(227, 166, 75,0.16)" stroke="#e3a64b" strokeOpacity="0.45" />
            <text x="325" y="61" fill="#e3a64b" fontSize="9.5" fontFamily="monospace">
              Red Giants
            </text>
            <ellipse cx="144" cy="156" rx="44" ry="13" fill="rgba(227, 166, 75,0.14)" stroke="#e3a64b" strokeOpacity="0.45" />
            <text x="110" y="159" fill="#e3a64b" fontSize="9.5" fontFamily="monospace">
              White Dwarfs
            </text>
            <text x="64" y="198" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
              Hot (O, B)  &lt;--- Surface Temperature ---&gt;  Cool (K, M)
            </text>
          </svg>
        );

      case 'galaxy-rotation':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Flat observed galaxy rotation curve compared with declining curve expected from luminous matter alone"
            className={svgHeight}
          >
            <line x1="54" y1="180" x2="440" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            <line x1="54" y1="24" x2="54" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            {/* Observed flat rotation curve */}
            <path
              d="M 54 176 C 84 96, 122 68, 174 66 L 430 64"
              fill="none"
              stroke="#62c7d6"
              strokeWidth="2.8"
            />
            {/* Expected Keplerian curve from visible stars only */}
            <path
              d="M 54 176 C 84 98, 122 76, 162 84 C 228 106, 316 138, 430 156"
              fill="none"
              stroke="#e3a64b"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <text x="200" y="54" fill="#62c7d6" fontSize="10.5" fontFamily="monospace">
              Observed Rotation Curve (Stars + Dark Matter Halo)
            </text>
            <text x="218" y="142" fill="#e3a64b" fontSize="10" fontFamily="monospace">
              Expected from Visible Disk Alone
            </text>
            <text x="62" y="34" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Orbital Speed v(r)
            </text>
            <text x="318" y="200" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Distance from Galactic Center
            </text>
          </svg>
        );

      case 'exoplanet-transit':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Exoplanet transit light curve showing periodic brightness dip as a planet crosses its host star"
            className={svgHeight}
          >
            {/* Star & silhouette */}
            <circle cx="240" cy="54" r="28" fill="#e3a64b" fillOpacity="0.88" />
            <circle cx="248" cy="58" r="7.5" fill="#090d12" stroke="#62c7d6" strokeWidth="1.5" />
            {/* Light curve axes */}
            <line x1="54" y1="184" x2="436" y2="184" stroke="rgba(241, 233, 216,0.28)" />
            <line x1="54" y1="100" x2="54" y2="184" stroke="rgba(241, 233, 216,0.28)" />
            {/* Transit dip */}
            <path
              d="M 64 116 L 170 116 L 194 160 L 286 160 L 310 116 L 426 116"
              fill="none"
              stroke="#62c7d6"
              strokeWidth="2.6"
            />
            {/* Depth annotation */}
            <line x1="336" y1="116" x2="336" y2="160" stroke="#e3a64b" strokeDasharray="3 3" />
            <text x="344" y="142" fill="#e3a64b" fontSize="10.5" fontFamily="monospace">
              ΔF = (Rp/R*)²
            </text>
            <text x="62" y="108" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
              100% Starlight
            </text>
            <text x="198" y="202" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Transit Duration (Time)
            </text>
          </svg>
        );

      case 'lensing-optics':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Gravitational lensing optical bench showing background light rays bending around a foreground galaxy"
            className={svgHeight}
          >
            <defs>
              <radialGradient id="lensLessonWell" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e3a64b" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#e3a64b" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#090d12" stopOpacity="0" />
              </radialGradient>
            </defs>
            <line x1="48" y1="110" x2="432" y2="110" stroke="rgba(241, 233, 216,0.16)" strokeDasharray="3 4" />
            <circle cx="240" cy="110" r="52" fill="url(#lensLessonWell)" />
            <circle cx="240" cy="110" r="32" fill="none" stroke="#e3a64b" strokeOpacity="0.5" strokeDasharray="3 3" />
            <path d="M 52 96 Q 240 36 428 110" fill="none" stroke="#62c7d6" strokeWidth="2.4" />
            <path d="M 52 96 Q 240 170 428 110" fill="none" stroke="#e3a64b" strokeWidth="2.2" />
            <circle cx="52" cy="96" r="6" fill="#62c7d6" />
            <circle cx="240" cy="110" r="9" fill="#f1e9d8" />
            <circle cx="428" cy="110" r="6.5" fill="#151c24" stroke="#62c7d6" strokeWidth="2" />
            <text x="24" y="198" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Source Galaxy
            </text>
            <text x="190" y="198" fill="#e3a64b" fontSize="10" fontFamily="monospace">
              Foreground Lens (θ_E)
            </text>
            <text x="380" y="198" fill="#62c7d6" fontSize="10" fontFamily="monospace">
              Observer
            </text>
          </svg>
        );

      case 'black-hole-anatomy':
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Radial anatomy of a Schwarzschild black hole showing Event Horizon, Photon Sphere, Shadow, and ISCO"
            className={svgHeight}
          >
            {/* ISCO 3.0 R_s */}
            <circle cx="170" cy="110" r="88" fill="none" stroke="#62c7d6" strokeOpacity="0.55" strokeDasharray="5 4" />
            {/* Apparent shadow 2.6 R_s */}
            <circle cx="170" cy="110" r="68" fill="none" stroke="#e3a64b" strokeOpacity="0.55" strokeDasharray="3 3" />
            {/* Photon sphere 1.5 R_s */}
            <circle cx="170" cy="110" r="44" fill="none" stroke="#e3a64b" strokeOpacity="0.75" />
            {/* Event horizon 1.0 R_s */}
            <circle cx="170" cy="110" r="28" fill="#04070a" stroke="#FB7185" strokeWidth="2" />
            {/* Callout labels */}
            <line x1="198" y1="110" x2="292" y2="110" stroke="#FB7185" strokeOpacity="0.6" />
            <text x="298" y="114" fill="#FB7185" fontSize="10.5" fontFamily="monospace">
              1.0 R_s · Event Horizon
            </text>
            <line x1="210" y1="90" x2="292" y2="76" stroke="#e3a64b" strokeOpacity="0.6" />
            <text x="298" y="80" fill="#e3a64b" fontSize="10.5" fontFamily="monospace">
              1.5 R_s · Photon Sphere
            </text>
            <line x1="230" y1="142" x2="292" y2="148" stroke="#e3a64b" strokeOpacity="0.6" />
            <text x="298" y="152" fill="#e3a64b" fontSize="10.5" fontFamily="monospace">
              2.6 R_s · Shadow Radius
            </text>
            <line x1="242" y1="60" x2="292" y2="42" stroke="#62c7d6" strokeOpacity="0.6" />
            <text x="298" y="46" fill="#62c7d6" fontSize="10.5" fontFamily="monospace">
              3.0 R_s · ISCO (Matter)
            </text>
          </svg>
        );

      case 'spacetime-dilation':
      default:
        return (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label="Gravitational time dilation curve showing clock rate d-tau over dt dropping toward zero at the event horizon"
            className={svgHeight}
          >
            <line x1="56" y1="180" x2="438" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            <line x1="56" y1="24" x2="56" y2="180" stroke="rgba(241, 233, 216,0.28)" />
            {/* Asymptote dτ/dt = 1 */}
            <line x1="56" y1="42" x2="436" y2="42" stroke="rgba(241, 233, 216,0.2)" strokeDasharray="4 4" />
            {/* Horizon line at r = 1 R_s */}
            <line x1="94" y1="24" x2="94" y2="180" stroke="#FB7185" strokeDasharray="4 3" strokeOpacity="0.7" />
            {/* sqrt(1 - 1/r) curve */}
            <path
              d="M 94 180 C 102 126, 128 96, 166 80 C 228 58, 326 49, 434 46"
              fill="none"
              stroke="#62c7d6"
              strokeWidth="2.8"
            />
            <circle cx="166" cy="80" r="5" fill="#e3a64b" />
            <text x="176" y="84" fill="#e3a64b" fontSize="10.5" fontFamily="monospace">
              r = 2 R_s  -&gt;  0.707× clock rate
            </text>
            <text x="100" y="168" fill="#FB7185" fontSize="10" fontFamily="monospace">
              r = 1 R_s (Horizon)
            </text>
            <text x="64" y="36" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              dτ/dt = 1.00
            </text>
            <text x="312" y="200" fill="#96a1aa" fontSize="10" fontFamily="monospace">
              Distance from Black Hole (r / R_s)
            </text>
          </svg>
        );
    }
  };

  return (
    <figure className="abyss-card abyss-border-glow overflow-hidden rounded-[4px]">
      <div
        className={
          compact
            ? 'bg-[radial-gradient(80%_90%_at_50%_0%,rgba(227,_166,_75,0.10),transparent_70%)] p-2'
            : 'overflow-x-auto overscroll-x-contain bg-[radial-gradient(70%_80%_at_50%_0%,rgba(227,_166,_75,0.12),transparent_70%)] p-4'
        }
      >
        {renderDiagram()}
      </div>
      {!compact && (
        <figcaption className="flex flex-col gap-2 border-t border-[#96a1aa]/12 bg-[#0f151b]/60 px-4 py-3.5 text-sm leading-relaxed text-[#96a1aa] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:gap-y-1.5">
          <span className="min-w-0 sm:flex-1">{caption}</span>
          <span className="shrink-0 font-mono text-xs text-[#8ad6e2]">
            {basis}
          </span>
          <span className="w-full font-mono text-[10px] tracking-[0.08em] text-[#808c96] uppercase lg:hidden">
            Swipe diagram to pan
          </span>
        </figcaption>
      )}
    </figure>
  );
}
