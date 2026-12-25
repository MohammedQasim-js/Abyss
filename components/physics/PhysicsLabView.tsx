'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  Eye,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Waves,
} from 'lucide-react';
import SimulationLearningGuide from '@/components/physics/SimulationLearningGuide';

function SimulationStageSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="abyss-glass-flat flex min-h-[380px] w-full items-center justify-center rounded-[26px] p-6 font-mono text-xs text-[#A5A7C4]"
    >
      {label}
    </div>
  );
}

const OrbitalDynamicsCanvas = dynamic(
  () => import('@/components/physics/OrbitalDynamicsCanvas'),
  {
    ssr: false,
    loading: () => <SimulationStageSkeleton label="Initializing Orbital Dynamics solver..." />,
  }
);
const GravitationalLensingCanvas = dynamic(
  () => import('@/components/physics/GravitationalLensingCanvas'),
  {
    ssr: false,
    loading: () => <SimulationStageSkeleton label="Initializing Gravitational Lensing optics..." />,
  }
);
const RelativityLabVisual = dynamic(
  () => import('@/components/physics/RelativityLabVisual'),
  {
    ssr: false,
    loading: () => <SimulationStageSkeleton label="Initializing Schwarzschild spacetime diagram..." />,
  }
);
const StellarLabVisual = dynamic(
  () => import('@/components/physics/StellarLabVisual'),
  {
    ssr: false,
    loading: () => <SimulationStageSkeleton label="Initializing Stellar Evolution model..." />,
  }
);
import {
  computeOrbitalAnalyticalSummary,
  DEFAULT_ORBITAL_DYNAMICS_PARAMS,
  ORBITAL_DYNAMICS_ASSUMPTIONS,
  ORBITAL_DYNAMICS_LIMITS,
  ORBITAL_GUIDED_EXPERIMENTS,
  ORBITAL_LEARNING_SECTIONS,
  type OrbitalDynamicsParams,
  type OrbitalLiveTelemetry,
} from '@/lib/physics/orbital-dynamics';
import {
  computeLensingMetrics,
  DEFAULT_LENSING_PARAMS,
  LENSING_ASSUMPTIONS,
  LENSING_GUIDED_EXPERIMENTS,
  LENSING_LEARNING_SECTIONS,
  LENSING_LIMITS,
  type LensingParams,
} from '@/lib/physics/lensing';
import {
  computeRelativityMetrics,
  RELATIVITY_ASSUMPTIONS,
  RELATIVITY_PRESETS,
  type RelativityParams,
} from '@/lib/physics/relativity';
import {
  computeStellarMetrics,
  STELLAR_ASSUMPTIONS,
  STELLAR_PRESETS,
  type StellarParams,
} from '@/lib/physics/stellar';
import {
  PHYSICS_LAB_MODULES,
  RELATIVITY_LEARNING_SECTIONS,
  STELLAR_LEARNING_SECTIONS,
} from '@/lib/physics/lab-modules';
import type { CompanionContextPayload, PhysicsLabId } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PhysicsLabViewProps {
  activeLabId: PhysicsLabId;
  initialPresetId?: string | null;
  onBackToLanding?: () => void;
  onChangeLab: (labId: PhysicsLabId) => void;
  onSimulationInteract: () => void;
  onAskCompanion: (ctx: CompanionContextPayload) => void;
  onSyncContext?: (ctx: CompanionContextPayload | null) => void;
}

const ORBITAL_QUICK_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  params: OrbitalDynamicsParams;
}> = [
  {
    id: 'earth',
    label: 'Earth Circular (1 AU)',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 29.78,
      simulationSpeed: 1.0,
    },
  },
  {
    id: 'elliptical',
    label: 'Stretched Ellipse',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 36.2,
      simulationSpeed: 1.25,
    },
  },
  {
    id: 'escape',
    label: 'Hyperbolic Escape',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 45.0,
      simulationSpeed: 1.0,
    },
  },
  {
    id: 'jupiter',
    label: 'Outer Orbit (2.4 AU)',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 2.4,
      initialVelocityKmS: 19.2,
      simulationSpeed: 2.0,
    },
  },
];

const LENSING_QUICK_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  params: LensingParams;
}> = [
  {
    id: 'double-image',
    label: 'Double Image',
    params: DEFAULT_LENSING_PARAMS,
  },
  {
    id: 'einstein-ring',
    label: 'Einstein Ring',
    params: {
      lensMass10e12Solar: 3.0,
      sourceOffsetArcsec: 0.0,
      rayCount: 11,
      lensingStrengthScale: 1.0,
    },
  },
  {
    id: 'weak-field',
    label: 'Weak Deflection',
    params: {
      lensMass10e12Solar: 1.0,
      sourceOffsetArcsec: 2.6,
      rayCount: 9,
      lensingStrengthScale: 1.0,
    },
  },
  {
    id: 'galaxy-cluster',
    label: 'Galaxy Cluster',
    params: {
      lensMass10e12Solar: 14.0,
      sourceOffsetArcsec: 1.1,
      rayCount: 13,
      lensingStrengthScale: 1.0,
    },
  },
];

const ORBITAL_PRESET_ALIASES: Record<string, string> = {
  sun: 'earth',
  mars: 'elliptical',
  mercury: 'elliptical',
  'trappist-1e': 'earth',
  'solar-system': 'earth',
};

const LENSING_PRESET_ALIASES: Record<string, string> = {
  'sgr-a': 'double-image',
  'sagittarius-a': 'double-image',
  m87: 'einstein-ring',
  'm87-star': 'einstein-ring',
};

const RELATIVITY_PRESET_ALIASES: Record<string, string> = {
  m87: 'm87-star',
  'sagittarius-a': 'sgr-a',
  'sgr-a-star': 'sgr-a',
};

