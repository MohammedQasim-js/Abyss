'use client';

import * as React from 'react';
import { ArrowRight, Atom, Compass, Orbit, Sparkles } from 'lucide-react';
import {
  PHYSICS_LAB_MODULES,
  type PhysicsLabModuleMeta,
} from '@/lib/physics/lab-modules';
import type { PhysicsLabId } from '@/lib/types';

interface PhysicsLabLandingProps {
  onLaunchSimulation: (labId: PhysicsLabId) => void;
}

function ModuleSchematicPreview({ id }: { id: PhysicsLabId }) {
  if (id === 'orbital') {
    return (
      <svg
        viewBox="0 0 360 150"
        aria-hidden="true"
        className="h-36 w-full rounded-lg border border-[#A5A7C4]/12 bg-[#070916]"
      >
        <defs>
          <radialGradient id="orbStarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE3A3" stopOpacity="1" />
            <stop offset="45%" stopColor="#E5A952" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E5A952" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="20" y1="75" x2="340" y2="75" stroke="rgba(165,167,196,0.1)" strokeDasharray="3 3" />
        <line x1="215" y1="12" x2="215" y2="138" stroke="rgba(165,167,196,0.1)" strokeDasharray="3 3" />
        <ellipse
          cx="175"
          cy="75"
          rx="112"
          ry="52"
          fill="none"
          stroke="rgba(167,139,250,0.45)"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <path
          d="M 287 75 A 112 52 0 0 0 112 31"
          fill="none"
          stroke="#50C6E8"
          strokeWidth="2.4"
        />
        <circle cx="215" cy="75" r="24" fill="url(#orbStarGlow)" />
        <circle cx="215" cy="75" r="8" fill="#FFE3A3" />
        <line x1="112" y1="31" x2="155" y2="49" stroke="#E5A952" strokeWidth="1.8" />
        <line x1="112" y1="31" x2="68" y2="47" stroke="#50C6E8" strokeWidth="2" />
        <circle cx="112" cy="31" r="5" fill="#F5F4FF" stroke="#50C6E8" strokeWidth="1.8" />
        <text x="26" y="136" fill="#A5A7C4" fontSize="9.5" fontFamily="monospace">
          v tangent · Fg inward · ε = v²/2 − μ/r
        </text>
      </svg>
    );
  }

  if (id === 'lensing') {
    return (
      <svg
        viewBox="0 0 360 150"
        aria-hidden="true"
        className="h-36 w-full rounded-lg border border-[#A5A7C4]/12 bg-[#070916]"
      >
        <defs>
          <radialGradient id="lensWellGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#6D4AFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#070916" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="36" y1="75" x2="324" y2="75" stroke="rgba(165,167,196,0.12)" strokeDasharray="3 3" />
        <circle cx="180" cy="75" r="42" fill="url(#lensWellGlow)" />
        <circle
          cx="180"
          cy="75"
          r="26"
          fill="none"
          stroke="rgba(167,139,250,0.45)"
          strokeDasharray="3 3"
        />
        <path d="M 36 32 Q 180 42 324 52" fill="none" stroke="rgba(167,139,250,0.28)" strokeWidth="1.2" />
        <path d="M 36 118 Q 180 108 324 98" fill="none" stroke="rgba(167,139,250,0.28)" strokeWidth="1.2" />
        <path d="M 36 58 Q 180 28 324 75" fill="none" stroke="#50C6E8" strokeWidth="2.2" />
        <path d="M 36 58 Q 180 112 324 75" fill="none" stroke="#E5A952" strokeWidth="1.9" />
        <circle cx="180" cy="75" r="7" fill="#F5F4FF" />
        <circle cx="36" cy="58" r="4.5" fill="#50C6E8" />
        <circle cx="324" cy="75" r="5.5" fill="#17182B" stroke="#50C6E8" strokeWidth="1.8" />
        <text x="24" y="136" fill="#A5A7C4" fontSize="9.5" fontFamily="monospace">
          θ_E ∝ √M · β = θ − θ_E²/θ · Einstein Ring
        </text>
      </svg>
    );
  }

  return null;
}

