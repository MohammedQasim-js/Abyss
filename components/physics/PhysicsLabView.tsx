'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Eye,
  Info,
  Maximize2,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Waves,
} from 'lucide-react';
import SimulationLearningGuide from '@/components/physics/SimulationLearningGuide';
import { cn } from '@/lib/utils';
import { GlassTooltip, Range, FloatingToolbar } from '@/components/ui';

function SimulationStageSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="abyss-glass-flat relative flex min-h-[380px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[4px] p-6 text-center"
    >
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-50"
      />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-[6px] border border-[#62c7d6]/25 bg-[#62c7d6]/10 text-[#62c7d6] shadow-[0_0_36px_-8px_rgba(98,_199,_214,0.55)]">
        <RefreshCw className="h-5 w-5 animate-spin" aria-hidden="true" />
      </span>
      <div className="relative space-y-1.5">
        <p className="font-mono text-xs tracking-[0.06em] text-[#f1e9d8]">{label}</p>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#96a1aa] uppercase">
          Compiling deterministic solver
        </p>
      </div>
      <div className="relative flex w-full max-w-[260px] flex-col gap-2" aria-hidden="true">
        <div className="h-1.5 w-full animate-pulse overflow-hidden rounded-full bg-[#62c7d6]/10">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#e3a64b]/70 via-[#e3a64b]/60 to-[#62c7d6]/70" />
        </div>
        <div className="h-1.5 w-4/5 animate-pulse rounded-full bg-[#96a1aa]/10" />
        <div className="h-1.5 w-3/5 animate-pulse rounded-full bg-[#96a1aa]/10" />
      </div>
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

const LAB_STAGE_ANNOTATION: Record<
  PhysicsLabId,
  { instrumentCode: string; formula: string; frame: string; solver: string }
> = {
  orbital: {
    instrumentCode: 'Instrument 01 · Newtonian Two-Body Solver',
    formula: 'F = GMm/r² · ε = v²/2 − μ/r',
    frame: '2D equatorial plane · AU / km·s⁻¹ / M☉',
    solver: 'Velocity-Verlet symplectic integrator',
  },
  lensing: {
    instrumentCode: 'Instrument 02 · Weak-Field Ray Optics',
    formula: 'θ_E ∝ √M · β = θ − θ_E²/θ',
    frame: 'Lens plane & telescope sky plane · arcsec / kpc',
    solver: 'Point-mass deflection solver',
  },
  relativity: {
    instrumentCode: 'Instrument 03 · Schwarzschild Metric',
    formula: 'R_s = 2GM/c² · dτ/dt = √(1 − R_s/r)',
    frame: 'Radial spacetime profile · R_s',
    solver: 'Exact non-rotating analytical metric',
  },
  stellar: {
    instrumentCode: 'Instrument 04 · Stellar Scaling Laws',
    formula: 'L ∝ M³·⁵ · T_eq = [L(1−A)/(16πσd²)]^¼',
    frame: 'Radial orbital cut · AU / M☉ / K',
    solver: 'Zero-age main-sequence scaling model',
  },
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

function AnimatedValue({
  children,
  valueKey,
  className,
}: {
  children: React.ReactNode;
  valueKey?: string | number;
  className?: string;
}) {
  if (valueKey === undefined) {
    return <span className={className}>{children}</span>;
  }
  return (
    <span key={String(valueKey)} className={cn('abyss-value-pop inline-block', className)}>
      {children}
    </span>
  );
}

function ControlSlider({
  id,
  label,
  tooltip,
  valueLabel,
  valueKey,
  minLabel,
  midLabel,
  maxLabel,
  footer,
  children,
}: {
  id: string;
  label: string;
  tooltip: string;
  valueLabel: React.ReactNode;
  valueKey: string | number;
  minLabel?: React.ReactNode;
  midLabel?: React.ReactNode;
  maxLabel?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="abyss-neumo-inset rounded-[6px] px-3.5 py-3 transition-shadow duration-300 focus-within:shadow-[inset_0_2px_6px_rgba(5,_8,_11,0.5),0_0_0_1px_rgba(98,_199,_214,0.22)]">
      <div className="flex items-center justify-between gap-3 text-xs">
        <GlassTooltip
          content={tooltip}
          side="top"
          className="w-[220px] max-w-[calc(100vw-1.5rem)] text-left leading-relaxed whitespace-normal"
        >
          <span className="inline-flex items-center gap-1.5">
            <label htmlFor={id} className="cursor-help text-[#f1e9d8]">
              {label}
            </label>
            <button
              type="button"
              aria-label={`Explain ${label}`}
              className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[#96a1aa]/70 transition-colors hover:text-[#62c7d6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#62c7d6]"
            >
              <Info className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        </GlassTooltip>
        <span className="shrink-0 font-mono text-[#62c7d6] tabular-nums">
          <AnimatedValue valueKey={valueKey}>{valueLabel}</AnimatedValue>
        </span>
      </div>
      {children}
      {(minLabel !== undefined || midLabel !== undefined || maxLabel !== undefined) && (
        <div className="mt-0.5 flex flex-wrap justify-between gap-x-2 font-mono text-[10px] text-[#96a1aa]/75">
          <span>{minLabel}</span>
          {midLabel !== undefined && <span className="text-[#96a1aa]/85">{midLabel}</span>}
          <span>{maxLabel}</span>
        </div>
      )}
      {footer}
    </div>
  );
}

function MetricCard({
  label,
  value,
  unit,
  sub,
  accent = 'text-[#f1e9d8]',
  subClassName,
  mono = true,
  animated = true,
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  sub?: React.ReactNode;
  accent?: string;
  subClassName?: string;
  mono?: boolean;
  animated?: boolean;
  className?: string;
}) {
  const valueText = typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
  return (
    <div
      className={cn(
        'abyss-card group relative overflow-hidden rounded-[4px] p-4 transition-colors duration-300 hover:border-[#62c7d6]/25',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#62c7d6]/45 to-transparent opacity-60"
      />
      <p className="font-mono text-[10px] leading-snug tracking-[0.08em] text-[#96a1aa] uppercase">
        {label}
      </p>
      <p
        className={cn(
          'mt-1.5 tabular-nums',
          mono ? 'font-mono text-xl font-semibold' : 'font-display text-base font-semibold',
          accent
        )}
      >
        <AnimatedValue valueKey={animated ? (valueText ?? label) : undefined}>{value}</AnimatedValue>
        {unit && <span className="ml-1.5 text-xs font-normal text-[#96a1aa]">{unit}</span>}
      </p>
      {sub && (
        <p
          className={cn(
            'mt-1 font-mono text-[11px] leading-snug text-[#96a1aa] tabular-nums',
            subClassName
          )}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

class StageErrorBoundary extends React.Component<
  { children: React.ReactNode; labTitle: string },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-[340px] w-full flex-col items-center justify-center gap-3 rounded-[4px] border border-rose-400/25 bg-[#0e141a]/80 p-6 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-[6px] bg-rose-500/12 text-rose-300">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-[#f1e9d8]">
              {this.props.labTitle} visualization could not load
            </p>
            <p className="max-w-md text-xs leading-relaxed text-[#96a1aa]">
              The deterministic solver is still available. Retry the visualization or switch
              instruments from the catalogue bar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-[4px] px-4 text-xs font-medium text-[#f1e9d8]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
            <span>Retry Visualization</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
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
  const activeModuleIndex = PHYSICS_LAB_MODULES.findIndex((m) => m.id === activeLabId);
  const logBhMass = Math.log10(Math.max(3, relativityParams.massSolar));

  // Stage fullscreen (native Fullscreen API + fixed-inset fallback)
  const stageShellRef = React.useRef<HTMLDivElement>(null);
  const [fallbackFullscreen, setFallbackFullscreen] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const handleToggleFullscreen = React.useCallback(async () => {
    const el = stageShellRef.current;
    if (!el) return;

    if (fallbackFullscreen) {
      setFallbackFullscreen(false);
      setIsFullscreen(false);
      return;
    }

    if (document.fullscreenElement === el) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsFullscreen(false);
      }
      return;
    }

    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
        return;
      }
    } catch {
      // Embedded environments may block native fullscreen; fall back cleanly.
    }
    setFallbackFullscreen(true);
    setIsFullscreen(true);
  }, [fallbackFullscreen]);

  React.useEffect(() => {
    const el = stageShellRef.current;
    const onFullscreenChange = () => {
      const active = !!el && document.fullscreenElement === el;
      if (active) {
        setIsFullscreen(true);
        setFallbackFullscreen(false);
      } else if (!fallbackFullscreen) {
        setIsFullscreen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && fallbackFullscreen) {
        setFallbackFullscreen(false);
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fallbackFullscreen]);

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

  const annotation = LAB_STAGE_ANNOTATION[activeLabId];
  const isPlaybackLab = activeLabId === 'orbital' || activeLabId === 'lensing';
  const isStageRunning =
    activeLabId === 'orbital'
      ? orbitalPlaying
      : activeLabId === 'lensing'
        ? lensingPlaying
        : true;
  const stageStatusLabel = isPlaybackLab
    ? isStageRunning
      ? 'Playback live'
      : 'Playback paused'
    : 'Analytical readout';

  return (
    <section
      aria-label={`${activeModuleMeta.title} Simulation Workspace`}
      className="abyss-stage-host relative isolate mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 lg:space-y-7 lg:px-8 lg:py-8"
    >
      {/* Ambient instrumentation glow behind glass panels */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="abyss-animate-glow absolute top-56 -left-24 h-80 w-80 rounded-full bg-[#e3a64b]/16 blur-[120px]" />
        <div className="absolute top-24 right-0 h-72 w-72 rounded-full bg-[#62c7d6]/10 blur-[110px]" />
      </div>

      {/* Observatory Instrument Header & Module Switcher */}
      <div className="abyss-card relative isolate flex flex-col gap-5 overflow-hidden rounded-[4px] px-5 py-5 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 -z-10 h-56 w-56 rounded-full bg-[#e3a64b]/14 blur-[90px]"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-3xl space-y-3">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#96a1aa] transition-colors hover:text-[#f1e9d8]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Physics Lab Simulations</span>
              </button>
            )}

            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#62c7d6] uppercase">
                Instrument 0{activeModuleIndex >= 0 ? activeModuleIndex + 1 : 1} / 0
                {PHYSICS_LAB_MODULES.length} · {activeModuleMeta.difficulty} ·{' '}
                {activeModuleMeta.subtitle}
              </p>
              <h1 className="abyss-hero-title mt-2 text-[clamp(1.7rem,3vw,2.4rem)] text-[#f1e9d8]">
                {activeModuleMeta.title}
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#96a1aa] sm:text-sm">
                {activeModuleMeta.teaches}
              </p>
            </div>
          </div>

          <div className="abyss-neumo-inset hidden shrink-0 rounded-[6px] px-4 py-3 text-right sm:block">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#96a1aa] uppercase">
              Active solver
            </p>
            <p className="mt-1 font-mono text-xs text-[#62c7d6]">{annotation.solver}</p>
            <p className="mt-1 font-mono text-[10px] text-[#96a1aa]/75">{annotation.frame}</p>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-[#96a1aa]/12 pt-4">
          <div
            role="group"
            aria-label="Physics Simulation Modules"
            className="abyss-segmented relative max-w-full flex-wrap"
          >
            {PHYSICS_LAB_MODULES.map((mod) => {
              const active = activeLabId === mod.id;
              return (
                <button
                  key={mod.id}
                  aria-pressed={active}
                  type="button"
                  title={mod.subtitle}
                  onClick={() => onChangeLab(mod.id)}
                  className="abyss-segmented-item shrink-0 px-3.5 py-2 text-xs"
                >
                  {mod.title}
                </button>
              );
            })}
          </div>
          <span className="abyss-pill hidden rounded-full px-3 py-1.5 font-mono text-[10px] text-[#96a1aa] lg:inline-flex">
            {activeModuleMeta.durationLabel}
          </span>
        </div>
      </div>

      {/* Main Split Scientific Instrument Console: Stage + Side Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Large Visualization Stage + Deterministic Readouts */}
        <div className="order-1 min-w-0 space-y-5 lg:col-span-8">
          <div
            ref={stageShellRef}
            data-stage-shell=""
            data-stage-fullscreen={isFullscreen ? 'true' : 'false'}
            className="abyss-stage-shell abyss-glass relative isolate scroll-mt-24 rounded-[4px] p-2.5 transition-shadow duration-300 sm:p-3"
          >
            {/* Stage HUD Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 pb-2.5">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#8ad6e2] uppercase">
                  <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                    {isStageRunning && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62c7d6] opacity-60" />
                    )}
                    <span
                      className={cn(
                        'relative inline-flex h-1.5 w-1.5 rounded-full',
                        isStageRunning ? 'bg-[#62c7d6]' : 'bg-[#e3a64b]'
                      )}
                    />
                  </span>
                  {annotation.instrumentCode}
                </span>
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 font-mono text-[10px] whitespace-nowrap',
                    isPlaybackLab && !isStageRunning
                      ? 'border-[#e3a64b]/35 bg-[#e3a64b]/10 text-[#e3a64b]'
                      : 'border-[#62c7d6]/25 bg-[#62c7d6]/08 text-[#8ad6e2]'
                  )}
                >
                  {stageStatusLabel}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[10px] tracking-[0.12em] text-[#96a1aa] uppercase sm:inline">
                  {annotation.frame}
                </span>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  data-testid="physics-stage-fullscreen"
                  aria-label={
                    isFullscreen
                      ? 'Exit fullscreen simulation view'
                      : 'Enter fullscreen simulation view'
                  }
                  title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen stage'}
                  className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3 text-[11px] font-medium whitespace-nowrap text-[#f1e9d8]"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive Simulation Stage */}
            <div className="abyss-stage-viewport relative overflow-hidden rounded-[4px]">
              <StageErrorBoundary key={activeLabId} labTitle={activeModuleMeta.title}>
                {activeLabId === 'orbital' && (
                  <OrbitalDynamicsCanvas
                    params={orbitalParams}
                    isPlaying={orbitalPlaying}
                    resetSignal={orbitalResetSignal}
                    showVectors={showVectors}
                    showPredictedPath={showPredictedPath}
                    onTelemetryUpdate={setLiveOrbitalTelemetry}
                  />
                )}

                {activeLabId === 'lensing' && (
                  <GravitationalLensingCanvas
                    params={lensingParams}
                    isPlaying={lensingPlaying}
                    showApparentLines={showApparentLines}
                    autoSweepSource={autoSweepSource}
                    onSweepOffsetChange={(nextOffset) =>
                      setLensingParams((p) => ({ ...p, sourceOffsetArcsec: nextOffset }))
                    }
                  />
                )}

                {activeLabId === 'relativity' && (
                  <RelativityLabVisual
                    params={relativityParams}
                    metrics={relativityMetrics}
                  />
                )}

                {activeLabId === 'stellar' && (
                  <StellarLabVisual params={stellarParams} metrics={stellarMetrics} />
                )}
              </StageErrorBoundary>
            </div>

            {/* Scientific Annotation Footer */}
            <div className="abyss-stage-annotation flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-2 pt-3 pb-1 text-[11px] leading-snug text-[#96a1aa]">
              <span className="inline-flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#62c7d6]" aria-hidden="true" />
                <span>{activeModuleMeta.modelSummary}</span>
              </span>
              <span className="font-mono text-[#8ad6e2]/90">{annotation.formula}</span>
            </div>
          </div>

          {/* Deterministic Readout Metrics */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="abyss-eyebrow flex items-center gap-2 !text-[10px]">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                Deterministic Readouts
              </p>
              <span className="font-mono text-[10px] tracking-[0.1em] text-[#96a1aa]/70 uppercase">
                {activeModuleMeta.difficulty} · live values update from model
              </span>
            </div>

            {activeLabId === 'orbital' && (
              <div
                data-testid="orbital-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <MetricCard
                  label="Instantaneous Speed (v)"
                  value={liveOrbitalTelemetry.speedKmS.toFixed(2)}
                  unit="km/s"
                  sub={`r = ${liveOrbitalTelemetry.radiusAu.toFixed(3)} AU`}
                  accent="text-[#62c7d6]"
                  animated={false}
                />
                <MetricCard
                  label="Eccentricity (e)"
                  value={orbitalSummary.eccentricity.toFixed(3)}
                  sub={orbitalSummary.regime}
                  subClassName="text-[#e3a64b]"
                />
                <MetricCard
                  label="Orbital Period (T)"
                  value={
                    orbitalSummary.orbitalPeriodYears !== null
                      ? orbitalSummary.orbitalPeriodYears.toFixed(2)
                      : 'Unbound'
                  }
                  unit={orbitalSummary.orbitalPeriodYears !== null ? 'yr' : undefined}
                  accent={
                    orbitalSummary.orbitalPeriodYears !== null
                      ? 'text-[#f1e9d8]'
                      : 'text-[#e3a64b]'
                  }
                  mono={orbitalSummary.orbitalPeriodYears !== null}
                  sub={
                    orbitalSummary.orbitalPeriodDays !== null
                      ? `${Math.round(orbitalSummary.orbitalPeriodDays).toLocaleString()} days`
                      : 'Hyperbolic escape'
                  }
                />
                <MetricCard
                  label="Periapsis / Apoapsis"
                  value={`${orbitalSummary.periapsisAu.toFixed(2)} / ${
                    orbitalSummary.apoapsisAu !== null
                      ? orbitalSummary.apoapsisAu.toFixed(2)
                      : '∞'
                  }`}
                  unit="AU"
                  sub={`Elapsed: ${liveOrbitalTelemetry.elapsedYears.toFixed(2)} yr`}
                />
                <MetricCard
                  label="Specific Energy (ε)"
                  value={`${orbitalSummary.specificEnergyKm2S2 >= 0 ? '+' : ''}${orbitalSummary.specificEnergyKm2S2.toFixed(1)}`}
                  unit="km²/s²"
                  sub={`Drift: ${liveOrbitalTelemetry.energyDriftPercent.toFixed(3)}%`}
                />
                <MetricCard
                  label="Local Gravity (a_g)"
                  value={formatScientific(liveOrbitalTelemetry.accelerationMmS2)}
                  unit="mm/s²"
                  sub={`v_esc(r₀) = ${orbitalSummary.escapeVelocityKmS.toFixed(1)} km/s`}
                  animated={false}
                />
              </div>
            )}

            {activeLabId === 'lensing' && (
              <div
                data-testid="lensing-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <MetricCard
                  label="Einstein Radius (θ_E)"
                  value={lensingMetrics.einsteinRadiusArcsec.toFixed(2)}
                  unit="arcsec"
                  accent="text-[#62c7d6]"
                  sub={`R_E ≈ ${lensingMetrics.einsteinRadiusKpc.toFixed(1)} kpc at 1 Gpc`}
                  animated={!autoSweepSource}
                />
                <MetricCard
                  label="Lensing Regime"
                  value={lensingMetrics.regime}
                  accent="text-[#e3a64b]"
                  mono={false}
                  sub={`Alignment u = ${lensingMetrics.normalizedOffsetU.toFixed(2)}`}
                  animated={!autoSweepSource}
                />
                <MetricCard
                  label="Total Magnification (μ)"
                  value={lensingMetrics.totalMagnification.toFixed(2)}
                  unit="× flux"
                  sub={`μ₊ ${lensingMetrics.primaryMagnification.toFixed(2)}× · μ₋ ${lensingMetrics.secondaryMagnification.toFixed(2)}×`}
                  animated={!autoSweepSource}
                />
                <MetricCard
                  label="Primary Image (θ₊)"
                  value={`${lensingMetrics.primaryImageArcsec >= 0 ? '+' : ''}${lensingMetrics.primaryImageArcsec.toFixed(2)}`}
                  unit="arcsec"
                  accent="text-[#62c7d6]"
                  animated={!autoSweepSource}
                />
                <MetricCard
                  label="Secondary Image (θ₋)"
                  value={`${lensingMetrics.secondaryImageArcsec >= 0 ? '+' : ''}${lensingMetrics.secondaryImageArcsec.toFixed(2)}`}
                  unit="arcsec"
                  accent="text-[#e3a64b]"
                  animated={!autoSweepSource}
                />
                <MetricCard
                  label="Primary Deflection (α)"
                  value={lensingMetrics.peakDeflectionArcsec.toFixed(2)}
                  unit="arcsec"
                  animated={!autoSweepSource}
                />
              </div>
            )}

            {activeLabId === 'relativity' && (
              <div
                data-testid="relativity-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <MetricCard
                  label="Schwarzschild Radius (R_s)"
                  value={formatScientific(relativityMetrics.schwarzschildRadiusKm)}
                  unit="km"
                  accent="text-[#e3a64b]"
                />
                <MetricCard
                  label="Time Dilation (dτ / dt)"
                  value={relativityMetrics.timeDilationFactor.toFixed(4)}
                  accent="text-[#62c7d6]"
                  sub={`${(relativityMetrics.properSecondsPerDistantHour / 60).toFixed(1)} min / distant hr`}
                />
                <MetricCard
                  label="Gravitational Redshift (z)"
                  value={relativityMetrics.gravitationalRedshiftZ.toFixed(3)}
                />
                <MetricCard
                  label="Local Escape Velocity"
                  value={(relativityMetrics.escapeVelocityFractionC * 100).toFixed(1)}
                  unit="% c"
                />
                <MetricCard
                  label="Tidal Gradient (across 2m)"
                  value={formatScientific(relativityMetrics.tidalAcceleration2mMS2)}
                  unit="m/s²"
                />
                <MetricCard
                  label="Hawking Temperature"
                  value={formatScientific(relativityMetrics.hawkingTemperatureKelvin)}
                  unit="K"
                />
              </div>
            )}

            {activeLabId === 'stellar' && (
              <div
                data-testid="stellar-metrics-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <MetricCard
                  label="Luminosity"
                  value={formatScientific(stellarMetrics.luminositySolar)}
                  unit="L☉"
                />
                <MetricCard
                  label="Effective Temperature"
                  value={Math.round(stellarMetrics.effectiveTempK).toLocaleString()}
                  unit={`K (${stellarMetrics.spectralClass})`}
                  accent="text-[#e3a64b]"
                />
                <MetricCard
                  label="Main-Sequence Lifetime"
                  value={formatScientific(stellarMetrics.mainSequenceLifetimeGyr)}
                  unit="Gyr"
                />
                <MetricCard
                  label="Planet Equilibrium Temp"
                  value={Math.round(stellarMetrics.planetEquilibriumTempK)}
                  unit="K"
                  accent="text-[#62c7d6]"
                  sub={`${Math.round(stellarMetrics.planetEquilibriumTempK - 273.15)} °C (bare)`}
                />
                <MetricCard
                  label="Stellar Remnant Endpoint"
                  value={stellarMetrics.evolutionaryEndpoint}
                  mono={false}
                  className="col-span-2 sm:col-span-2"
                />
              </div>
            )}
          </div>
        </div>

        {/* Side Parameter & Playback Glass Console */}
        <div className="order-2 min-w-0 lg:col-span-4">
          <div className="abyss-glass relative isolate space-y-5 overflow-visible rounded-[4px] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-16 -z-10 h-52 w-52 rounded-full bg-[#e3a64b]/12 blur-[80px]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="abyss-eyebrow flex items-center gap-2 !text-[10px]">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Control Console
              </p>
              <span className="abyss-pill rounded-full px-2.5 py-1 font-mono text-[10px] text-[#96a1aa]">
                {activeModuleMeta.difficulty}
              </span>
            </div>

            {activeLabId === 'orbital' && (
              <>
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8]">
                    Orbital Parameters
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#96a1aa]">
                    Adjust central star mass, launch velocity, initial distance, and playback
                    speed to observe how Newtonian orbits reshape in real time.
                  </p>
                </div>

                {/* Quick Presets */}
                <div className="abyss-neumo-inset rounded-[6px] p-3">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                    Quick Presets
                  </p>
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
                        className="abyss-neumo abyss-neumo-hover rounded-[4px] px-2.5 py-1.5 text-[11px] text-[#f1e9d8]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders with Explicit Units */}
                <div className="space-y-3">
                  <ControlSlider
                    id="orbit-central-mass"
                    label="Central Mass (M)"
                    tooltip="Central star mass M sets the gravitational parameter μ = GM. A larger mass deepens the potential well and raises both circular and escape speeds at a given radius."
                    valueLabel={`${orbitalParams.centralMassSolar.toFixed(2)} M☉`}
                    valueKey={orbitalParams.centralMassSolar}
                    minLabel={`${ORBITAL_DYNAMICS_LIMITS.centralMassSolar.min.toFixed(2)} M☉`}
                    midLabel={`μ = ${formatScientific(orbitalSummary.muKm3S2)} km³/s²`}
                    maxLabel={`${ORBITAL_DYNAMICS_LIMITS.centralMassSolar.max.toFixed(2)} M☉`}
                  >
                    <Range
                      id="orbit-central-mass"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="orbit-init-velocity"
                    label="Initial Velocity (v₀)"
                    tooltip="Tangential launch speed v₀ at r₀. Below circular speed the orbit is elliptical; exactly circular speed gives a circle; at escape speed the trajectory becomes parabolic or hyperbolic."
                    valueLabel={`${orbitalParams.initialVelocityKmS.toFixed(2)} km/s`}
                    valueKey={orbitalParams.initialVelocityKmS}
                    minLabel={`v_circ: ${orbitalSummary.circularVelocityKmS.toFixed(1)}`}
                    maxLabel={`v_esc: ${orbitalSummary.escapeVelocityKmS.toFixed(1)} km/s`}
                  >
                    <Range
                      id="orbit-init-velocity"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="orbit-init-distance"
                    label="Initial Distance (r₀)"
                    tooltip="Starting radial distance from the central star. Moving r₀ changes the local circular speed v_circ = √(μ/r₀) and escape speed v_esc = √(2μ/r₀)."
                    valueLabel={`${orbitalParams.initialDistanceAu.toFixed(2)} AU`}
                    valueKey={orbitalParams.initialDistanceAu}
                    minLabel={`${ORBITAL_DYNAMICS_LIMITS.initialDistanceAu.min.toFixed(2)} AU`}
                    maxLabel={`${ORBITAL_DYNAMICS_LIMITS.initialDistanceAu.max.toFixed(2)} AU`}
                  >
                    <Range
                      id="orbit-init-distance"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="orbit-sim-speed"
                    label="Simulation Speed"
                    tooltip="Time-lapse multiplier for the visual integrator only. It changes how fast the orbit plays on screen without altering the physical orbit, speeds, or specific energy."
                    valueLabel={`${orbitalParams.simulationSpeed.toFixed(2)}×`}
                    valueKey={orbitalParams.simulationSpeed}
                    minLabel={`${ORBITAL_DYNAMICS_LIMITS.simulationSpeed.min.toFixed(2)}×`}
                    maxLabel={`${ORBITAL_DYNAMICS_LIMITS.simulationSpeed.max.toFixed(2)}×`}
                  >
                    <Range
                      id="orbit-sim-speed"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>
                </div>

                {/* Playback & Overlay Controls */}
                <div className="space-y-2.5 border-t border-[#96a1aa]/14 pt-4">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                    Playback &amp; Overlays
                  </p>
                  <FloatingToolbar
                    label="Orbital simulation playback"
                    className="flex-wrap gap-2 p-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => setOrbitalPlaying((p) => !p)}
                      className="abyss-liquid inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-semibold whitespace-nowrap text-[#f1e9d8] transition-transform duration-200 hover:-translate-y-0.5"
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
                      className="abyss-neumo abyss-neumo-hover inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </FloatingToolbar>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={showVectors}
                      title="Overlay instantaneous velocity and gravitational force vectors"
                      onClick={() => setShowVectors((v) => !v)}
                      className={cn(
                        'min-h-[36px] rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                        showVectors
                          ? 'border-[#62c7d6]/50 bg-[#62c7d6]/12 text-[#62c7d6] shadow-[inset_0_2px_6px_rgba(5,_8,_11,0.45)]'
                          : 'abyss-neumo abyss-neumo-hover text-[#96a1aa] hover:text-[#f1e9d8]'
                      )}
                    >
                      Velocity &amp; Gravity Vectors
                    </button>
                    <button
                      type="button"
                      aria-pressed={showPredictedPath}
                      title="Show the analytical conic-section prediction alongside the simulated path"
                      onClick={() => setShowPredictedPath((v) => !v)}
                      className={cn(
                        'min-h-[36px] rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                        showPredictedPath
                          ? 'border-[#e3a64b]/50 bg-[#e3a64b]/12 text-[#e3a64b] shadow-[inset_0_2px_6px_rgba(5,_8,_11,0.45)]'
                          : 'abyss-neumo abyss-neumo-hover text-[#96a1aa] hover:text-[#f1e9d8]'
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
                  <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8]">
                    Gravitational Lens Controls
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#96a1aa]">
                    Vary central lens mass, background source alignment, and ray bundle
                    density to explore light deflection and Einstein ring formation.
                  </p>
                </div>

                <div className="abyss-neumo-inset rounded-[6px] p-3">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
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
                        className="abyss-neumo abyss-neumo-hover rounded-[4px] px-2.5 py-1.5 text-[11px] text-[#f1e9d8]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <ControlSlider
                    id="lens-mass-slider"
                    label="Central Lens Mass (M)"
                    tooltip="Mass of the foreground lens in 10¹² solar masses. The Einstein radius scales as θ_E ∝ √M, so a heavier galaxy cluster produces a wider ring and stronger magnification."
                    valueLabel={`${lensingParams.lensMass10e12Solar.toFixed(1)} × 10¹² M☉`}
                    valueKey={lensingParams.lensMass10e12Solar}
                    minLabel="Galaxy (0.2×10¹²)"
                    maxLabel="Cluster (25×10¹² M☉)"
                  >
                    <Range
                      id="lens-mass-slider"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="lens-offset-slider"
                    label="Source Alignment Offset (β)"
                    tooltip="Angular separation β between the background source and the lens axis. Directly behind the lens (β = 0) the lensed images merge into a complete Einstein ring."
                    valueLabel={`${lensingParams.sourceOffsetArcsec.toFixed(2)}"`}
                    valueKey={lensingParams.sourceOffsetArcsec}
                    minLabel="−3.50&quot;"
                    midLabel="0.00&quot; (Einstein Ring)"
                    maxLabel="+3.50&quot;"
                  >
                    <Range
                      id="lens-offset-slider"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="lens-strength-slider"
                    label="Lensing Strength Scale"
                    tooltip="Multiplier applied to the simplified lensing deflection in this model. It lets you explore stronger or weaker curvature without changing the lens mass."
                    valueLabel={`${lensingParams.lensingStrengthScale.toFixed(1)}×`}
                    valueKey={lensingParams.lensingStrengthScale}
                    minLabel={`${LENSING_LIMITS.lensingStrengthScale.min.toFixed(1)}×`}
                    maxLabel={`${LENSING_LIMITS.lensingStrengthScale.max.toFixed(1)}×`}
                  >
                    <Range
                      id="lens-strength-slider"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="lens-rays-slider"
                    label="Background Light Rays"
                    tooltip="Number of background light rays traced across the deflection plane. More rays sample the lensed field more densely without changing the lens solution."
                    valueLabel={`${lensingParams.rayCount} rays`}
                    valueKey={lensingParams.rayCount}
                    minLabel={`${LENSING_LIMITS.rayCount.min} rays`}
                    maxLabel={`${LENSING_LIMITS.rayCount.max} rays`}
                  >
                    <Range
                      id="lens-rays-slider"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>
                </div>

                {/* Animation & Overlay Controls */}
                <div className="space-y-2.5 border-t border-[#96a1aa]/14 pt-4">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
                    Playback &amp; Overlays
                  </p>
                  <FloatingToolbar
                    label="Gravitational lensing playback"
                    className="flex-wrap gap-2 p-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => setLensingPlaying((p) => !p)}
                      className="abyss-liquid inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-semibold whitespace-nowrap text-[#f1e9d8] transition-transform duration-200 hover:-translate-y-0.5"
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
                      className="abyss-neumo abyss-neumo-hover inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </FloatingToolbar>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={autoSweepSource}
                      title="Continuously sweep the background source offset to watch arcs merge into a ring"
                      onClick={() => {
                        setAutoSweepSource((v) => !v);
                        if (!lensingPlaying) setLensingPlaying(true);
                      }}
                      className={cn(
                        'inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                        autoSweepSource
                          ? 'border-[#62c7d6]/50 bg-[#62c7d6]/12 text-[#62c7d6] shadow-[inset_0_2px_6px_rgba(5,_8,_11,0.45)]'
                          : 'abyss-neumo abyss-neumo-hover text-[#96a1aa] hover:text-[#f1e9d8]'
                      )}
                    >
                      <Waves className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{autoSweepSource ? 'Sweeping Source' : 'Sweep Alignment'}</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={showApparentLines}
                      title="Toggle the apparent sightlines from the observer to the lensed images"
                      onClick={() => setShowApparentLines((v) => !v)}
                      className={cn(
                        'inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap',
                        showApparentLines
                          ? 'border-[#e3a64b]/50 bg-[#e3a64b]/12 text-[#e3a64b] shadow-[inset_0_2px_6px_rgba(5,_8,_11,0.45)]'
                          : 'abyss-neumo abyss-neumo-hover text-[#96a1aa] hover:text-[#f1e9d8]'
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
                  <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8]">
                    Schwarzschild Metric Controls
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#96a1aa]">
                    Vary black hole mass and probe distance to measure relativistic curvature.
                  </p>
                </div>

                <div className="abyss-neumo-inset rounded-[6px] p-3">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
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
                        className="abyss-neumo abyss-neumo-hover rounded-[4px] px-2.5 py-1.5 text-[11px] text-[#f1e9d8]"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <ControlSlider
                    id="bh-mass"
                    label="Black Hole Mass (Log₁₀ M☉)"
                    tooltip="Logarithmic black hole mass. The Schwarzschild radius grows linearly with mass (R_s ∝ M), while horizon tidal stretching weakens as 1/M²."
                    valueLabel={`${formatScientific(relativityParams.massSolar)} M☉`}
                    valueKey={relativityParams.massSolar}
                    minLabel="10⁰·⁵ M☉"
                    maxLabel="10¹⁰ M☉"
                  >
                    <Range
                      id="bh-mass"
                      min={0.5}
                      max={10.0}
                      step={0.05}
                      value={logBhMass}
                      onChange={(e) => {
                        const nextM = Math.pow(10, Number(e.target.value));
                        setRelativityParams((p) => ({ ...p, massSolar: nextM }));
                        onSimulationInteract();
                      }}
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="bh-distance"
                    label="Probe Coordinate Distance (r / R_s)"
                    tooltip="Coordinate radius of the hovering probe measured in Schwarzschild radii. The static clock factor dτ/dt = √(1 − R_s/r) depends only on this dimensionless ratio."
                    valueLabel={`${relativityParams.observerDistanceRs.toFixed(2)} R_s`}
                    valueKey={relativityParams.observerDistanceRs}
                    minLabel="1.02 R_s"
                    midLabel="ISCO 3.0 R_s"
                    maxLabel="12.00 R_s"
                    footer={
                      <p className="mt-2 rounded-[3px] border border-[#96a1aa]/10 bg-[#0b0f14]/55 px-2.5 py-1.5 text-[11px] text-[#96a1aa]">
                        Regime:{' '}
                        <span className="font-medium text-[#e3a64b]">
                          {relativityMetrics.zoneClassification}
                        </span>
                      </p>
                    }
                  >
                    <Range
                      id="bh-distance"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#96a1aa]/14 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setRelativityParams({
                        massSolar: RELATIVITY_PRESETS[1].massSolar,
                        observerDistanceRs: RELATIVITY_PRESETS[1].defaultDistanceRs,
                      });
                    }}
                    aria-label="Reset relativity parameters"
                    className="abyss-neumo abyss-neumo-hover inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <span className="font-mono text-[10px] text-[#96a1aa]/75">
                    Non-rotating Schwarzschild metric
                  </span>
                </div>
              </>
            )}

            {activeLabId === 'stellar' && (
              <>
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8]">
                    Stellar &amp; Planetary Controls
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#96a1aa]">
                    Adjust main-sequence star mass, orbital separation, and planetary albedo.
                  </p>
                </div>

                <div className="abyss-neumo-inset rounded-[6px] p-3">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-[#96a1aa] uppercase">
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
                        className="abyss-neumo abyss-neumo-hover rounded-[4px] px-2.5 py-1.5 text-[11px] text-[#f1e9d8]"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <ControlSlider
                    id="star-mass"
                    label="Stellar Mass (M☉)"
                    tooltip="Zero-age main-sequence mass. Luminosity scales steeply as L ∝ M³·⁵, so massive stars burn far brighter and exhaust their fuel drastically faster."
                    valueLabel={`${stellarParams.massSolar.toFixed(2)} M☉`}
                    valueKey={stellarParams.massSolar}
                    minLabel="0.08 M☉"
                    maxLabel="25.00 M☉"
                  >
                    <Range
                      id="star-mass"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="planet-dist"
                    label="Planet Distance (AU)"
                    tooltip="Orbital separation from the host star. Absorbed stellar flux drops as 1/d², so bare equilibrium temperature falls as T_eq ∝ d^(−1/2)."
                    valueLabel={`${stellarParams.planetDistanceAu.toFixed(3)} AU`}
                    valueKey={stellarParams.planetDistanceAu}
                    minLabel="0.01 AU"
                    maxLabel="25.00 AU"
                  >
                    <Range
                      id="planet-dist"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>

                  <ControlSlider
                    id="planet-albedo"
                    label="Bond Albedo (Reflectivity)"
                    tooltip="Fraction of incident starlight reflected back to space. Higher albedo reduces absorbed energy and lowers the bare radiative equilibrium temperature by (1 − A)^¼."
                    valueLabel={stellarParams.bondAlbedo.toFixed(2)}
                    valueKey={stellarParams.bondAlbedo}
                    minLabel="0.00 (dark)"
                    maxLabel="0.80 (reflective)"
                  >
                    <Range
                      id="planet-albedo"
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
                      className="mt-2 w-full accent-[#e3a64b]"
                    />
                  </ControlSlider>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#96a1aa]/14 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setStellarParams(STELLAR_PRESETS[0].params);
                    }}
                    aria-label="Reset stellar parameters"
                    className="abyss-neumo abyss-neumo-hover inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <span className="font-mono text-[10px] text-[#96a1aa]/75">
                    Bare radiative balance · no atmosphere
                  </span>
                </div>
              </>
            )}

            {/* Contextual Companion Action */}
            <div className="border-t border-[#96a1aa]/14 pt-4">
              <button
                type="button"
                onClick={handleExplainSimulation}
                className="abyss-neumo abyss-neumo-hover inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] px-4 py-2.5 text-xs font-medium text-[#f1e9d8]"
              >
                <MessageSquare className="h-4 w-4 text-[#e3a64b]" aria-hidden="true" />
                <span>Discuss Results with Companion</span>
              </button>
              <p className="mt-2 text-center text-[11px] leading-relaxed text-[#96a1aa]">
                Explains the current deterministic readouts and model assumptions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Area: Guided Experiment, Learning Outcomes & Assumptions */}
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
