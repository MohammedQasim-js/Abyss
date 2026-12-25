'use client';

import * as React from 'react';
import { ArrowRight, Atom, Compass, Orbit, Sparkles } from 'lucide-react';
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

interface PhysicsLabLandingProps {
  onLaunchSimulation: (labId: PhysicsLabId) => void;
}

function ModuleSchematicPreview({ id }: { id: PhysicsLabId }) {
  if (id === 'orbital') {
    return (
      <svg
        viewBox="0 0 360 150"
        aria-hidden="true"
        className="h-36 w-full rounded-xl border border-[#A5A7C4]/12 bg-[#070916] shadow-[inset_0_0_32px_rgba(109,74,255,0.12)]"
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
        className="h-36 w-full rounded-xl border border-[#A5A7C4]/12 bg-[#070916] shadow-[inset_0_0_32px_rgba(109,74,255,0.12)]"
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
      className="abyss-card abyss-card-hover group relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-52 w-52 rounded-full bg-[#6D4AFF]/14 blur-[80px] transition-opacity duration-500 group-hover:bg-[#6D4AFF]/22"
      />
      <div className="relative space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={`font-mono text-[11px] font-medium tracking-[0.08em] ${difficultyTone}`}>
            Difficulty: {mod.difficulty}
          </span>
          <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[11px] text-[#A5A7C4]">
            {mod.durationLabel}
          </span>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.015em] text-[#F5F4FF] transition-colors group-hover:text-[#D8CCFF]">
            {mod.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-[#A78BFA]">{mod.subtitle}</p>
        </div>

        {mod.featured && <ModuleSchematicPreview id={mod.id} />}

        <p className="text-sm leading-relaxed text-[#A5A7C4]">{mod.teaches}</p>

        <ul className="space-y-1.5 border-t border-[#A5A7C4]/12 pt-3 text-xs text-[#F5F4FF]/85">
          {mod.keyConcepts.map((concept) => (
            <li key={concept} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8] shadow-[0_0_8px_rgba(80,198,232,0.7)]"
              />
              <span>{concept}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#A5A7C4]/12 pt-4">
        <p className="max-w-[260px] text-[11px] leading-snug text-[#A5A7C4]/85">
          {mod.modelSummary}
        </p>

        <button
          type="button"
          onClick={() => onLaunch(mod.id)}
          aria-label={`Launch ${mod.title} simulation`}
          className="abyss-liquid inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
        >
          <span>Launch Simulation</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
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
  const leadModule = featuredModules[0] ?? PHYSICS_LAB_MODULES[0];

  return (
    <div className="mx-auto max-w-[1320px] space-y-14 px-4 py-6 sm:px-6 lg:space-y-16 lg:px-8 lg:py-8">
      {/* Lab Introduction Hero */}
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
          className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
        />

        <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-16">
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
            <h1 className="abyss-hero-title mt-7 text-[clamp(2.6rem,6.2vw,4.9rem)] text-[#F5F4FF]">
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

          <Reveal delay={0.24} className="mt-9 flex flex-wrap items-center gap-3.5">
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

            <span className="abyss-glass inline-flex h-12 items-center gap-2.5 rounded-xl px-5 text-xs font-medium text-[#E4DDFF]">
              <Sparkles className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
              <span>Guided Step-by-Step Experiments</span>
            </span>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] shadow-[0_20px_50px_-30px_rgba(1,3,10,0.9)] backdrop-blur-md sm:grid-cols-3">
              <div className="bg-[#080B1C]/72 px-5 py-4">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#50C6E8]">01</p>
                <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F5F4FF]">
                  <Orbit className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                  4 Interactive Instruments
                </p>
              </div>
              <div className="bg-[#080B1C]/72 px-5 py-4">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#50C6E8]">02</p>
                <p className="mt-2 inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F5F4FF]">
                  <Atom className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                  Guided Experiments Included
                </p>
              </div>
              <div className="bg-[#080B1C]/72 px-5 py-4">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#50C6E8]">03</p>
                <p className="mt-2 font-display text-sm font-semibold text-[#F5F4FF]">
                  Explicit Units &amp; Physical Assumptions
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </header>

      {/* Primary Interactive Simulation Modules */}
      <section aria-labelledby="core-simulations-heading" className="space-y-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-5">
          <div className="max-w-2xl">
            <p className="abyss-eyebrow flex items-center gap-2">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Core Instruments
            </p>
            <h2
              id="core-simulations-heading"
              className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold text-[#F5F4FF]"
            >
              Core Interactive Simulations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
              Real-time numerical integrators and optical ray visualizers with adjustable
              variables and step-by-step guided experiments.
            </p>
          </div>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          {featuredModules.map((mod) => (
            <StaggerItem key={mod.id} className="h-full">
              <SimulationModuleCard mod={mod} onLaunch={onLaunchSimulation} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Additional Astrophysics Instruments */}
      <section aria-labelledby="additional-simulations-heading" className="space-y-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-5">
          <div className="max-w-2xl">
            <p className="abyss-eyebrow flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Observatory Calculators
            </p>
            <h2
              id="additional-simulations-heading"
              className="mt-3 font-display text-[clamp(1.5rem,2.5vw,2.1rem)] leading-[1.08] font-semibold text-[#F5F4FF]"
            >
              Additional Observatory Calculators
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A5A7C4]">
              Explore Schwarzschild black hole horizons and main-sequence stellar scaling
              laws linked throughout Cosmic Explorer and Journey Mode.
            </p>
          </div>
        </Reveal>

        <Stagger
          className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6"
          delay={0.05}
        >
          {additionalModules.map((mod) => (
            <StaggerItem key={mod.id} className="h-full">
              <SimulationModuleCard mod={mod} onLaunch={onLaunchSimulation} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </div>
  );
}
