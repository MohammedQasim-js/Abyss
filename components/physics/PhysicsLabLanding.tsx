'use client';

import * as React from 'react';
import {
  ArrowDown,
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Orbit,
  Play,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Telescope,
} from 'lucide-react';
import {
  PHYSICS_LAB_MODULES,
  type PhysicsLabModuleMeta,
} from '@/lib/physics/lab-modules';
import type { PhysicsLabId } from '@/lib/types';
import {
  Magnetic,
  Reveal,
  Stagger,
  StaggerItem,
} from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

interface PhysicsLabLandingProps {
  onLaunchSimulation: (labId: PhysicsLabId) => void;
}

const DIFFICULTY_META: Record<
  PhysicsLabModuleMeta['difficulty'],
  {
    text: string;
    dot: string;
    chip: string;
    border: string;
    level: number;
  }
> = {
  Foundations: {
    text: 'text-[#62c7d6]',
    dot: 'bg-[#62c7d6]',
    chip: 'bg-[#62c7d6]/10',
    border: 'border-[#62c7d6]/35',
    level: 1,
  },
  Intermediate: {
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
    chip: 'bg-[#e3a64b]/10',
    border: 'border-[#e3a64b]/35',
    level: 2,
  },
  Astrophysics: {
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
    chip: 'bg-[#e3a64b]/10',
    border: 'border-[#e3a64b]/35',
    level: 3,
  },
};

const MODULE_FORMULAS: Record<PhysicsLabId, string> = {
  orbital: 'F = GMm/r² · ε = v²/2 − μ/r',
  lensing: 'θ_E ∝ √M · β = θ − θ_E²/θ',
  relativity: 'R_s = 2GM/c² · dτ/dt = √(1 − R_s/r)',
  stellar: 'L ∝ M³·⁵ · T_eq = [L(1−A)/(16πσd²)]^¼',
};

const MODULE_MODEL_TAGS: Record<PhysicsLabId, string> = {
  orbital: 'Velocity-Verlet two-body integrator',
  lensing: 'Weak-field point-mass ray solver',
  relativity: 'Schwarzschild analytical metric',
  stellar: 'Zero-age main-sequence scaling laws',
};

function DifficultyMeter({
  difficulty,
  className,
}: {
  difficulty: PhysicsLabModuleMeta['difficulty'];
  className?: string;
}) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      aria-label={`Difficulty: ${difficulty}`}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn(
              'w-1 rounded-full transition-colors',
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3',
              step <= meta.level ? meta.dot : 'bg-[#96a1aa]/20'
            )}
          />
        ))}
      </span>
      <span className={cn('font-mono text-[11px] font-medium tracking-[0.06em]', meta.text)}>
        {difficulty}
      </span>
    </span>
  );
}