function SimulationModuleCard({
  mod,
  onLaunch,
}: {
  mod: PhysicsLabModuleMeta;
  onLaunch: (id: PhysicsLabId) => void;
}) {
  const difficultyTone =
    mod.difficulty === 'Foundations'
      ? 'text-[#50C6E8]'
      : mod.difficulty === 'Intermediate'
        ? 'text-[#A78BFA]'
        : 'text-[#E5A952]';

  return (
    <article
      data-testid={`physics-module-card-${mod.id}`}
      className="flex flex-col justify-between rounded-xl border border-[#A5A7C4]/16 bg-[#101329] p-6 transition-colors hover:border-[#6D4AFF]/60"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={`font-mono font-medium ${difficultyTone}`}>
            Difficulty: {mod.difficulty}
          </span>
          <span className="font-mono text-[11px] text-[#A5A7C4]">
            {mod.durationLabel}
          </span>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-[#F5F4FF]">
            {mod.title}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#A78BFA]">{mod.subtitle}</p>
        </div>

        {mod.featured && <ModuleSchematicPreview id={mod.id} />}

        <p className="text-sm leading-relaxed text-[#A5A7C4]">{mod.teaches}</p>

        <ul className="space-y-1.5 border-t border-[#A5A7C4]/12 pt-3 text-xs text-[#F5F4FF]/85">
          {mod.keyConcepts.map((concept) => (
            <li key={concept} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8]"
              />
              <span>{concept}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4">
        <p className="max-w-[260px] text-[11px] leading-snug text-[#A5A7C4]/85">
          {mod.modelSummary}
        </p>

        <button
          type="button"
          onClick={() => onLaunch(mod.id)}
          aria-label={`Launch ${mod.title} simulation`}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6D4AFF] px-4 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE] whitespace-nowrap shrink-0"
        >
          <span>Launch Simulation</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default function PhysicsLabLanding({
  onLaunchSimulation,
}: PhysicsLabLandingProps) {
  const featuredModules = PHYSICS_LAB_MODULES.filter((m) => m.featured);
  const additionalModules = PHYSICS_LAB_MODULES.filter((m) => !m.featured);

  return (
    <div className="mx-auto max-w-[1320px] space-y-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Lab Introduction Header */}
      <header className="space-y-4 border-b border-[#A5A7C4]/14 pb-7">
        <p className="font-mono text-xs text-[#50C6E8]">
          Deterministic Astrophysics Simulation Suite
        </p>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-2.5">
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#F5F4FF] sm:text-4xl">
              Physics Lab
            </h1>
            <p className="text-sm leading-relaxed text-[#A5A7C4] sm:text-base">
              Experiment directly with the equations that govern planetary orbits, curved
              light paths, spacetime dilation, and stellar evolution. Every trajectory and
              readout is computed deterministically in code with explicit units and clear
              physical assumptions.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 font-mono text-xs text-[#A5A7C4] sm:flex-row sm:items-center sm:gap-5 lg:flex-col lg:items-end lg:gap-2">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Orbit className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              4 Interactive Instruments
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Atom className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              Guided Experiments Included
            </span>
          </div>
        </div>
      </header>

      {/* Primary Interactive Simulation Modules */}
      <section aria-labelledby="core-simulations-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <h2
                id="core-simulations-heading"
                className="font-display text-xl font-semibold text-[#F5F4FF]"
              >
                Core Interactive Simulations
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#A5A7C4]">
              Real-time numerical integrators and optical ray visualizers with adjustable
              variables and step-by-step guided experiments.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featuredModules.map((mod) => (
            <SimulationModuleCard
              key={mod.id}
              mod={mod}
              onLaunch={onLaunchSimulation}
            />
          ))}
        </div>
      </section>

      {/* Additional Astrophysics Instruments */}
      <section aria-labelledby="additional-simulations-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-t border-[#A5A7C4]/12 pt-6">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
              <h2
                id="additional-simulations-heading"
                className="font-display text-lg font-semibold text-[#F5F4FF]"
              >
                Additional Observatory Calculators
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#A5A7C4]">
              Explore Schwarzschild black hole horizons and main-sequence stellar scaling
              laws linked throughout Cosmic Explorer and Journey Mode.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {additionalModules.map((mod) => (
            <SimulationModuleCard
              key={mod.id}
              mod={mod}
              onLaunch={onLaunchSimulation}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
