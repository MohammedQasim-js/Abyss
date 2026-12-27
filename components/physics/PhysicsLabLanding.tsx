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
    text: 'text-[#50C6E8]',
    dot: 'bg-[#50C6E8]',
    chip: 'bg-[#50C6E8]/10',
    border: 'border-[#50C6E8]/35',
    level: 1,
  },
  Intermediate: {
    text: 'text-[#A78BFA]',
    dot: 'bg-[#A78BFA]',
    chip: 'bg-[#A78BFA]/10',
    border: 'border-[#A78BFA]/35',
    level: 2,
  },
  Astrophysics: {
    text: 'text-[#E5A952]',
    dot: 'bg-[#E5A952]',
    chip: 'bg-[#E5A952]/10',
    border: 'border-[#E5A952]/35',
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
              step <= meta.level ? meta.dot : 'bg-[#A5A7C4]/20'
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
    'h-44 w-full rounded-2xl border border-[#A5A7C4]/12 bg-[#060814] shadow-[inset_0_0_44px_rgba(109,74,255,0.16)]';

  if (id === 'orbital') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        <defs>
          <radialGradient id="orbStarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE3A3" stopOpacity="1" />
            <stop offset="45%" stopColor="#E5A952" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E5A952" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="18" y1="80" x2="342" y2="80" stroke="rgba(165,167,196,0.1)" strokeDasharray="3 3" />
        <line x1="216" y1="10" x2="216" y2="142" stroke="rgba(165,167,196,0.1)" strokeDasharray="3 3" />
        <ellipse
          cx="176"
          cy="80"
          rx="116"
          ry="54"
          fill="none"
          stroke="rgba(167,139,250,0.45)"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <path d="M 292 80 A 116 54 0 0 0 112 32" fill="none" stroke="#50C6E8" strokeWidth="2.4" />
        <circle cx="216" cy="80" r="25" fill="url(#orbStarGlow)" />
        <circle cx="216" cy="80" r="8" fill="#FFE3A3" />
        <line x1="112" y1="32" x2="155" y2="51" stroke="#E5A952" strokeWidth="1.8" />
        <line x1="112" y1="32" x2="68" y2="48" stroke="#50C6E8" strokeWidth="2" />
        <circle cx="112" cy="32" r="5" fill="#F5F4FF" stroke="#50C6E8" strokeWidth="1.8" />
        <text x="22" y="146" fill="#A5A7C4" fontSize="9.5" fontFamily="monospace">
          v tangent · Fg inward · ε = v²/2 − μ/r
        </text>
        <text x="290" y="22" fill="#50C6E8" fontSize="9.5" fontFamily="monospace">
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
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#6D4AFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#070916" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="30" y1="80" x2="330" y2="80" stroke="rgba(165,167,196,0.12)" strokeDasharray="3 3" />
        <circle cx="180" cy="80" r="46" fill="url(#lensWellGlow)" />
        <circle
          cx="180"
          cy="80"
          r="28"
          fill="none"
          stroke="rgba(167,139,250,0.45)"
          strokeDasharray="3 3"
        />
        <path d="M 30 34 Q 180 44 330 56" fill="none" stroke="rgba(167,139,250,0.28)" strokeWidth="1.2" />
        <path d="M 30 126 Q 180 116 330 104" fill="none" stroke="rgba(167,139,250,0.28)" strokeWidth="1.2" />
        <path d="M 30 60 Q 180 28 330 80" fill="none" stroke="#50C6E8" strokeWidth="2.2" />
        <path d="M 30 60 Q 180 120 330 80" fill="none" stroke="#E5A952" strokeWidth="1.9" />
        <circle cx="180" cy="80" r="7" fill="#F5F4FF" />
        <circle cx="30" cy="60" r="4.5" fill="#50C6E8" />
        <circle cx="330" cy="80" r="5.5" fill="#17182B" stroke="#50C6E8" strokeWidth="1.8" />
        <text x="20" y="146" fill="#A5A7C4" fontSize="9.5" fontFamily="monospace">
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
            <stop offset="72%" stopColor="#E5A952" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#060814" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[28, 48, 68].map((r) => (
          <circle
            key={r}
            cx="180"
            cy="80"
            r={r}
            fill="none"
            stroke="rgba(165,167,196,0.12)"
            strokeDasharray="3 4"
          />
        ))}
        <circle cx="180" cy="80" r="72" fill="url(#relHorizonGlow)" />
        <circle cx="180" cy="80" r="20" fill="#04050B" stroke="#E5A952" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle cx="180" cy="80" r="32" fill="none" stroke="#E5A952" strokeOpacity="0.4" strokeDasharray="2 3" />
        <circle cx="215" cy="80" r="4.5" fill="#50C6E8" />
        <line x1="180" y1="80" x2="215" y2="80" stroke="#50C6E8" strokeWidth="1.2" strokeDasharray="2 2" />
        <text x="20" y="146" fill="#A5A7C4" fontSize="9.5" fontFamily="monospace">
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
          <stop offset="48%" stopColor="#E5A952" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#060814" stopOpacity="0" />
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
        stroke="rgba(80,198,232,0.32)"
        strokeDasharray="4 4"
      />
      <ellipse
        cx="112"
        cy="80"
        rx="162"
        ry="48"
        fill="none"
        stroke="rgba(80,198,232,0.16)"
        strokeDasharray="3 5"
      />
      <circle cx="240" cy="80" r="5.5" fill="#50C6E8" stroke="#F5F4FF" strokeWidth="1.4" />
      <line x1="112" y1="80" x2="240" y2="80" stroke="#50C6E8" strokeOpacity="0.4" strokeDasharray="2 2" />
      <text x="20" y="146" fill="#A5A7C4" fontSize="9.5" fontFamily="monospace">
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
        'abyss-card abyss-card-hover group relative isolate flex h-full flex-col overflow-hidden rounded-[30px]',
        isWide && 'lg:grid lg:grid-cols-12 lg:items-stretch'
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-20 -z-10 h-64 w-64 rounded-full bg-[#6D4AFF]/16 blur-[95px] transition-opacity duration-500 group-hover:bg-[#6D4AFF]/26"
      />

      {isWide && (
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden border-b border-[#A5A7C4]/12 bg-[#080B1C]/80 p-5 sm:p-6 lg:col-span-5 lg:border-r lg:border-b-0">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-60"
          />
          <div className="relative flex items-center justify-between gap-2">
            <span className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#E5A952] uppercase">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Featured Experiment
            </span>
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#A5A7C4]/70 tabular-nums">
              LAB 0{index + 1}
            </span>
          </div>

          <div className="relative">
            <ModuleSchematicPreview id={mod.id} />
          </div>

          <div className="relative space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <DifficultyMeter difficulty={mod.difficulty} />
              <span className="text-[#A5A7C4]">{MODULE_MODEL_TAGS[mod.id]}</span>
            </div>
            <p className="font-mono text-[11px] text-[#50C6E8]/90">{MODULE_FORMULAS[mod.id]}</p>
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
            <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[11px] text-[#A5A7C4]">
              {mod.durationLabel}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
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
              <h3 className="font-display text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#F5F4FF] transition-colors group-hover:text-[#E4DDFF]">
                {mod.title}
              </h3>
            </div>
            <p className={cn('mt-2 text-xs font-medium', difficulty.text)}>{mod.subtitle}</p>
          </div>

          {!isWide && (
            <div className="overflow-hidden rounded-2xl">
              <ModuleSchematicPreview id={mod.id} />
            </div>
          )}

          <div className="rounded-2xl border border-white/8 bg-[#0B0E20]/55 p-4">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#7FD8F0] uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              What you will learn
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#C9CBE0]">{mod.teaches}</p>
          </div>

          <ul className="space-y-1.5 border-t border-[#A5A7C4]/12 pt-3 text-xs text-[#F5F4FF]/85">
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

        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4">
          <div className="max-w-[280px] space-y-1">
            <p className="text-[11px] leading-snug text-[#A5A7C4]/90">{mod.modelSummary}</p>
            <p className="font-mono text-[10px] text-[#A5A7C4]/65">
              {MODULE_FORMULAS[mod.id]}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onLaunch(mod.id)}
            aria-label={`Launch ${mod.title} simulation`}
            className="abyss-liquid inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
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
      <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)]">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute top-1/4 -left-24 -z-10 h-72 w-72 rounded-full bg-[#6D4AFF]/30 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#50C6E8]/12 blur-[100px]"
        />

        {/* Decorative orbital schematic behind hero content */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute top-1/2 -right-40 -z-10 hidden h-[620px] w-[620px] -translate-y-1/2 opacity-50 lg:block"
        >
          <circle cx="300" cy="300" r="260" fill="none" stroke="rgba(165,167,196,0.1)" strokeDasharray="4 8" />
          <circle cx="300" cy="300" r="190" fill="none" stroke="rgba(167,139,250,0.18)" strokeDasharray="2 6" />
          <circle
            cx="300"
            cy="300"
            r="118"
            fill="none"
            stroke="rgba(80,198,232,0.22)"
            className="abyss-instrument-spin"
            style={{ transformOrigin: '300px 300px' }}
            strokeDasharray="70 14 8 18"
          />
          <circle cx="300" cy="300" r="3.5" fill="#E5A952" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-14 lg:py-16">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                Deterministic Astrophysics Simulation Suite
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="abyss-hero-title mt-7 text-[clamp(2.7rem,6.2vw,5rem)] text-[#F5F4FF]">
                Physics
                <span className="abyss-gradient-text mt-1 block pb-2">Lab.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#B9BBD4] sm:text-base">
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
                  className="abyss-liquid group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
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
                className="abyss-glass inline-flex h-12 items-center gap-2.5 rounded-xl px-5 text-xs font-medium text-[#E4DDFF] transition-colors hover:text-[#F5F4FF]"
              >
                <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                <span>Browse {PHYSICS_LAB_MODULES.length} Instruments</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#A5A7C4]" aria-hidden="true" />
              </a>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] shadow-[0_20px_50px_-30px_rgba(1,3,10,0.9)] backdrop-blur-md sm:grid-cols-3">
                <div className="bg-[#080B1C]/72 px-5 py-4">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#50C6E8]">01</p>
                  <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F5F4FF]">
                    <Orbit className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                    {PHYSICS_LAB_MODULES.length} Interactive Instruments
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#A5A7C4]">
                    Orbital, lensing, relativity &amp; stellar labs
                  </p>
                </div>
                <div className="bg-[#080B1C]/72 px-5 py-4">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#50C6E8]">02</p>
                  <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F5F4FF]">
                    <FlaskConical className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                    {guidedModules.length} Guided Experiment Sets
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#A5A7C4]">
                    Step-by-step presets with observation prompts
                  </p>
                </div>
                <div className="bg-[#080B1C]/72 px-5 py-4">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#50C6E8]">03</p>
                  <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F5F4FF]">
                    <Sigma className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
                    Explicit Units &amp; Assumptions
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#A5A7C4]">
                    Deterministic client-side calculations, no guesswork
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Live Instrument Rack HUD */}
          <Reveal delay={0.2} className="lg:col-span-5">
            <div className="abyss-glass relative overflow-hidden rounded-[26px] p-4 sm:p-5">
              <div
                aria-hidden="true"
                className="abyss-hud-sweep pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(80,198,232,0.9),transparent)]"
              />
              <div className="flex items-center justify-between gap-3 border-b border-[#A5A7C4]/12 pb-3.5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#50C6E8] uppercase">
                    Observatory Instrument Rack
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#F5F4FF]">
                    Select a simulation deck
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#50C6E8]/25 bg-[#50C6E8]/10 px-2.5 py-1 font-mono text-[10px] text-[#7FD8F0]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#50C6E8] shadow-[0_0_8px_rgba(80,198,232,0.9)]" aria-hidden="true" />
                  {PHYSICS_LAB_MODULES.length} ONLINE
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[#A5A7C4]/10">
                {PHYSICS_LAB_MODULES.map((mod, idx) => {
                  const meta = DIFFICULTY_META[mod.difficulty];
                  return (
                    <li key={mod.id}>
                      <button
                        type="button"
                        onClick={() => onLaunchSimulation(mod.id)}
                        className="group/rack flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-white/[0.045]"
                      >
                        <span className="font-mono text-[11px] text-[#A5A7C4]/65 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span
                          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', meta.dot)}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#F5F4FF]">
                            {mod.title}
                          </span>
                          <span className="mt-0.5 block truncate font-mono text-[10px] text-[#A5A7C4]">
                            {mod.difficulty} · {MODULE_MODEL_TAGS[mod.id]}
                          </span>
                        </span>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#A5A7C4]/12 bg-[#0B0E20]/70 text-[#A5A7C4] transition-all duration-200 group-hover/rack:border-[#50C6E8]/40 group-hover/rack:text-[#50C6E8]">
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 flex items-center gap-2 border-t border-[#A5A7C4]/12 pt-3 text-[11px] leading-relaxed text-[#A5A7C4]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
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
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-5">
          <div className="max-w-2xl">
            <p className="abyss-eyebrow flex items-center gap-2">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Simulation Catalogue
            </p>
            <h2
              id="core-simulations-heading"
              className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold text-[#F5F4FF]"
            >
              Core Interactive Simulations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
              Real-time numerical integrators and optical visualizers with adjustable variables
              and step-by-step guided experiments. Filter by difficulty to find the right
              instrument.
            </p>
          </div>
          <div className="abyss-neumo-inset hidden rounded-2xl px-4 py-3 text-right sm:block">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#A5A7C4] uppercase">
              Showing
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#50C6E8] tabular-nums">
              {filteredModules.length} / {PHYSICS_LAB_MODULES.length}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="abyss-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-2.5 sm:p-3">
            <div className="flex items-center gap-2 px-2 text-xs text-[#A5A7C4]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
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
                      'inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium whitespace-nowrap transition-all duration-200',
                      active
                        ? 'abyss-liquid text-[#F5F4FF]'
                        : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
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
                        active ? 'bg-white/12 text-[#F5F4FF]' : 'bg-[#090B1B]/70 text-[#A5A7C4]'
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
            className="abyss-card flex flex-col items-center justify-center rounded-[26px] px-6 py-14 text-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#50C6E8]/10 text-[#50C6E8]">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#F5F4FF]">
              No instruments at this difficulty yet
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#A5A7C4]">
              Choose another difficulty filter to explore the available simulations.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="abyss-liquid mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-[#F5F4FF]"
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
          className="abyss-glass relative grid grid-cols-1 gap-5 overflow-hidden rounded-[28px] p-6 sm:p-8 md:grid-cols-3"
        >
          {[
            {
              icon: Sigma,
              accent: 'text-[#50C6E8]',
              bg: 'bg-[#50C6E8]/10',
              title: 'Deterministic by design',
              body: 'Every trajectory, metric and readout is computed locally from explicit equations—no pre-baked animations.',
            },
            {
              icon: FlaskConical,
              accent: 'text-[#A78BFA]',
              bg: 'bg-[#A78BFA]/10',
              title: 'Guided experiments included',
              body: 'Apply curated parameter presets, read the observation prompt, then compare the resulting physics immediately.',
            },
            {
              icon: BookOpen,
              accent: 'text-[#E5A952]',
              bg: 'bg-[#E5A952]/10',
              title: 'Honest scientific scope',
              body: 'Each lab states its simplifying assumptions and model limits alongside the explanations of what you are seeing.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="relative flex items-start gap-3.5">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    item.bg,
                    item.accent
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#F5F4FF]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">{item.body}</p>
                </div>
              </div>
            );
          })}
        </section>
      </Reveal>
    </div>
  );
}