function ModuleSchematicPreview({ id }: { id: PhysicsLabId }) {
  const frameClass =
    'h-44 w-full rounded-[6px] border border-[#96a1aa]/12 bg-[#080c11] shadow-[inset_0_0_44px_rgba(227,_166,_75,0.16)]';

  if (id === 'orbital') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        <defs>
          <radialGradient id="orbStarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE3A3" stopOpacity="1" />
            <stop offset="45%" stopColor="#e3a64b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#e3a64b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="18" y1="80" x2="342" y2="80" stroke="rgba(241, 233, 216,0.1)" strokeDasharray="3 3" />
        <line x1="216" y1="10" x2="216" y2="142" stroke="rgba(241, 233, 216,0.1)" strokeDasharray="3 3" />
        <ellipse
          cx="176"
          cy="80"
          rx="116"
          ry="54"
          fill="none"
          stroke="rgba(227, 166, 75,0.45)"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <path d="M 292 80 A 116 54 0 0 0 112 32" fill="none" stroke="#62c7d6" strokeWidth="2.4" />
        <circle cx="216" cy="80" r="25" fill="url(#orbStarGlow)" />
        <circle cx="216" cy="80" r="8" fill="#FFE3A3" />
        <line x1="112" y1="32" x2="155" y2="51" stroke="#e3a64b" strokeWidth="1.8" />
        <line x1="112" y1="32" x2="68" y2="48" stroke="#62c7d6" strokeWidth="2" />
        <circle cx="112" cy="32" r="5" fill="#f1e9d8" stroke="#62c7d6" strokeWidth="1.8" />
        <text x="22" y="146" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
          v tangent · Fg inward · ε = v²/2 − μ/r
        </text>
        <text x="290" y="22" fill="#62c7d6" fontSize="9.5" fontFamily="monospace">
          r(t)
        </text>
      </svg>
    );
  }

  if (id === 'lensing') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        <defs>
          <radialGradient id="lensWellGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e3a64b" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#e3a64b" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#090d12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="30" y1="80" x2="330" y2="80" stroke="rgba(241, 233, 216,0.12)" strokeDasharray="3 3" />
        <circle cx="180" cy="80" r="46" fill="url(#lensWellGlow)" />
        <circle
          cx="180"
          cy="80"
          r="28"
          fill="none"
          stroke="rgba(227, 166, 75,0.45)"
          strokeDasharray="3 3"
        />
        <path d="M 30 34 Q 180 44 330 56" fill="none" stroke="rgba(227, 166, 75,0.28)" strokeWidth="1.2" />
        <path d="M 30 126 Q 180 116 330 104" fill="none" stroke="rgba(227, 166, 75,0.28)" strokeWidth="1.2" />
        <path d="M 30 60 Q 180 28 330 80" fill="none" stroke="#62c7d6" strokeWidth="2.2" />
        <path d="M 30 60 Q 180 120 330 80" fill="none" stroke="#e3a64b" strokeWidth="1.9" />
        <circle cx="180" cy="80" r="7" fill="#f1e9d8" />
        <circle cx="30" cy="60" r="4.5" fill="#62c7d6" />
        <circle cx="330" cy="80" r="5.5" fill="#151c24" stroke="#62c7d6" strokeWidth="1.8" />
        <text x="20" y="146" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
          θ_E ∝ √M · β = θ − θ_E²/θ · Einstein Ring
        </text>
      </svg>
    );
  }

  if (id === 'relativity') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        <defs>
          <radialGradient id="relHorizonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="1" />
            <stop offset="58%" stopColor="#000000" stopOpacity="1" />
            <stop offset="72%" stopColor="#e3a64b" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#080c11" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[28, 48, 68].map((r) => (
          <circle
            key={r}
            cx="180"
            cy="80"
            r={r}
            fill="none"
            stroke="rgba(241, 233, 216,0.12)"
            strokeDasharray="3 4"
          />
        ))}
        <circle cx="180" cy="80" r="72" fill="url(#relHorizonGlow)" />
        <circle cx="180" cy="80" r="20" fill="#05080b" stroke="#e3a64b" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle cx="180" cy="80" r="32" fill="none" stroke="#e3a64b" strokeOpacity="0.4" strokeDasharray="2 3" />
        <circle cx="215" cy="80" r="4.5" fill="#62c7d6" />
        <line x1="180" y1="80" x2="215" y2="80" stroke="#62c7d6" strokeWidth="1.2" strokeDasharray="2 2" />
        <text x="20" y="146" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
          R_s = 2GM/c² · R_photon = 1.5 R_s · ISCO = 3 R_s
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
      <defs>
        <radialGradient id="stellarGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE3A3" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#e3a64b" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#080c11" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="112" cy="80" r="58" fill="url(#stellarGlow)" />
      <circle cx="112" cy="80" r="15" fill="#FFE3A3" />
      <ellipse
        cx="112"
        cy="80"
        rx="128"
        ry="38"
        fill="none"
        stroke="rgba(98, 199, 214,0.32)"
        strokeDasharray="4 4"
      />
      <ellipse
        cx="112"
        cy="80"
        rx="162"
        ry="48"
        fill="none"
        stroke="rgba(98, 199, 214,0.16)"
        strokeDasharray="3 5"
      />
      <circle cx="240" cy="80" r="5.5" fill="#62c7d6" stroke="#f1e9d8" strokeWidth="1.4" />
      <line x1="112" y1="80" x2="240" y2="80" stroke="#62c7d6" strokeOpacity="0.4" strokeDasharray="2 2" />
      <text x="20" y="146" fill="#96a1aa" fontSize="9.5" fontFamily="monospace">
        L ∝ M³·⁵ · Habitable zone ∝ √L
      </text>
    </svg>
  );
}

