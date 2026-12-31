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
import { cn } from '@/lib/utils';

interface PhysicsLabLandingProps {
  onLaunchSimulation: (labId: PhysicsLabId) => void;
}

const DIFFICULTY_META: Record<
  PhysicsLabModuleMeta['difficulty'],
  {
    text: string;
    dot: string;
    level: number;
  }
> = {
  Foundations: {
    text: 'text-[#8ad6e2]',
    dot: 'bg-[#62c7d6]',
    level: 1,
  },
  Intermediate: {
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
    level: 2,
  },
  Astrophysics: {
    text: 'text-[#e3a64b]',
    dot: 'bg-[#e3a64b]',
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

const MODULE_ICONS: Record<PhysicsLabId, typeof Orbit> = {
  orbital: Orbit,
  lensing: Telescope,
  relativity: Atom,
  stellar: Sparkles,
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
              'w-1',
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3',
              step <= meta.level ? meta.dot : 'bg-[#96a1aa]/25'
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
  const frameClass = 'atlas-frame h-44 w-full';

  if (id === 'orbital') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        <line x1="18" y1="80" x2="342" y2="80" stroke="rgba(241,233,216,0.12)" strokeDasharray="3 3" />
        <line x1="216" y1="10" x2="216" y2="142" stroke="rgba(241,233,216,0.12)" strokeDasharray="3 3" />
        <ellipse
          cx="176"
          cy="80"
          rx="116"
          ry="54"
          fill="none"
          stroke="rgba(227,166,75,0.55)"
          strokeWidth="1.2"
          strokeDasharray="5 4"
        />
        <path d="M 292 80 A 116 54 0 0 0 112 32" fill="none" stroke="#62c7d6" strokeWidth="2" />
        <circle cx="216" cy="80" r="18" fill="rgba(227,166,75,0.14)" />
        <circle cx="216" cy="80" r="7" fill="#e3a64b" />
        <line x1="112" y1="32" x2="155" y2="51" stroke="#e3a64b" strokeWidth="1.5" />
        <line x1="112" y1="32" x2="68" y2="48" stroke="#62c7d6" strokeWidth="1.5" />
        <circle cx="112" cy="32" r="4.5" fill="#f1e9d8" stroke="#62c7d6" strokeWidth="1.5" />
        <text x="20" y="148" fill="#96a1aa" fontSize="11" fontFamily="monospace">
          v tangent · Fg inward · ε = v²/2 − μ/r
        </text>
        <text x="296" y="24" fill="#8ad6e2" fontSize="11" fontFamily="monospace">
          r(t)
        </text>
      </svg>
    );
  }

  if (id === 'lensing') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        <line x1="30" y1="80" x2="330" y2="80" stroke="rgba(241,233,216,0.12)" strokeDasharray="3 3" />
        <circle cx="180" cy="80" r="46" fill="none" stroke="rgba(227,166,75,0.18)" />
        <circle cx="180" cy="80" r="28" fill="none" stroke="rgba(227,166,75,0.55)" strokeDasharray="3 3" />
        <path d="M 30 34 Q 180 44 330 56" fill="none" stroke="rgba(241,233,216,0.18)" strokeWidth="1" />
        <path d="M 30 126 Q 180 116 330 104" fill="none" stroke="rgba(241,233,216,0.18)" strokeWidth="1" />
        <path d="M 30 60 Q 180 28 330 80" fill="none" stroke="#62c7d6" strokeWidth="2" />
        <path d="M 30 60 Q 180 120 330 80" fill="none" stroke="#e3a64b" strokeWidth="1.5" />
        <circle cx="180" cy="80" r="6" fill="#e3a64b" />
        <circle cx="30" cy="60" r="4" fill="#62c7d6" />
        <circle cx="330" cy="80" r="4.5" fill="#070b0f" stroke="#8ad6e2" strokeWidth="1.5" />
        <text x="20" y="148" fill="#96a1aa" fontSize="11" fontFamily="monospace">
          θ_E ∝ √M · β = θ − θ_E²/θ · Einstein Ring
        </text>
      </svg>
    );
  }

  if (id === 'relativity') {
    return (
      <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
        {[28, 48, 68].map((r) => (
          <circle
            key={r}
            cx="180"
            cy="80"
            r={r}
            fill="none"
            stroke="rgba(241,233,216,0.14)"
            strokeDasharray="3 4"
          />
        ))}
        <circle cx="180" cy="80" r="20" fill="#05080b" stroke="#e3a64b" strokeOpacity="0.8" strokeWidth="1.5" />
        <circle cx="180" cy="80" r="32" fill="none" stroke="#e3a64b" strokeOpacity="0.45" strokeDasharray="2 3" />
        <circle cx="215" cy="80" r="4.5" fill="#62c7d6" />
        <line x1="180" y1="80" x2="215" y2="80" stroke="#62c7d6" strokeWidth="1" strokeDasharray="2 2" />
        <text x="20" y="148" fill="#96a1aa" fontSize="11" fontFamily="monospace">
          R_s = 2GM/c² · R_photon = 1.5 R_s · ISCO = 3 R_s
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 160" aria-hidden="true" className={frameClass}>
      <circle cx="112" cy="80" r="26" fill="rgba(227,166,75,0.14)" />
      <circle cx="112" cy="80" r="13" fill="#e3a64b" />
      <ellipse
        cx="112"
        cy="80"
        rx="128"
        ry="38"
        fill="none"
        stroke="rgba(98,199,214,0.4)"
        strokeDasharray="4 4"
      />
      <ellipse
        cx="112"
        cy="80"
        rx="162"
        ry="48"
        fill="none"
        stroke="rgba(98,199,214,0.18)"
        strokeDasharray="3 5"
      />
      <circle cx="240" cy="80" r="5" fill="#62c7d6" stroke="#f1e9d8" strokeWidth="1.2" />
      <line x1="112" y1="80" x2="240" y2="80" stroke="#62c7d6" strokeOpacity="0.4" strokeDasharray="2 2" />
      <text x="20" y="148" fill="#96a1aa" fontSize="11" fontFamily="monospace">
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
  const Icon = MODULE_ICONS[mod.id];

  return (
    <article
      data-testid={`physics-module-card-${mod.id}`}
      className={cn(
        'atlas-panel group relative flex h-full flex-col overflow-hidden',
        isWide && 'md:grid md:grid-cols-12'
      )}
    >
      {isWide && (
        <div className="relative border-b border-[#f1e9d8]/12 bg-[#0a0f14] p-5 sm:p-6 md:col-span-5 md:border-r md:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <span className="atlas-kicker !text-[#e3a64b]">Featured Experiment</span>
            <span className="atlas-index">LAB 0{index + 1}</span>
          </div>
          <div className="mt-5">
            <ModuleSchematicPreview id={mod.id} />
          </div>
          <p className="mt-4 font-mono text-[11px] text-[#8ad6e2]">{MODULE_FORMULAS[mod.id]}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1e9d8]/10 pt-3">
            <DifficultyMeter difficulty={mod.difficulty} />
            <span className="font-mono text-[11px] text-[#96a1aa]">
              {MODULE_MODEL_TAGS[mod.id]}
            </span>
          </div>
        </div>
      )}

      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col justify-between gap-5 p-5 sm:p-6',
          isWide && 'md:col-span-7'
        )}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {!isWide ? (
              <DifficultyMeter difficulty={mod.difficulty} />
            ) : (
              <span className="atlas-kicker !text-[#8ad6e2]">
                {mod.difficulty} · Interactive Simulation
              </span>
            )}
            <span className="font-mono text-[11px] text-[#96a1aa]">{mod.durationLabel}</span>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <Icon className={cn('h-4 w-4 shrink-0', difficulty.text)} aria-hidden="true" />
              <h3
                className={cn(
                  'font-display font-normal tracking-[-0.01em] text-[#f1e9d8]',
                  isWide
                    ? 'text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.05]'
                    : 'text-[clamp(1.35rem,2.2vw,1.75rem)] leading-[1.08]'
                )}
              >
                {mod.title}
              </h3>
            </div>
            <p className="mt-2 font-mono text-[11px] tracking-[0.06em] text-[#96a1aa] uppercase">
              {mod.subtitle}
            </p>
          </div>

          {!isWide && <ModuleSchematicPreview id={mod.id} />}

          <p className="max-w-[62ch] text-sm leading-relaxed text-[#c9c6b8]">{mod.teaches}</p>
        </div>

        <div className="space-y-4">
          <ul className="grid gap-1.5 border-t border-[#f1e9d8]/10 pt-4 text-xs text-[#c9c6b8] sm:grid-cols-2">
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

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#f1e9d8]/10 pt-4">
            <div className="max-w-[320px] space-y-1">
              <p className="text-[11px] leading-snug text-[#96a1aa]">{mod.modelSummary}</p>
              {!isWide && (
                <p className="font-mono text-[11px] text-[#8ad6e2]">
                  {MODULE_FORMULAS[mod.id]}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onLaunch(mod.id)}
              aria-label={`Launch ${mod.title} simulation`}
              className="atlas-cta atlas-cta-outline min-h-10 shrink-0 !px-4"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Launch Simulation</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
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

  const LeadIcon = MODULE_ICONS[leadModule.id];

  return (
    <div className="mx-auto max-w-[1360px] space-y-12 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Editorial Lab Hero */}
      <header className="space-y-10 border-b border-[#f1e9d8]/12 pb-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:col-span-7">
            <p className="atlas-kicker flex items-center gap-2 !text-[#8ad6e2]">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Deterministic Astrophysics Simulation Suite
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.8rem,6.2vw,5rem)] leading-[0.95] font-normal tracking-[-0.02em] text-[#f1e9d8]">
              Physics Lab.
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#c9c6b8] sm:text-base">
              Experiment directly with the equations that govern planetary orbits, curved light
              paths, spacetime dilation, and stellar evolution. Every trajectory and readout is
              computed deterministically in code with explicit units and clear physical
              assumptions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onLaunchSimulation(leadModule.id)}
                className="atlas-cta group"
              >
                <LeadIcon className="h-4 w-4" aria-hidden="true" />
                <span>Launch {leadModule.title}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <a href="#lab-catalogue" className="atlas-cta atlas-cta-outline">
                <Compass className="h-4 w-4 text-[#8ad6e2]" aria-hidden="true" />
                <span>Browse {PHYSICS_LAB_MODULES.length} Instruments</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#96a1aa]" aria-hidden="true" />
              </a>
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-px border-y border-[#f1e9d8]/12 bg-[#f1e9d8]/10 sm:grid-cols-3">
              <div className="bg-[#070b0f] px-1 py-4 sm:pr-4">
                <dt className="atlas-kicker">01 · Instruments</dt>
                <dd className="mt-1.5 text-sm text-[#f1e9d8]">
                  {PHYSICS_LAB_MODULES.length} interactive labs
                </dd>
                <dd className="mt-0.5 text-[11px] leading-snug text-[#96a1aa]">
                  Orbital, lensing, relativity &amp; stellar
                </dd>
              </div>
              <div className="bg-[#070b0f] px-1 py-4 sm:px-4">
                <dt className="atlas-kicker">02 · Guided sets</dt>
                <dd className="mt-1.5 text-sm text-[#f1e9d8]">
                  {guidedModules.length} guided experiment sets
                </dd>
                <dd className="mt-0.5 text-[11px] leading-snug text-[#96a1aa]">
                  Step presets with observation prompts
                </dd>
              </div>
              <div className="bg-[#070b0f] px-1 py-4 sm:pl-4">
                <dt className="atlas-kicker">03 · Scope</dt>
                <dd className="mt-1.5 text-sm text-[#f1e9d8]">
                  Explicit units &amp; assumptions
                </dd>
                <dd className="mt-0.5 text-[11px] leading-snug text-[#96a1aa]">
                  Deterministic client-side calculations
                </dd>
              </div>
            </dl>
          </div>

          {/* Instrument Rack Index */}
          <aside
            aria-label="Observatory instrument rack"
            className="atlas-panel lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#f1e9d8]/12 px-4 py-3.5 sm:px-5">
              <div>
                <p className="atlas-kicker !text-[#8ad6e2]">Observatory Instrument Rack</p>
                <p className="mt-1 font-display text-lg font-normal text-[#f1e9d8]">
                  Select a simulation deck
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#96a1aa]">
                <span className="h-1.5 w-1.5 bg-[#62c7d6]" aria-hidden="true" />
                {PHYSICS_LAB_MODULES.length} ONLINE
              </span>
            </div>

            <ol className="divide-y divide-[#f1e9d8]/10">
              {PHYSICS_LAB_MODULES.map((mod, idx) => {
                const meta = DIFFICULTY_META[mod.difficulty];
                const Icon = MODULE_ICONS[mod.id];
                return (
                  <li key={mod.id}>
                    <button
                      type="button"
                      onClick={() => onLaunchSimulation(mod.id)}
                      className="group/rack flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#f1e9d8]/[0.04] sm:px-5"
                    >
                      <span className="font-mono text-[11px] text-[#96a1aa] tabular-nums">
                        0{idx + 1}
                      </span>
                      <Icon className={cn('h-3.5 w-3.5 shrink-0', meta.text)} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-[#f1e9d8]">
                          {mod.title}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[11px] text-[#96a1aa]">
                          {mod.difficulty} · {MODULE_MODEL_TAGS[mod.id]}
                        </span>
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#96a1aa] transition-transform duration-200 group-hover/rack:translate-x-0.5 group-hover/rack:text-[#e3a64b]"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ol>

            <p className="flex items-start gap-2 border-t border-[#f1e9d8]/12 px-4 py-3 text-[11px] leading-relaxed text-[#96a1aa] sm:px-5">
              <Sigma className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e3a64b]" aria-hidden="true" />
              Guided experiments, live telemetry &amp; explicit model assumptions are built into
              every lab.
            </p>
          </aside>
        </div>
      </header>

      {/* Simulation Catalogue with Filters */}
      <section
        id="lab-catalogue"
        aria-labelledby="core-simulations-heading"
        className="scroll-mt-24 space-y-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="atlas-kicker flex items-center gap-2">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Simulation Catalogue
            </p>
            <h2
              id="core-simulations-heading"
              className="mt-3 font-display text-[clamp(1.75rem,2.8vw,2.4rem)] leading-[1.08] font-normal tracking-[-0.01em] text-[#f1e9d8]"
            >
              Core Interactive Simulations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#96a1aa] sm:text-[15px]">
              Real-time numerical integrators and optical visualizers with adjustable variables
              and step-by-step guided experiments. Filter by difficulty to find the right
              instrument.
            </p>
          </div>
          <div className="atlas-panel-soft hidden px-4 py-3 text-right sm:block">
            <p className="atlas-kicker">Showing</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#8ad6e2] tabular-nums">
              {filteredModules.length} / {PHYSICS_LAB_MODULES.length}
            </p>
          </div>
        </div>

        <div className="atlas-panel-soft flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3">
          <div className="flex items-center gap-2 px-2 text-xs text-[#96a1aa]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#8ad6e2]" aria-hidden="true" />
            <span>Filter by difficulty</span>
          </div>
          <div
            role="group"
            aria-label="Filter simulations by difficulty"
            className="flex flex-wrap gap-1.5"
          >
            {filterOptions.map((option) => {
              const active = activeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  data-testid={`physics-filter-${option.value}`}
                  onClick={() => setActiveFilter(option.value)}
                  className="atlas-chip !min-h-9"
                >
                  <span>{option.label}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-75">
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredModules.length > 0 ? (
          <div
            className={cn(
              'grid grid-cols-1 gap-5 lg:gap-6',
              filteredModules.length > 1 && 'md:grid-cols-2'
            )}
          >
            {filteredModules.map((mod) => {
              const cardIndex = PHYSICS_LAB_MODULES.findIndex((m) => m.id === mod.id);
              return (
                <div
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
                </div>
              );
            })}
          </div>
        ) : (
          <div
            role="status"
            className="atlas-panel flex flex-col items-center justify-center px-6 py-14 text-center"
          >
            <FlaskConical className="h-5 w-5 text-[#8ad6e2]" aria-hidden="true" />
            <h3 className="mt-4 font-display text-xl font-normal text-[#f1e9d8]">
              No instruments at this difficulty yet
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#96a1aa]">
              Choose another difficulty filter to explore the available simulations.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="atlas-cta mt-5 min-h-10 !text-xs"
            >
              <span>Show All Instruments</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Scientific Method Footer Strip */}
      <section
        aria-label="How Physics Lab simulations work"
        className="atlas-panel grid grid-cols-1 gap-6 p-6 sm:p-8 md:grid-cols-3"
      >
        {[
          {
            icon: Sigma,
            title: 'Deterministic by design',
            body: 'Every trajectory, metric and readout is computed locally from explicit equations—no pre-baked animations.',
          },
          {
            icon: FlaskConical,
            title: 'Guided experiments included',
            body: 'Apply curated parameter presets, read the observation prompt, then compare the resulting physics immediately.',
          },
          {
            icon: BookOpen,
            title: 'Honest scientific scope',
            body: 'Each lab states its simplifying assumptions and model limits alongside the explanations of what you are seeing.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-3.5">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#e3a64b]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-normal text-[#f1e9d8]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#96a1aa]">{item.body}</p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