const STELLAR_PRESET_ALIASES: Record<string, string> = {
  sun: 'sun-earth',
  'trappist-1': 'trappist-1-star',
  'trappist-1e': 'trappist-1-star',
  rigel: 'rigel-progenitor',
};

function formatScientific(val: number): string {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e5 || abs < 1e-3) {
    return val.toExponential(2);
  }
  if (abs >= 100) return val.toFixed(1);
  if (abs >= 10) return val.toFixed(2);
  return val.toFixed(3);
}

export default function PhysicsLabView({
  activeLabId,
  initialPresetId,
  onBackToLanding,
  onChangeLab,
  onSimulationInteract,
  onAskCompanion,
  onSyncContext,
}: PhysicsLabViewProps) {
  // 1. Orbital Mechanics State (Newtonian two-body Velocity-Verlet)
  const [orbitalParams, setOrbitalParams] = React.useState<OrbitalDynamicsParams>(() => {
    if (activeLabId === 'orbital' && initialPresetId) {
      const resolvedId = ORBITAL_PRESET_ALIASES[initialPresetId] ?? initialPresetId;
      const match = ORBITAL_QUICK_PRESETS.find((p) => p.id === resolvedId);
      if (match) return match.params;
    }
    return DEFAULT_ORBITAL_DYNAMICS_PARAMS;
  });
  const [orbitalPlaying, setOrbitalPlaying] = React.useState(true);
  const [orbitalResetSignal, setOrbitalResetSignal] = React.useState(0);
  const [showVectors, setShowVectors] = React.useState(true);
  const [showPredictedPath, setShowPredictedPath] = React.useState(true);
  const [activeOrbitalStepId, setActiveOrbitalStepId] = React.useState<string | null>(
    ORBITAL_GUIDED_EXPERIMENTS[0].id
  );
  const [liveOrbitalTelemetry, setLiveOrbitalTelemetry] =
    React.useState<OrbitalLiveTelemetry>({
      radiusAu: DEFAULT_ORBITAL_DYNAMICS_PARAMS.initialDistanceAu,
      speedKmS: DEFAULT_ORBITAL_DYNAMICS_PARAMS.initialVelocityKmS,
      accelerationMmS2: 5.93,
      specificEnergyKm2S2: -443.6,
      energyDriftPercent: 0,
      elapsedYears: 0,
      elapsedDays: 0,
      impacted: false,
    });

  // 2. Gravitational Lensing State
  const [lensingParams, setLensingParams] = React.useState<LensingParams>(() => {
    if (activeLabId === 'lensing' && initialPresetId) {
      const resolvedId = LENSING_PRESET_ALIASES[initialPresetId] ?? initialPresetId;
      const match = LENSING_QUICK_PRESETS.find((p) => p.id === resolvedId);
      if (match) return match.params;
    }
    return DEFAULT_LENSING_PARAMS;
  });
  const [lensingPlaying, setLensingPlaying] = React.useState(true);
  const [showApparentLines, setShowApparentLines] = React.useState(true);
  const [autoSweepSource, setAutoSweepSource] = React.useState(false);
  const [activeLensingStepId, setActiveLensingStepId] = React.useState<string | null>(null);

  // 3. Relativity Lab State
  const [relativityParams, setRelativityParams] = React.useState<RelativityParams>(() => {
    if (activeLabId === 'relativity' && initialPresetId) {
      const resolvedId = RELATIVITY_PRESET_ALIASES[initialPresetId] ?? initialPresetId;
      const found = RELATIVITY_PRESETS.find((p) => p.id === resolvedId);
      if (found) {
        return {
          massSolar: found.massSolar,
          observerDistanceRs: found.defaultDistanceRs,
        };
      }
    }
    return {
      massSolar: RELATIVITY_PRESETS[1].massSolar,
      observerDistanceRs: RELATIVITY_PRESETS[1].defaultDistanceRs,
    };
  });

  // 4. Stellar Lab State
  const [stellarParams, setStellarParams] = React.useState<StellarParams>(() => {
    if (activeLabId === 'stellar' && initialPresetId) {
      const resolvedId = STELLAR_PRESET_ALIASES[initialPresetId] ?? initialPresetId;
      const found = STELLAR_PRESETS.find((p) => p.id === resolvedId);
      if (found) return found.params;
    }
    return STELLAR_PRESETS[0].params;
  });

  // Deterministic derived physics outputs
  const orbitalSummary = React.useMemo(
    () => computeOrbitalAnalyticalSummary(orbitalParams),
    [orbitalParams]
  );
  const lensingMetrics = React.useMemo(
    () => computeLensingMetrics(lensingParams),
    [lensingParams]
  );
  const relativityMetrics = React.useMemo(
    () => computeRelativityMetrics(relativityParams),
    [relativityParams]
  );
  const stellarMetrics = React.useMemo(
    () => computeStellarMetrics(stellarParams),
    [stellarParams]
  );

  const activeModuleMeta =
    PHYSICS_LAB_MODULES.find((m) => m.id === activeLabId) ?? PHYSICS_LAB_MODULES[0];
  const logBhMass = Math.log10(Math.max(3, relativityParams.massSolar));

  const handleApplyOrbitalStep = (stepId: string) => {
    const step = ORBITAL_GUIDED_EXPERIMENTS.find((s) => s.id === stepId);
    if (!step) return;
    setOrbitalParams(step.params);
    setActiveOrbitalStepId(step.id);
    setOrbitalPlaying(true);
    setOrbitalResetSignal((n) => n + 1);
    onSimulationInteract();
  };

  const handleApplyLensingStep = (stepId: string) => {
    const step = LENSING_GUIDED_EXPERIMENTS.find((s) => s.id === stepId);
    if (!step) return;
    setAutoSweepSource(false);
    setLensingParams(step.params);
    setActiveLensingStepId(step.id);
    setLensingPlaying(true);
    onSimulationInteract();
  };

  const activeSimulationContext = React.useMemo<CompanionContextPayload>(
    (): CompanionContextPayload => {
    if (activeLabId === 'orbital') {
      return {
        sourceModule: 'physics',
        currentPage: '/physics-lab?lab=orbital',
        title: 'Orbital Mechanics Simulation',
        summary:
          'Deterministic Newtonian two-body Velocity-Verlet orbital mechanics simulation.',
        scientificFacts: [
          `Central Mass: ${orbitalParams.centralMassSolar.toFixed(2)} M☉`,
          `Initial Distance: ${orbitalParams.initialDistanceAu.toFixed(2)} AU`,
          `Initial Velocity: ${orbitalParams.initialVelocityKmS.toFixed(2)} km/s`,
        ],
        simulationSnapshot: {
          labName: 'Orbital Mechanics (Newtonian Two-Body)',
          parameters: {
            centralMass: `${orbitalParams.centralMassSolar.toFixed(2)} M☉`,
            initialDistance: `${orbitalParams.initialDistanceAu.toFixed(2)} AU`,
            initialVelocity: `${orbitalParams.initialVelocityKmS.toFixed(2)} km/s`,
          },
          computedResults: {
            orbitRegime: orbitalSummary.regime,
            eccentricity: orbitalSummary.eccentricity.toFixed(3),
            circularVelocity: `${orbitalSummary.circularVelocityKmS.toFixed(2)} km/s`,
            escapeVelocity: `${orbitalSummary.escapeVelocityKmS.toFixed(2)} km/s`,
            orbitalPeriod:
              orbitalSummary.orbitalPeriodYears !== null
                ? `${orbitalSummary.orbitalPeriodYears.toFixed(3)} yr`
                : 'Unbound (hyperbolic escape)',
            specificEnergy: `${orbitalSummary.specificEnergyKm2S2.toFixed(1)} km²/s²`,
          },
          assumptions: [...ORBITAL_DYNAMICS_ASSUMPTIONS],
        },
        suggestedPrompts: [
          'Why does increasing initial velocity stretch the opposite side of the orbit?',
          'What physically changes when specific orbital energy crosses zero?',
        ],
      };
    }

    if (activeLabId === 'lensing') {
      return {
        sourceModule: 'physics',
        currentPage: '/physics-lab?lab=lensing',
        title: 'Gravitational Lensing Simulation',
        summary:
          'Deterministic simplified weak-field point-mass gravitational lensing simulation.',
        scientificFacts: [
          `Lens Mass: ${lensingParams.lensMass10e12Solar.toFixed(1)} × 10¹² M☉`,
          `Source Offset: ${lensingParams.sourceOffsetArcsec.toFixed(2)} arcsec`,
          `Einstein Radius: ${lensingMetrics.einsteinRadiusArcsec.toFixed(2)} arcsec`,
        ],
        simulationSnapshot: {
          labName: 'Gravitational Lensing (Weak-Field Point-Mass)',
          parameters: {
            lensMass: `${lensingParams.lensMass10e12Solar.toFixed(1)} × 10¹² M☉`,
            sourceOffset: `${lensingParams.sourceOffsetArcsec.toFixed(2)} arcsec`,
            curvatureScale: `${lensingParams.lensingStrengthScale.toFixed(1)}×`,
          },
          computedResults: {
            regime: lensingMetrics.regime,
            einsteinRadius: `${lensingMetrics.einsteinRadiusArcsec.toFixed(2)} arcsec (${lensingMetrics.einsteinRadiusKpc.toFixed(1)} kpc)`,
            primaryImage: `${lensingMetrics.primaryImageArcsec.toFixed(2)} arcsec`,
            secondaryImage: `${lensingMetrics.secondaryImageArcsec.toFixed(2)} arcsec`,
            totalMagnification: `${lensingMetrics.totalMagnification.toFixed(2)}×`,
          },
          assumptions: [...LENSING_ASSUMPTIONS],
        },
        suggestedPrompts: [
          'Why does aligning the background source directly behind the lens produce an Einstein ring?',
          'How do astronomers use Einstein ring size to measure dark matter?',
        ],
      };
    }

    if (activeLabId === 'relativity') {
      return {
        sourceModule: 'physics',
        currentPage: '/physics-lab?lab=relativity',
        title: 'Schwarzschild Black Hole Relativity Simulation',
        summary:
          'Deterministic General Relativity calculator for a non-rotating Schwarzschild black hole.',
        scientificFacts: [
          `Black Hole Mass: ${formatScientific(relativityParams.massSolar)} M☉`,
          `Observer Radius: ${relativityParams.observerDistanceRs.toFixed(2)} R_s`,
        ],
        simulationSnapshot: {
          labName: 'Black Hole Relativity',
          parameters: {
            blackHoleMass: `${formatScientific(relativityParams.massSolar)} M☉`,
            observerDistance: `${relativityParams.observerDistanceRs.toFixed(2)} R_s`,
          },
          computedResults: {
            schwarzschildRadius: `${formatScientific(relativityMetrics.schwarzschildRadiusKm)} km`,
            timeDilationFactor: relativityMetrics.timeDilationFactor.toFixed(4),
            gravitationalRedshiftZ: relativityMetrics.gravitationalRedshiftZ.toFixed(3),
            escapeVelocity: `${(relativityMetrics.escapeVelocityFractionC * 100).toFixed(1)}% c`,
          },
          assumptions: RELATIVITY_ASSUMPTIONS,
        },
        suggestedPrompts: [
          'Why do supermassive black holes have gentler tidal forces at their horizon?',
          'What happens to a probe clock as it approaches 1.0 R_s?',
        ],
      };
    }

    return {
      sourceModule: 'physics',
      currentPage: '/physics-lab?lab=stellar',
      title: 'Stellar Evolution & Habitable Zone Simulation',
      summary:
        'Deterministic main-sequence mass-luminosity scaling and habitable zone bounds.',
      scientificFacts: [
        `Star Mass: ${stellarParams.massSolar.toFixed(2)} M☉`,
        `Planet Distance: ${stellarParams.planetDistanceAu.toFixed(3)} AU`,
      ],
      simulationSnapshot: {
        labName: 'Stellar & Habitable Zone',
        parameters: {
          starMass: `${stellarParams.massSolar.toFixed(2)} M☉`,
          planetDistance: `${stellarParams.planetDistanceAu.toFixed(3)} AU`,
          bondAlbedo: stellarParams.bondAlbedo.toFixed(2),
        },
        computedResults: {
          luminosity: `${formatScientific(stellarMetrics.luminositySolar)} L☉`,
          effectiveTemperature: `${Math.round(stellarMetrics.effectiveTempK)} K (${stellarMetrics.spectralClass})`,
          mainSequenceLifetime: `${formatScientific(stellarMetrics.mainSequenceLifetimeGyr)} Gyr`,
          planetEquilibriumTemp: `${Math.round(stellarMetrics.planetEquilibriumTempK)} K`,
        },
        assumptions: STELLAR_ASSUMPTIONS,
      },
      suggestedPrompts: [
        'Why does a small increase in stellar mass dramatically shorten a star’s lifetime?',
        'How does Bond albedo influence a planet’s bare equilibrium temperature?',
      ],
    };
  }, [
    activeLabId,
    orbitalParams,
    orbitalSummary,
    lensingParams,
    lensingMetrics,
    relativityParams,
    relativityMetrics,
    stellarParams,
    stellarMetrics,
  ]);

  React.useEffect(() => {
    if (!onSyncContext) return;
    onSyncContext(activeSimulationContext);
    return () => onSyncContext(null);
  }, [activeSimulationContext, onSyncContext]);

  const handleExplainSimulation = () => {
    onSimulationInteract();
    onAskCompanion(activeSimulationContext);
  };

  return (
    <section
      aria-label={`${activeModuleMeta.title} Simulation Workspace`}
      className="mx-auto max-w-[1360px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Back Bar & Simulation Module Switcher */}
      <div className="abyss-card relative flex flex-col gap-4 overflow-hidden rounded-[26px] px-5 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/14 blur-[90px]"
        />
        <div className="relative space-y-3">
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Physics Lab Simulations</span>
            </button>
          )}

          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#50C6E8] uppercase">
              Difficulty: {activeModuleMeta.difficulty} · {activeModuleMeta.subtitle}
            </p>
            <h1 className="abyss-hero-title mt-2 text-[clamp(1.6rem,3vw,2.25rem)] text-[#F5F4FF]">
              {activeModuleMeta.title}
            </h1>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Physics Simulation Modules"
          className="abyss-neumo-inset relative inline-flex max-w-full flex-wrap items-center gap-1 rounded-[16px] p-1.5"
        >
          {PHYSICS_LAB_MODULES.map((mod) => {
            const active = activeLabId === mod.id;
            return (
              <button
                key={mod.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onChangeLab(mod.id)}
                className={cn(
                  'shrink-0 rounded-[11px] px-3.5 py-2 text-xs font-semibold tracking-[0.01em] whitespace-nowrap transition-all duration-200',
                  active
                    ? 'abyss-liquid text-[#F5F4FF]'
                    : 'text-[#A5A7C4] hover:bg-[#17182B]/70 hover:text-[#F5F4FF]'
                )}
              >
                {mod.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Scientific Instrument Console */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Parameter & Playback Control Column */}
        <div className="abyss-card relative order-2 space-y-5 overflow-hidden rounded-[26px] p-5 lg:order-1 lg:col-span-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-16 h-52 w-52 rounded-full bg-[#6D4AFF]/12 blur-[80px]"
          />
          {activeLabId === 'orbital' && (
            <>
              <div>
                <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                  Orbital Parameters
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                  Adjust central star mass, launch velocity, initial distance, and playback
                  speed to observe how Newtonian orbits reshape in real time.
                </p>
              </div>

              {/* Quick Presets */}
              <div>
                <p className="mb-2 text-xs font-medium text-[#A5A7C4]">Quick Presets</p>
                <div className="flex flex-wrap gap-2">
                  {ORBITAL_QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setOrbitalParams(preset.params);
                        setActiveOrbitalStepId(null);
                        setOrbitalPlaying(true);
                        setOrbitalResetSignal((n) => n + 1);
                        onSimulationInteract();
                      }}
                      className="abyss-neumo abyss-neumo-hover rounded-xl px-3 py-1.5 text-xs text-[#F5F4FF]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders with Explicit Units */}
              <div className="space-y-4">
                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="orbit-central-mass" className="text-[#F5F4FF]">
                      Central Mass (M)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {orbitalParams.centralMassSolar.toFixed(2)} M☉
                    </span>
                  </div>
                  <input
                    id="orbit-central-mass"
                    type="range"
                    min={ORBITAL_DYNAMICS_LIMITS.centralMassSolar.min}
                    max={ORBITAL_DYNAMICS_LIMITS.centralMassSolar.max}
                    step={ORBITAL_DYNAMICS_LIMITS.centralMassSolar.step}
                    value={orbitalParams.centralMassSolar}
                    onChange={(e) => {
                      setActiveOrbitalStepId(null);
                      setOrbitalParams((p) => ({
                        ...p,
                        centralMassSolar: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                  <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#A5A7C4]/75">
                    <span>0.10 M☉</span>
                    <span>μ = {formatScientific(orbitalSummary.muKm3S2)} km³/s²</span>
                    <span>5.00 M☉</span>
                  </div>
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="orbit-init-velocity" className="text-[#F5F4FF]">
                      Initial Velocity (v₀)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {orbitalParams.initialVelocityKmS.toFixed(2)} km/s
                    </span>
                  </div>
                  <input
                    id="orbit-init-velocity"
                    type="range"
                    min={ORBITAL_DYNAMICS_LIMITS.initialVelocityKmS.min}
                    max={ORBITAL_DYNAMICS_LIMITS.initialVelocityKmS.max}
                    step={ORBITAL_DYNAMICS_LIMITS.initialVelocityKmS.step}
                    value={orbitalParams.initialVelocityKmS}
                    onChange={(e) => {
                      setActiveOrbitalStepId(null);
                      setOrbitalParams((p) => ({
                        ...p,
                        initialVelocityKmS: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                  <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#A5A7C4]/75">
                    <span>v_circ: {orbitalSummary.circularVelocityKmS.toFixed(1)}</span>
                    <span>v_esc: {orbitalSummary.escapeVelocityKmS.toFixed(1)} km/s</span>
                  </div>
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="orbit-init-distance" className="text-[#F5F4FF]">
                      Initial Distance (r₀)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {orbitalParams.initialDistanceAu.toFixed(2)} AU
                    </span>
                  </div>
                  <input
                    id="orbit-init-distance"
                    type="range"
                    min={ORBITAL_DYNAMICS_LIMITS.initialDistanceAu.min}
                    max={ORBITAL_DYNAMICS_LIMITS.initialDistanceAu.max}
                    step={ORBITAL_DYNAMICS_LIMITS.initialDistanceAu.step}
                    value={orbitalParams.initialDistanceAu}
                    onChange={(e) => {
                      setActiveOrbitalStepId(null);
                      setOrbitalParams((p) => ({
                        ...p,
                        initialDistanceAu: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="orbit-sim-speed" className="text-[#F5F4FF]">
                      Simulation Speed
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {orbitalParams.simulationSpeed.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    id="orbit-sim-speed"
                    type="range"
                    min={ORBITAL_DYNAMICS_LIMITS.simulationSpeed.min}
                    max={ORBITAL_DYNAMICS_LIMITS.simulationSpeed.max}
                    step={ORBITAL_DYNAMICS_LIMITS.simulationSpeed.step}
                    value={orbitalParams.simulationSpeed}
                    onChange={(e) => {
                      setOrbitalParams((p) => ({
                        ...p,
                        simulationSpeed: Number(e.target.value),
                      }));
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>
              </div>

              {/* Playback & Overlay Controls */}
              <div className="space-y-2.5 border-t border-[#A5A7C4]/14 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOrbitalPlaying((p) => !p)}
                    className="abyss-liquid inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {orbitalPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{orbitalPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOrbitalParams(DEFAULT_ORBITAL_DYNAMICS_PARAMS);
                      setActiveOrbitalStepId(ORBITAL_GUIDED_EXPERIMENTS[0].id);
                      setOrbitalPlaying(true);
                      setOrbitalResetSignal((n) => n + 1);
                    }}
                    aria-label="Reset orbital simulation"
                    className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={showVectors}
                    onClick={() => setShowVectors((v) => !v)}
                    className={cn(
                      'rounded-xl border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                      showVectors
                        ? 'border-[#50C6E8]/50 bg-[#50C6E8]/12 text-[#50C6E8] shadow-[inset_0_2px_6px_rgba(3,5,14,0.45)]'
                        : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
                    )}
                  >
                    Velocity &amp; Gravity Vectors
                  </button>
                  <button
                    type="button"
                    aria-pressed={showPredictedPath}
                    onClick={() => setShowPredictedPath((v) => !v)}
                    className={cn(
                      'rounded-xl border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                      showPredictedPath
                        ? 'border-[#A78BFA]/50 bg-[#A78BFA]/12 text-[#A78BFA] shadow-[inset_0_2px_6px_rgba(3,5,14,0.45)]'
                        : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
                    )}
                  >
                    Predicted Path
                  </button>
                </div>
              </div>
            </>
          )}

          {activeLabId === 'lensing' && (
            <>
              <div>
                <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                  Gravitational Lens Controls
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                  Vary central lens mass, background source alignment, and ray bundle
                  density to explore light deflection and Einstein ring formation.
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[#A5A7C4]">
                  Lensing Configurations
                </p>
                <div className="flex flex-wrap gap-2">
                  {LENSING_QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setAutoSweepSource(false);
                        setLensingParams(preset.params);
                        setActiveLensingStepId(null);
                        onSimulationInteract();
                      }}
                      className="abyss-neumo abyss-neumo-hover rounded-xl px-3 py-1.5 text-xs text-[#F5F4FF]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lens-mass-slider" className="text-[#F5F4FF]">
                      Central Lens Mass (M)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {lensingParams.lensMass10e12Solar.toFixed(1)} × 10¹² M☉
                    </span>
                  </div>
                  <input
                    id="lens-mass-slider"
                    type="range"
                    min={LENSING_LIMITS.lensMass10e12Solar.min}
                    max={LENSING_LIMITS.lensMass10e12Solar.max}
                    step={LENSING_LIMITS.lensMass10e12Solar.step}
                    value={lensingParams.lensMass10e12Solar}
                    onChange={(e) => {
                      setActiveLensingStepId(null);
                      setLensingParams((p) => ({
                        ...p,
                        lensMass10e12Solar: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                  <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#A5A7C4]/75">
                    <span>Galaxy (0.2×10¹²)</span>
                    <span>Cluster (25×10¹² M☉)</span>
                  </div>
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lens-offset-slider" className="text-[#F5F4FF]">
                      Source Alignment Offset (β)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {lensingParams.sourceOffsetArcsec.toFixed(2)}&quot;
                    </span>
                  </div>
                  <input
                    id="lens-offset-slider"
                    type="range"
                    min={LENSING_LIMITS.sourceOffsetArcsec.min}
                    max={LENSING_LIMITS.sourceOffsetArcsec.max}
                    step={LENSING_LIMITS.sourceOffsetArcsec.step}
                    value={lensingParams.sourceOffsetArcsec}
                    onChange={(e) => {
                      setAutoSweepSource(false);
                      setActiveLensingStepId(null);
                      setLensingParams((p) => ({
                        ...p,
                        sourceOffsetArcsec: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                  <div className="mt-0.5 flex justify-between font-mono text-[10px] text-[#A5A7C4]/75">
                    <span>−3.50&quot;</span>
                    <span>0.00&quot; (Einstein Ring)</span>
                    <span>+3.50&quot;</span>
                  </div>
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lens-strength-slider" className="text-[#F5F4FF]">
                      Lensing Strength Scale
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {lensingParams.lensingStrengthScale.toFixed(1)}×
                    </span>
                  </div>
                  <input
                    id="lens-strength-slider"
                    type="range"
                    min={LENSING_LIMITS.lensingStrengthScale.min}
                    max={LENSING_LIMITS.lensingStrengthScale.max}
                    step={LENSING_LIMITS.lensingStrengthScale.step}
                    value={lensingParams.lensingStrengthScale}
                    onChange={(e) => {
                      setActiveLensingStepId(null);
                      setLensingParams((p) => ({
                        ...p,
                        lensingStrengthScale: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lens-rays-slider" className="text-[#F5F4FF]">
                      Background Light Rays
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {lensingParams.rayCount} rays
                    </span>
                  </div>
                  <input
                    id="lens-rays-slider"
                    type="range"
                    min={LENSING_LIMITS.rayCount.min}
                    max={LENSING_LIMITS.rayCount.max}
                    step={LENSING_LIMITS.rayCount.step}
                    value={lensingParams.rayCount}
                    onChange={(e) => {
                      setLensingParams((p) => ({
                        ...p,
                        rayCount: Number(e.target.value),
                      }));
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>
              </div>

              {/* Animation & Overlay Controls */}
              <div className="space-y-2.5 border-t border-[#A5A7C4]/14 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLensingPlaying((p) => !p)}
                    className="abyss-liquid inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap text-[#F5F4FF] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {lensingPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{lensingPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAutoSweepSource(false);
                      setLensingParams(DEFAULT_LENSING_PARAMS);
                      setActiveLensingStepId(null);
                      setLensingPlaying(true);
                    }}
                    aria-label="Reset gravitational lensing parameters"
                    className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={autoSweepSource}
                    onClick={() => {
                      setAutoSweepSource((v) => !v);
                      if (!lensingPlaying) setLensingPlaying(true);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                      autoSweepSource
                        ? 'border-[#50C6E8]/50 bg-[#50C6E8]/12 text-[#50C6E8] shadow-[inset_0_2px_6px_rgba(3,5,14,0.45)]'
                        : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
                    )}
                  >
                    <Waves className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{autoSweepSource ? 'Sweeping Source' : 'Sweep Alignment'}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showApparentLines}
                    onClick={() => setShowApparentLines((v) => !v)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                      showApparentLines
                        ? 'border-[#A78BFA]/50 bg-[#A78BFA]/12 text-[#A78BFA] shadow-[inset_0_2px_6px_rgba(3,5,14,0.45)]'
                        : 'abyss-neumo abyss-neumo-hover text-[#A5A7C4] hover:text-[#F5F4FF]'
                    )}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Apparent Sightlines</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {activeLabId === 'relativity' && (
            <>
              <div>
                <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                  Schwarzschild Metric Controls
                </h2>
                <p className="mt-1 text-xs text-[#A5A7C4]">
                  Vary black hole mass and probe distance to measure relativistic curvature.
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[#A5A7C4]">
                  Observed Black Hole Presets
                </p>
                <div className="flex flex-wrap gap-2">
                  {RELATIVITY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setRelativityParams({
                          massSolar: preset.massSolar,
                          observerDistanceRs: preset.defaultDistanceRs,
                        });
                        onSimulationInteract();
                      }}
                      className="abyss-neumo abyss-neumo-hover rounded-xl px-3 py-1.5 text-xs text-[#F5F4FF]"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="bh-mass" className="text-[#F5F4FF]">
                      Black Hole Mass (Log₁₀ M☉)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {formatScientific(relativityParams.massSolar)} M☉
                    </span>
                  </div>
                  <input
                    id="bh-mass"
                    type="range"
                    min={0.5}
                    max={10.0}
                    step={0.05}
                    value={logBhMass}
                    onChange={(e) => {
                      const nextM = Math.pow(10, Number(e.target.value));
                      setRelativityParams((p) => ({ ...p, massSolar: nextM }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="bh-distance" className="text-[#F5F4FF]">
                      Probe Coordinate Distance (r / R_s)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {relativityParams.observerDistanceRs.toFixed(2)} R_s
                    </span>
                  </div>
                  <input
                    id="bh-distance"
                    type="range"
                    min={1.02}
                    max={12.0}
                    step={0.02}
                    value={relativityParams.observerDistanceRs}
                    onChange={(e) => {
                      setRelativityParams((p) => ({
                        ...p,
                        observerDistanceRs: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                  <p className="mt-1.5 text-[11px] text-[#A5A7C4]">
                    Regime:{' '}
                    <span className="font-medium text-[#E5A952]">
                      {relativityMetrics.zoneClassification}
                    </span>
                  </p>
                </div>
              </div>
            </>
          )}

          {activeLabId === 'stellar' && (
            <>
              <div>
                <h2 className="font-display text-base font-semibold text-[#F5F4FF]">
                  Stellar &amp; Planetary Controls
                </h2>
                <p className="mt-1 text-xs text-[#A5A7C4]">
                  Adjust main-sequence star mass, orbital separation, and planetary albedo.
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[#A5A7C4]">
                  Stellar System Presets
                </p>
                <div className="flex flex-wrap gap-2">
                  {STELLAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setStellarParams(preset.params);
                        onSimulationInteract();
                      }}
                      className="abyss-neumo abyss-neumo-hover rounded-xl px-3 py-1.5 text-xs text-[#F5F4FF]"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="star-mass" className="text-[#F5F4FF]">
                      Stellar Mass (M☉)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {stellarParams.massSolar.toFixed(2)} M☉
                    </span>
                  </div>
                  <input
                    id="star-mass"
                    type="range"
                    min={0.08}
                    max={25.0}
                    step={0.02}
                    value={stellarParams.massSolar}
                    onChange={(e) => {
                      setStellarParams((p) => ({
                        ...p,
                        massSolar: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="planet-dist" className="text-[#F5F4FF]">
                      Planet Distance (AU)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {stellarParams.planetDistanceAu.toFixed(3)} AU
                    </span>
                  </div>
                  <input
                    id="planet-dist"
                    type="range"
                    min={0.01}
                    max={25.0}
                    step={0.01}
                    value={stellarParams.planetDistanceAu}
                    onChange={(e) => {
                      setStellarParams((p) => ({
                        ...p,
                        planetDistanceAu: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl px-3.5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="planet-albedo" className="text-[#F5F4FF]">
                      Bond Albedo (Reflectivity)
                    </label>
                    <span className="font-mono text-[#50C6E8] tabular-nums">
                      {stellarParams.bondAlbedo.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="planet-albedo"
                    type="range"
                    min={0.0}
                    max={0.8}
                    step={0.02}
                    value={stellarParams.bondAlbedo}
                    onChange={(e) => {
                      setStellarParams((p) => ({
                        ...p,
                        bondAlbedo: Number(e.target.value),
                      }));
                      onSimulationInteract();
                    }}
                    className="mt-2 w-full accent-[#6D4AFF]"
                  />
                </div>
              </div>
            </>
          )}

          {/* Contextual Companion Action (explains deterministically computed results) */}
          <div className="border-t border-[#A5A7C4]/14 pt-4">
            <button
              type="button"
              onClick={handleExplainSimulation}
              className="abyss-neumo abyss-neumo-hover inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-[#F5F4FF]"
            >
              <MessageSquare className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              <span>Discuss Results with Companion</span>
            </button>
          </div>
        </div>

        {/* Right Visualization Stage + Deterministic Readouts */}
        <div className="order-1 space-y-5 lg:order-2 lg:col-span-8">
          {activeLabId === 'orbital' && (
            <>
              <OrbitalDynamicsCanvas
                params={orbitalParams}
                isPlaying={orbitalPlaying}
                resetSignal={orbitalResetSignal}
                showVectors={showVectors}
                showPredictedPath={showPredictedPath}
                onTelemetryUpdate={setLiveOrbitalTelemetry}
              />

              <div
                data-testid="orbital-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Instantaneous Speed (v)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#50C6E8] tabular-nums">
                    {liveOrbitalTelemetry.speedKmS.toFixed(2)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">km/s</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    r = {liveOrbitalTelemetry.radiusAu.toFixed(3)} AU
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Eccentricity (e)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {orbitalSummary.eccentricity.toFixed(3)}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#E5A952]">
                    {orbitalSummary.regime}
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Orbital Period (T)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {orbitalSummary.orbitalPeriodYears !== null ? (
                      <>
                        {orbitalSummary.orbitalPeriodYears.toFixed(2)}
                        <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">yr</span>
                      </>
                    ) : (
                      <span className="text-base text-[#E5A952]">Unbound</span>
                    )}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    {orbitalSummary.orbitalPeriodDays !== null
                      ? `${Math.round(orbitalSummary.orbitalPeriodDays).toLocaleString()} days`
                      : 'Hyperbolic escape'}
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Periapsis / Apoapsis</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                    {orbitalSummary.periapsisAu.toFixed(2)}
                    <span className="mx-1 text-[#A5A7C4]">/</span>
                    {orbitalSummary.apoapsisAu !== null
                      ? orbitalSummary.apoapsisAu.toFixed(2)
                      : '∞'}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">AU</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    Elapsed: {liveOrbitalTelemetry.elapsedYears.toFixed(2)} yr
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Specific Energy (ε)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {orbitalSummary.specificEnergyKm2S2 >= 0 ? '+' : ''}
                    {orbitalSummary.specificEnergyKm2S2.toFixed(1)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">km²/s²</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    Drift: {liveOrbitalTelemetry.energyDriftPercent.toFixed(3)}%
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Local Gravity (a_g)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {formatScientific(liveOrbitalTelemetry.accelerationMmS2)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">mm/s²</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    v_esc(r₀) = {orbitalSummary.escapeVelocityKmS.toFixed(1)} km/s
                  </p>
                </div>
              </div>
            </>
          )}

          {activeLabId === 'lensing' && (
            <>
              <GravitationalLensingCanvas
                params={lensingParams}
                isPlaying={lensingPlaying}
                showApparentLines={showApparentLines}
                autoSweepSource={autoSweepSource}
                onSweepOffsetChange={(nextOffset) =>
                  setLensingParams((p) => ({ ...p, sourceOffsetArcsec: nextOffset }))
                }
              />

              <div
                data-testid="lensing-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Einstein Radius (θ_E)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#50C6E8] tabular-nums">
                    {lensingMetrics.einsteinRadiusArcsec.toFixed(2)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">arcsec</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    R_E ≈ {lensingMetrics.einsteinRadiusKpc.toFixed(1)} kpc at 1 Gpc
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Lensing Regime</p>
                  <p className="mt-1 font-display text-base font-semibold text-[#E5A952]">
                    {lensingMetrics.regime}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    Alignment u = {lensingMetrics.normalizedOffsetU.toFixed(2)}
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Total Magnification (μ)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {lensingMetrics.totalMagnification.toFixed(2)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">× flux</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    μ₊ {lensingMetrics.primaryMagnification.toFixed(2)}× · μ₋{' '}
                    {lensingMetrics.secondaryMagnification.toFixed(2)}×
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Primary Image (θ₊)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#50C6E8] tabular-nums">
                    {lensingMetrics.primaryImageArcsec >= 0 ? '+' : ''}
                    {lensingMetrics.primaryImageArcsec.toFixed(2)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">arcsec</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Secondary Image (θ₋)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#E5A952] tabular-nums">
                    {lensingMetrics.secondaryImageArcsec >= 0 ? '+' : ''}
                    {lensingMetrics.secondaryImageArcsec.toFixed(2)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">arcsec</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Primary Deflection (α)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {lensingMetrics.peakDeflectionArcsec.toFixed(2)}
                    <span className="ml-1 text-xs font-normal text-[#A5A7C4]">arcsec</span>
                  </p>
                </div>
              </div>
            </>
          )}

          {activeLabId === 'relativity' && (
            <>
              <RelativityLabVisual
                params={relativityParams}
                metrics={relativityMetrics}
              />

              <div
                data-testid="relativity-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Schwarzschild Radius (R_s)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#E5A952] tabular-nums">
                    {formatScientific(relativityMetrics.schwarzschildRadiusKm)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">km</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Time Dilation (dτ / dt)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#50C6E8] tabular-nums">
                    {relativityMetrics.timeDilationFactor.toFixed(4)}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    {(relativityMetrics.properSecondsPerDistantHour / 60).toFixed(1)} min /
                    distant hr
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Gravitational Redshift (z)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {relativityMetrics.gravitationalRedshiftZ.toFixed(3)}
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Local Escape Velocity</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {(relativityMetrics.escapeVelocityFractionC * 100).toFixed(1)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">% c</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Tidal Gradient (across 2m)</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {formatScientific(relativityMetrics.tidalAcceleration2mMS2)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">m/s²</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Hawking Temperature</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {formatScientific(relativityMetrics.hawkingTemperatureKelvin)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">K</span>
                  </p>
                </div>
              </div>
            </>
          )}

          {activeLabId === 'stellar' && (
            <>
              <StellarLabVisual params={stellarParams} metrics={stellarMetrics} />

              <div
                data-testid="stellar-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Luminosity</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {formatScientific(stellarMetrics.luminositySolar)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">L☉</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Effective Temperature</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#E5A952] tabular-nums">
                    {Math.round(stellarMetrics.effectiveTempK).toLocaleString()}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">
                      K ({stellarMetrics.spectralClass})
                    </span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Main-Sequence Lifetime</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {formatScientific(stellarMetrics.mainSequenceLifetimeGyr)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">Gyr</span>
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4">
                  <p className="text-xs text-[#A5A7C4]">Planet Equilibrium Temp</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#50C6E8] tabular-nums">
                    {Math.round(stellarMetrics.planetEquilibriumTempK)}
                    <span className="ml-1.5 text-xs font-normal text-[#A5A7C4]">K</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A5A7C4] tabular-nums">
                    {Math.round(stellarMetrics.planetEquilibriumTempK - 273.15)} °C (bare)
                  </p>
                </div>

                <div className="abyss-card rounded-[18px] p-4 sm:col-span-2">
                  <p className="text-xs text-[#A5A7C4]">Stellar Remnant Endpoint</p>
                  <p className="mt-1 font-display text-base font-semibold text-[#F5F4FF]">
                    {stellarMetrics.evolutionaryEndpoint}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Structured 4-Part Learning Experience, Optional Guided Experiment & Assumptions */}
      {activeLabId === 'orbital' && (
        <SimulationLearningGuide
          learning={ORBITAL_LEARNING_SECTIONS}
          assumptions={ORBITAL_DYNAMICS_ASSUMPTIONS}
          guidedSteps={ORBITAL_GUIDED_EXPERIMENTS}
          activeStepId={activeOrbitalStepId}
          onApplyStep={handleApplyOrbitalStep}
        />
      )}

      {activeLabId === 'lensing' && (
        <SimulationLearningGuide
          learning={LENSING_LEARNING_SECTIONS}
          assumptions={LENSING_ASSUMPTIONS}
          guidedSteps={LENSING_GUIDED_EXPERIMENTS}
          activeStepId={activeLensingStepId}
          onApplyStep={handleApplyLensingStep}
        />
      )}

      {activeLabId === 'relativity' && (
        <SimulationLearningGuide
          learning={RELATIVITY_LEARNING_SECTIONS}
          assumptions={RELATIVITY_ASSUMPTIONS}
        />
      )}

      {activeLabId === 'stellar' && (
        <SimulationLearningGuide
          learning={STELLAR_LEARNING_SECTIONS}
          assumptions={STELLAR_ASSUMPTIONS}
        />
      )}
    </section>
  );
}