function SimulationModuleCard({
  mod,
  index,
  onLaunch,
}: {
  mod: PhysicsLabModuleMeta;
  index: number;
  onLaunch: (id: PhysicsLabId) => void;
}) {
  const difficulty = DIFFICULTY_META[mod.difficulty];
  const isWide = mod.featured;

  return (
    <article
      data-testid={`physics-module-card-${mod.id}`}
      className={cn(
        'abyss-card abyss-card-hover group relative isolate flex h-full flex-col overflow-hidden rounded-[4px]',
        isWide && 'lg:grid lg:grid-cols-12 lg:items-stretch'
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-20 -z-10 h-64 w-64 rounded-full bg-[#e3a64b]/16 blur-[95px] transition-opacity duration-500 group-hover:bg-[#e3a64b]/26"
      />

      {isWide && (
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden border-b border-[#96a1aa]/12 bg-[#0a0f14]/80 p-5 sm:p-6 lg:col-span-5 lg:border-r lg:border-b-0">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-60"
          />
          <div className="relative flex items-center justify-between gap-2">
            <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#e3a64b] uppercase">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Featured Experiment
            </span>
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#96a1aa]/70 tabular-nums">
              LAB 0{index + 1}
            </span>
          </div>

          <div className="relative">
            <ModuleSchematicPreview id={mod.id} />
          </div>

          <div className="relative space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <DifficultyMeter difficulty={mod.difficulty} />
              <span className="text-[#96a1aa]">{MODULE_MODEL_TAGS[mod.id]}</span>
            </div>
            <p className="font-mono text-[11px] text-[#62c7d6]/90">{MODULE_FORMULAS[mod.id]}</p>
          </div>
        </div>
      )}

      <div
        className={cn(
          'relative flex flex-1 flex-col justify-between p-6 sm:p-7',
          isWide && 'lg:col-span-7'
        )}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {isWide ? (
              <span className={cn('inline-flex items-center gap-1.5 font-mono text-[11px]', difficulty.text)}>
                <span className={cn('h-1.5 w-1.5 rounded-full', difficulty.dot)} aria-hidden="true" />
                {mod.difficulty} · Interactive Simulation
              </span>
            ) : (
              <DifficultyMeter difficulty={mod.difficulty} />
            )}
            <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[11px] text-[#96a1aa]">
              {mod.durationLabel}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border',
                  difficulty.chip,
                  difficulty.border,
                  difficulty.text
                )}
                aria-hidden="true"
              >
                {mod.id === 'orbital' && <Orbit className="h-4 w-4" />}
                {mod.id === 'lensing' && <Telescope className="h-4 w-4" />}
                {mod.id === 'relativity' && <Atom className="h-4 w-4" />}
                {mod.id === 'stellar' && <Sparkles className="h-4 w-4" />}
              </span>
              <h3 className="font-display text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#f1e9d8] transition-colors group-hover:text-[#e4d3b4]">
                {mod.title}
              </h3>
            </div>
            <p className={cn('mt-2 text-xs font-medium', difficulty.text)}>{mod.subtitle}</p>
          </div>

          {!isWide && (
            <div className="overflow-hidden rounded-[6px]">
              <ModuleSchematicPreview id={mod.id} />
            </div>
          )}

          <div className="rounded-[6px] border border-white/8 bg-[#0e141a]/55 p-4">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#8ad6e2] uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              What you will learn
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#c9c6b8]">{mod.teaches}</p>
          </div>

          <ul className="space-y-1.5 border-t border-[#96a1aa]/12 pt-3 text-xs text-[#f1e9d8]/85">
            {mod.keyConcepts.map((concept) => (
              <li key={concept} className="flex items-start gap-2">
                <CheckCircle2
                  className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', difficulty.text)}
                  aria-hidden="true"
                />
                <span>{concept}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#96a1aa]/12 pt-4">
          <div className="max-w-[280px] space-y-1">
            <p className="text-[11px] leading-snug text-[#96a1aa]/90">{mod.modelSummary}</p>
            <p className="font-mono text-[10px] text-[#96a1aa]/65">
              {MODULE_FORMULAS[mod.id]}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onLaunch(mod.id)}
            aria-label={`Launch ${mod.title} simulation`}
            className="abyss-liquid inline-flex h-11 shrink-0 items-center gap-2 rounded-[4px] px-4 text-xs font-semibold whitespace-nowrap text-[#f1e9d8] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Launch Simulation</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}

type ModuleFilter = 'all' | PhysicsLabModuleMeta['difficulty'];

export default function PhysicsLabLanding({
  onLaunchSimulation,
}: PhysicsLabLandingProps) {
  const [activeFilter, setActiveFilter] = React.useState<ModuleFilter>('all');

  const leadModule = PHYSICS_LAB_MODULES.find((m) => m.featured) ?? PHYSICS_LAB_MODULES[0];
  const guidedModules = PHYSICS_LAB_MODULES.filter((m) => m.durationLabel.includes('Guided Experiment'));

  const filterOptions = React.useMemo(() => {
    const difficulties: PhysicsLabModuleMeta['difficulty'][] = [];
    for (const mod of PHYSICS_LAB_MODULES) {
      if (!difficulties.includes(mod.difficulty)) difficulties.push(mod.difficulty);
    }
    return [
      { value: 'all' as ModuleFilter, label: 'All Instruments', count: PHYSICS_LAB_MODULES.length },
      ...difficulties.map((difficulty) => ({
        value: difficulty as ModuleFilter,
        label: difficulty,
        count: PHYSICS_LAB_MODULES.filter((m) => m.difficulty === difficulty).length,
      })),
    ];
  }, []);

  const filteredModules = React.useMemo(
    () =>
      activeFilter === 'all'
        ? PHYSICS_LAB_MODULES
        : PHYSICS_LAB_MODULES.filter((m) => m.difficulty === activeFilter),
    [activeFilter]
  );

  return (
    <div className="mx-auto max-w-[1360px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Cinematic Lab Hero */}
      <header className="abyss-border-glow relative isolate overflow-hidden rounded-[4px] bg-[#070b0f] shadow-[0_50px_120px_-50px_rgba(5,_8,_11,0.95)]">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute top-1/4 -left-24 -z-10 h-72 w-72 rounded-full bg-[#e3a64b]/30 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#62c7d6]/12 blur-[100px]"
        />

        {/* Decorative orbital schematic behind hero content */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute top-1/2 -right-40 -z-10 hidden h-[620px] w-[620px] -translate-y-1/2 opacity-50 lg:block"
        >
          <circle cx="300" cy="300" r="260" fill="none" stroke="rgba(241, 233, 216,0.1)" strokeDasharray="4 8" />
          <circle cx="300" cy="300" r="190" fill="none" stroke="rgba(227, 166, 75,0.18)" strokeDasharray="2 6" />
          <circle
            cx="300"
            cy="300"
            r="118"
            fill="none"
            stroke="rgba(98, 199, 214,0.22)"
            className="abyss-instrument-spin"
            style={{ transformOrigin: '300px 300px' }}
            strokeDasharray="70 14 8 18"
          />
          <circle cx="300" cy="300" r="3.5" fill="#e3a64b" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-14 lg:py-16">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#8ad6e2] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62c7d6] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#62c7d6]" />
                </span>
                Deterministic Astrophysics Simulation Suite
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="abyss-hero-title mt-7 text-[clamp(2.7rem,6.2vw,5rem)] text-[#f1e9d8]">
                Physics
                <span className="abyss-gradient-text mt-1 block pb-2">Lab.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#b8b4a6] sm:text-base">
                Experiment directly with the equations that govern planetary orbits, curved
                light paths, spacetime dilation, and stellar evolution. Every trajectory and
                readout is computed deterministically in code with explicit units and clear
                physical assumptions.
              </p>
            </Reveal>

            <Reveal delay={0.24} className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={() => onLaunchSimulation(leadModule.id)}
                  className="abyss-liquid group inline-flex h-12 items-center justify-center gap-2.5 rounded-[4px] px-6 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Atom className="h-4 w-4" aria-hidden="true" />
                  <span>Launch {leadModule.title}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </Magnetic>

              <a
                href="#lab-catalogue"
                className="abyss-glass inline-flex h-12 items-center gap-2.5 rounded-[4px] px-5 text-xs font-medium text-[#e4d3b4] transition-colors hover:text-[#f1e9d8]"
              >
                <Compass className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                <span>Browse {PHYSICS_LAB_MODULES.length} Instruments</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#96a1aa]" aria-hidden="true" />
              </a>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-[6px] border border-white/10 bg-white/[0.07] shadow-[0_20px_50px_-30px_rgba(5,_8,_11,0.9)] backdrop-blur-md sm:grid-cols-3">
                <div className="bg-[#0a0f14]/72 px-5 py-4">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#62c7d6]">01</p>
                  <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#f1e9d8]">
                    <Orbit className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
                    {PHYSICS_LAB_MODULES.length} Interactive Instruments
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#96a1aa]">
                    Orbital, lensing, relativity &amp; stellar labs
                  </p>
                </div>
                <div className="bg-[#0a0f14]/72 px-5 py-4">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#62c7d6]">02</p>
                  <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#f1e9d8]">
                    <FlaskConical className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                    {guidedModules.length} Guided Experiment Sets
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#96a1aa]">
                    Step-by-step presets with observation prompts
                  </p>
                </div>
                <div className="bg-[#0a0f14]/72 px-5 py-4">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#62c7d6]">03</p>
                  <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#f1e9d8]">
                    <Sigma className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                    Explicit Units &amp; Assumptions
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#96a1aa]">
                    Deterministic client-side calculations, no guesswork
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Live Instrument Rack HUD */}
          <Reveal delay={0.2} className="lg:col-span-5">
            <div className="abyss-glass relative overflow-hidden rounded-[4px] p-4 sm:p-5">
              <div
                aria-hidden="true"
                className="abyss-hud-sweep pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(98,_199,_214,0.9),transparent)]"
              />
              <div className="flex items-center justify-between gap-3 border-b border-[#96a1aa]/12 pb-3.5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#62c7d6] uppercase">
                    Observatory Instrument Rack
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#f1e9d8]">
                    Select a simulation deck
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#62c7d6]/25 bg-[#62c7d6]/10 px-2.5 py-1 font-mono text-[10px] text-[#8ad6e2]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#62c7d6] shadow-[0_0_8px_rgba(98,_199,_214,0.9)]" aria-hidden="true" />
                  {PHYSICS_LAB_MODULES.length} ONLINE
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[#96a1aa]/10">
                {PHYSICS_LAB_MODULES.map((mod, idx) => {
                  const meta = DIFFICULTY_META[mod.difficulty];
                  return (
                    <li key={mod.id}>
                      <button
                        type="button"
                        onClick={() => onLaunchSimulation(mod.id)}
                        className="group/rack flex w-full items-center gap-3 rounded-[4px] px-2 py-3 text-left transition-colors hover:bg-white/[0.045]"
                      >
                        <span className="font-mono text-[11px] text-[#96a1aa]/65 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span
                          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', meta.dot)}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#f1e9d8]">
                            {mod.title}
                          </span>
                          <span className="mt-0.5 block truncate font-mono text-[10px] text-[#96a1aa]">
                            {mod.difficulty} · {MODULE_MODEL_TAGS[mod.id]}
                          </span>
                        </span>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#96a1aa]/12 bg-[#0e141a]/70 text-[#96a1aa] transition-all duration-200 group-hover/rack:border-[#62c7d6]/40 group-hover/rack:text-[#62c7d6]">
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 flex items-center gap-2 border-t border-[#96a1aa]/12 pt-3 text-[11px] leading-relaxed text-[#96a1aa]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#e3a64b]" aria-hidden="true" />
                Guided experiments, live telemetry &amp; explicit model assumptions are built into
                every lab.
              </p>
            </div>
          </Reveal>
        </div>
      </header>

      {/* Simulation Catalogue with Filters */}
      <section
        id="lab-catalogue"
        aria-labelledby="core-simulations-heading"
        className="scroll-mt-24 space-y-6"
      >
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#96a1aa]/12 pb-5">
          <div className="max-w-2xl">
            <p className="abyss-eyebrow flex items-center gap-2">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Simulation Catalogue
            </p>
            <h2
              id="core-simulations-heading"
              className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold text-[#f1e9d8]"
            >
              Core Interactive Simulations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#96a1aa] sm:text-[15px]">
              Real-time numerical integrators and optical visualizers with adjustable variables
              and step-by-step guided experiments. Filter by difficulty to find the right
              instrument.
            </p>
          </div>
          <div className="abyss-neumo-inset hidden rounded-[6px] px-4 py-3 text-right sm:block">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#96a1aa] uppercase">
              Showing
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#62c7d6] tabular-nums">
              {filteredModules.length} / {PHYSICS_LAB_MODULES.length}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="abyss-glass flex flex-wrap items-center justify-between gap-3 rounded-[6px] p-2.5 sm:p-3">
            <div className="flex items-center gap-2 px-2 text-xs text-[#96a1aa]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              <span className="font-medium">Filter by difficulty</span>
            </div>
            <div
              role="group"
              aria-label="Filter simulations by difficulty"
              className="flex flex-wrap gap-1.5"
            >
              {filterOptions.map((option) => {
                const active = activeFilter === option.value;
                const meta =
                  option.value === 'all' ? null : DIFFICULTY_META[option.value as PhysicsLabModuleMeta['difficulty']];
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    data-testid={`physics-filter-${option.value}`}
                    onClick={() => setActiveFilter(option.value)}
                    className={cn(
                      'inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap transition-all duration-200',
                      active
                        ? 'abyss-liquid text-[#f1e9d8]'
                        : 'abyss-neumo abyss-neumo-hover text-[#96a1aa] hover:text-[#f1e9d8]'
                    )}
                  >
                    {meta && (
                      <span
                        className={cn('h-1.5 w-1.5 rounded-full', meta.dot)}
                        aria-hidden="true"
                      />
                    )}
                    <span>{option.label}</span>
                    <span
                      className={cn(
                        'ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums',
                        active ? 'bg-white/12 text-[#f1e9d8]' : 'bg-[#0b0f14]/70 text-[#96a1aa]'
                      )}
                    >
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {filteredModules.length > 0 ? (
          <Stagger
            key={activeFilter}
            className={cn(
              'grid grid-cols-1 gap-5 lg:gap-6',
              filteredModules.length > 1 && 'md:grid-cols-2'
            )}
            delay={0.04}
          >
            {filteredModules.map((mod) => {
              const cardIndex = PHYSICS_LAB_MODULES.findIndex((m) => m.id === mod.id);
              return (
                <StaggerItem
                  key={mod.id}
                  className={cn(
                    'h-full',
                    mod.featured && filteredModules.length > 1 && 'md:col-span-2'
                  )}
                >
                  <SimulationModuleCard
                    mod={mod}
                    index={cardIndex}
                    onLaunch={onLaunchSimulation}
                  />
                </StaggerItem>
              );
            })}
          </Stagger>
        ) : (
          <div
            role="status"
            className="abyss-card flex flex-col items-center justify-center rounded-[4px] px-6 py-14 text-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-[6px] bg-[#62c7d6]/10 text-[#62c7d6]">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#f1e9d8]">
              No instruments at this difficulty yet
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#96a1aa]">
              Choose another difficulty filter to explore the available simulations.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="abyss-liquid mt-5 inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-semibold text-[#f1e9d8]"
            >
              <span>Show All Instruments</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Scientific Method Footer Strip */}
      <Reveal>
        <section
          aria-label="How Physics Lab simulations work"
          className="abyss-glass relative grid grid-cols-1 gap-5 overflow-hidden rounded-[4px] p-6 sm:p-8 md:grid-cols-3"
        >
          {[
            {
              icon: Sigma,
              accent: 'text-[#62c7d6]',
              bg: 'bg-[#62c7d6]/10',
              title: 'Deterministic by design',
              body: 'Every trajectory, metric and readout is computed locally from explicit equations—no pre-baked animations.',
            },
            {
              icon: FlaskConical,
              accent: 'text-[#e3a64b]',
              bg: 'bg-[#e3a64b]/10',
              title: 'Guided experiments included',
              body: 'Apply curated parameter presets, read the observation prompt, then compare the resulting physics immediately.',
            },
            {
              icon: BookOpen,
              accent: 'text-[#e3a64b]',
              bg: 'bg-[#e3a64b]/10',
              title: 'Honest scientific scope',
              body: 'Each lab states its simplifying assumptions and model limits alongside the explanations of what you are seeing.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="relative flex items-start gap-3.5">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px]',
                    item.bg,
                    item.accent
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#f1e9d8]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#96a1aa]">{item.body}</p>
                </div>
              </div>
            );
          })}
        </section>
      </Reveal>
    </div>
  );
}
