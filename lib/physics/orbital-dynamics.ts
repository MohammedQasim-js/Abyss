// Deterministic Newtonian Two-Body Orbital Mechanics Engine
// Uses SI-grounded astronomical units:
//   - Distance: AU (1 AU = 149,597,870.7 km)
//   - Mass: Solar Masses (M_sun)
//   - Time: Julian Years (1 yr = 365.25 days = 31,557,600 s)
//   - Velocity: km/s (converted internally via 1 AU/yr = 4.7404704635 km/s)
//
// Numerical method: Symplectic Velocity-Verlet integration with fixed sub-steps
// to preserve specific mechanical energy and angular momentum accurately.
//
// Model assumptions:
//   1. Two-body Newtonian point-mass gravity with negligible orbiter mass (m << M).
//   2. Motion restricted to a 2D orbital plane (z = 0, inclination i = 0 deg).
//   3. Excludes N-body perturbations, atmospheric drag, radiation pressure,
//      and General Relativistic perihelion precession.

export const AU_IN_KM = 149_597_870.7;
export const JULIAN_YEAR_SECONDS = 31_557_600;
export const AU_PER_YR_TO_KM_S = AU_IN_KM / JULIAN_YEAR_SECONDS; // ~4.74047 km/s
export const GM_SUN_KM3_S2 = 1.3271244e11;
export const G_AU3_MSUN_YR2 = 4 * Math.PI * Math.PI; // ~39.4784176 AU^3 / (M_sun * yr^2)
export const MIN_COLLISION_RADIUS_AU = 0.06; // Illustrative central-body capture radius

export interface OrbitalDynamicsParams {
  centralMassSolar: number; // 0.10 to 5.00 M_sun
  initialDistanceAu: number; // 0.35 to 2.80 AU
  initialVelocityKmS: number; // 5.0 to 72.0 km/s (tangential launch along +Y at +X)
  simulationSpeed: number; // 0.25 to 4.00 (orbital years per ~6 seconds of real time)
}

export type OrbitRegime =
  | 'Circular'
  | 'Elliptical'
  | 'Highly Eccentric'
  | 'Escape (Hyperbolic)'
  | 'Impact Trajectory';

export interface OrbitalStateVector {
  xAu: number;
  yAu: number;
  vxAuYr: number;
  vyAuYr: number;
  axAuYr2: number;
  ayAuYr2: number;
  elapsedYears: number;
  impacted: boolean;
}

export interface OrbitalAnalyticalSummary {
  regime: OrbitRegime;
  muKm3S2: number;
  circularVelocityKmS: number;
  escapeVelocityKmS: number;
  specificEnergyKm2S2: number;
  specificAngularMomentumAu2Yr: number;
  eccentricity: number;
  semiMajorAxisAu: number | null; // null if parabolic (e === 1)
  periapsisAu: number;
  apoapsisAu: number | null; // null if unbound (e >= 1)
  orbitalPeriodYears: number | null; // null if unbound
  orbitalPeriodDays: number | null;
}

export interface OrbitalLiveTelemetry {
  radiusAu: number;
  speedKmS: number;
  accelerationMmS2: number; // mm/s^2 for readable planetary-scale readout
  specificEnergyKm2S2: number;
  energyDriftPercent: number;
  elapsedYears: number;
  elapsedDays: number;
  impacted: boolean;
}

export interface OrbitalGuidedStep {
  id: string;
  stepNumber: number;
  title: string;
  instruction: string;
  whatToWatch: string;
  params: OrbitalDynamicsParams;
}

export const ORBITAL_DYNAMICS_LIMITS = {
  centralMassSolar: { min: 0.1, max: 5.0, step: 0.05 },
  initialDistanceAu: { min: 0.35, max: 2.8, step: 0.05 },
  initialVelocityKmS: { min: 5.0, max: 72.0, step: 0.2 },
  simulationSpeed: { min: 0.25, max: 4.0, step: 0.25 },
} as const;

export const DEFAULT_ORBITAL_DYNAMICS_PARAMS: OrbitalDynamicsParams = {
  centralMassSolar: 1.0,
  initialDistanceAu: 1.0,
  initialVelocityKmS: 29.78,
  simulationSpeed: 1.0,
};

export const ORBITAL_DYNAMICS_ASSUMPTIONS: readonly string[] = [
  'Simplified Newtonian two-body point-mass approximation: the orbiting body has negligible mass compared with the central star (m ≪ M).',
  'All motion occurs in a flat 2D plane without gravitational perturbations from neighboring planets, tidal friction, or solar radiation pressure.',
  'General Relativistic corrections (such as Mercury’s 43 arcsec/century perihelion precession) are omitted in this Newtonian model.',
  'Trajectories are integrated numerically using fixed-step symplectic Velocity-Verlet stepping for reproducible energy conservation.',
];

export const ORBITAL_GUIDED_EXPERIMENTS: readonly OrbitalGuidedStep[] = [
  {
    id: 'circular-baseline',
    stepNumber: 1,
    title: 'Balanced Circular Orbit',
    instruction:
      'Set central mass to 1.00 M☉, initial distance to 1.00 AU, and initial tangential speed to 29.78 km/s (Earth’s mean orbital speed).',
    whatToWatch:
      'Notice the velocity vector stays perpendicular to the inward gravity vector and the orbital speed remains steady near 29.8 km/s.',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 29.78,
      simulationSpeed: 1.0,
    },
  },
  {
    id: 'boost-elliptical',
    stepNumber: 2,
    title: 'Increase Speed to Stretch into an Ellipse',
    instruction:
      'Boost initial velocity to 36.2 km/s while keeping central mass at 1.00 M☉ and launch radius at 1.00 AU.',
    whatToWatch:
      'Watch the opposite side of the orbit swing far outward (apoapsis > 2.8 AU). The orbiter slows dramatically far from the star, then whips rapidly past periapsis.',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 36.2,
      simulationSpeed: 1.25,
    },
  },
  {
    id: 'escape-hyperbolic',
    stepNumber: 3,
    title: 'Exceed Escape Velocity',
    instruction:
      'Raise initial velocity to 45.0 km/s—above the 42.13 km/s local escape velocity at 1.00 AU.',
    whatToWatch:
      'Specific orbital energy flips from negative to positive (ε > 0). Gravity bends the trajectory into an open hyperbolic curve, and the body never returns.',
    params: {
      centralMassSolar: 1.0,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 45.0,
      simulationSpeed: 1.0,
    },
  },
  {
    id: 'double-central-mass',
    stepNumber: 4,
    title: 'Double Central Mass to Recapture the Orbit',
    instruction:
      'Keep velocity at 45.0 km/s, then increase the central star’s mass to 2.40 M☉.',
    whatToWatch:
      'Stronger central gravity raises escape speed to 65.3 km/s, immediately recapturing the escaping body into a fast, tightly bound elliptical orbit.',
    params: {
      centralMassSolar: 2.4,
      initialDistanceAu: 1.0,
      initialVelocityKmS: 45.0,
      simulationSpeed: 1.0,
    },
  },
];

export const ORBITAL_LEARNING_SECTIONS = {
  whatSeeing:
    'A two-body orbital system viewed top-down in astronomical units (AU). The glowing central star exerts an inward Newtonian gravitational force (amber vector) while the orbiting body travels along its instantaneous velocity vector (cyan arrow), tracing both its predicted conic path and live integrated trajectory.',
  whatIfChange:
    'Raising initial velocity stretches the far side of the orbit outward until you cross escape velocity and break free onto an open hyperbola. Lowering initial velocity makes the body fall inward toward a tighter periapsis. Increasing central mass strengthens gravity everywhere, shrinking the orbit and shortening the orbital period.',
  whyHappens:
    'Gravity pulls inward with force F = G M m / r². When inward gravitational acceleration exactly matches the required centripetal acceleration v² / r, the orbit is circular. Otherwise, kinetic and gravitational potential energy trade continuously along the path while conserving total specific energy ε = v²/2 − μ/r and angular momentum h = r × v.',
  whatLearn: [
    'Orbits are a continuous balance between forward tangential velocity and inward gravitational acceleration.',
    'Bound orbits always have negative specific orbital energy (ε < 0); zero or positive energy (ε ≥ 0) yields parabolic or hyperbolic escape.',
    'Because angular momentum is conserved, orbiting bodies always travel fastest at closest approach (periapsis) and slowest at farthest distance (apoapsis).',
  ],
} as const;

function sanitizeFinite(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

export function clampOrbitalDynamicsParams(
  raw: OrbitalDynamicsParams
): OrbitalDynamicsParams {
  const { centralMassSolar, initialDistanceAu, initialVelocityKmS, simulationSpeed } =
    ORBITAL_DYNAMICS_LIMITS;
  return {
    centralMassSolar: Math.min(
      centralMassSolar.max,
      Math.max(
        centralMassSolar.min,
        sanitizeFinite(raw.centralMassSolar, DEFAULT_ORBITAL_DYNAMICS_PARAMS.centralMassSolar)
      )
    ),
    initialDistanceAu: Math.min(
      initialDistanceAu.max,
      Math.max(
        initialDistanceAu.min,
        sanitizeFinite(raw.initialDistanceAu, DEFAULT_ORBITAL_DYNAMICS_PARAMS.initialDistanceAu)
      )
    ),
    initialVelocityKmS: Math.min(
      initialVelocityKmS.max,
      Math.max(
        initialVelocityKmS.min,
        sanitizeFinite(raw.initialVelocityKmS, DEFAULT_ORBITAL_DYNAMICS_PARAMS.initialVelocityKmS)
      )
    ),
    simulationSpeed: Math.min(
      simulationSpeed.max,
      Math.max(
        simulationSpeed.min,
        sanitizeFinite(raw.simulationSpeed, DEFAULT_ORBITAL_DYNAMICS_PARAMS.simulationSpeed)
      )
    ),
  };
}

/**
 * Computes exact analytical two-body Keplerian characteristics from launch state
 * (tangential launch at r = (r0, 0) with velocity v = (0, v0)).
 */
export function computeOrbitalAnalyticalSummary(
  rawParams: OrbitalDynamicsParams
): OrbitalAnalyticalSummary {
  const params = clampOrbitalDynamicsParams(rawParams);
  const M = params.centralMassSolar;
  const r0Au = params.initialDistanceAu;
  const v0KmS = params.initialVelocityKmS;

  const muKm3S2 = GM_SUN_KM3_S2 * M;
  const r0Km = r0Au * AU_IN_KM;

  const circularVelocityKmS = Math.sqrt(muKm3S2 / r0Km);
  const escapeVelocityKmS = Math.sqrt((2 * muKm3S2) / r0Km);

  // Specific orbital energy epsilon = v^2 / 2 - mu / r (km^2 / s^2)
  const specificEnergyKm2S2 = 0.5 * v0KmS * v0KmS - muKm3S2 / r0Km;

  // Angular momentum in AU^2 / yr (tangential launch: h = r0 * v0)
  const v0AuYr = v0KmS / AU_PER_YR_TO_KM_S;
  const specificAngularMomentumAu2Yr = r0Au * v0AuYr;

  // Eccentricity for tangential launch at r0: e = | (r0 * v0^2 / mu) - 1 |
  const dimensionlessSpeedSq = (r0Km * v0KmS * v0KmS) / muKm3S2;
  const eccentricity = Math.abs(dimensionlessSpeedSq - 1);

  // Semi-major axis a = -mu / (2 * epsilon)
  let semiMajorAxisAu: number | null = null;
  if (Math.abs(specificEnergyKm2S2) > 1e-6) {
    semiMajorAxisAu = -muKm3S2 / (2 * specificEnergyKm2S2) / AU_IN_KM;
  }

  // Semi-latus rectum p = h^2 / mu_au
  const muAuYr = G_AU3_MSUN_YR2 * M;
  const pAu = (specificAngularMomentumAu2Yr * specificAngularMomentumAu2Yr) / muAuYr;
  const periapsisAu = pAu / (1 + eccentricity);

  let apoapsisAu: number | null = null;
  let orbitalPeriodYears: number | null = null;
  let orbitalPeriodDays: number | null = null;

  if (eccentricity < 0.9999 && semiMajorAxisAu !== null && semiMajorAxisAu > 0) {
    apoapsisAu = pAu / (1 - eccentricity);
    orbitalPeriodYears = Math.sqrt(Math.pow(semiMajorAxisAu, 3) / M);
    orbitalPeriodDays = orbitalPeriodYears * 365.25;
  }

  let regime: OrbitRegime;
  if (periapsisAu <= MIN_COLLISION_RADIUS_AU) {
    regime = 'Impact Trajectory';
  } else if (eccentricity >= 0.9999 || specificEnergyKm2S2 >= 0) {
    regime = 'Escape (Hyperbolic)';
  } else if (eccentricity < 0.04) {
    regime = 'Circular';
  } else if (eccentricity < 0.45) {
    regime = 'Elliptical';
  } else {
    regime = 'Highly Eccentric';
  }

  return {
    regime,
    muKm3S2,
    circularVelocityKmS,
    escapeVelocityKmS,
    specificEnergyKm2S2,
    specificAngularMomentumAu2Yr,
    eccentricity,
    semiMajorAxisAu,
    periapsisAu,
    apoapsisAu,
    orbitalPeriodYears,
    orbitalPeriodDays,
  };
}

function computeGravitationalAcceleration(
  xAu: number,
  yAu: number,
  centralMassSolar: number
): { axAuYr2: number; ayAuYr2: number; radiusAu: number } {
  const rSq = xAu * xAu + yAu * yAu;
  const r = Math.sqrt(Math.max(rSq, 1e-8));
  const muAu = G_AU3_MSUN_YR2 * centralMassSolar;
  const factor = -muAu / (r * r * r);
  return {
    axAuYr2: factor * xAu,
    ayAuYr2: factor * yAu,
    radiusAu: r,
  };
}

/**
 * Creates a deterministic, reproducible initial orbital state vector.
 */
export function createInitialOrbitalState(
  rawParams: OrbitalDynamicsParams
): OrbitalStateVector {
  const params = clampOrbitalDynamicsParams(rawParams);
  const xAu = params.initialDistanceAu;
  const yAu = 0;
  const vxAuYr = 0;
  const vyAuYr = params.initialVelocityKmS / AU_PER_YR_TO_KM_S;
  const acc = computeGravitationalAcceleration(xAu, yAu, params.centralMassSolar);

  return {
    xAu,
    yAu,
    vxAuYr,
    vyAuYr,
    axAuYr2: acc.axAuYr2,
    ayAuYr2: acc.ayAuYr2,
    elapsedYears: 0,
    impacted: acc.radiusAu <= MIN_COLLISION_RADIUS_AU,
  };
}

/**
 * Advances the two-body state by `deltaYears` using symplectic Velocity-Verlet
 * sub-stepping so energy and angular momentum stay tightly conserved even on
 * high-eccentricity close approaches.
 */
export function stepOrbitalState(
  state: OrbitalStateVector,
  rawParams: OrbitalDynamicsParams,
  deltaYears: number
): OrbitalStateVector {
  if (state.impacted || !Number.isFinite(deltaYears) || deltaYears <= 0) {
    return state;
  }

  const params = clampOrbitalDynamicsParams(rawParams);
  const clampedDelta = Math.min(deltaYears, 0.08);
  // Adaptive sub-stepping near periapsis for numerical stability
  const rNow = Math.hypot(state.xAu, state.yAu);
  const baseSubSteps = rNow < 0.4 ? 24 : 12;
  const h = clampedDelta / baseSubSteps;

  let { xAu, yAu, vxAuYr, vyAuYr, axAuYr2, ayAuYr2, elapsedYears } = state;
  let impacted = false;

  for (let i = 0; i < baseSubSteps; i++) {
    // 1. Half-step velocity
    const vxHalf = vxAuYr + 0.5 * axAuYr2 * h;
    const vyHalf = vyAuYr + 0.5 * ayAuYr2 * h;

    // 2. Full-step position
    xAu += vxHalf * h;
    yAu += vyHalf * h;

    // 3. Recompute acceleration at new position
    const nextAcc = computeGravitationalAcceleration(xAu, yAu, params.centralMassSolar);
    axAuYr2 = nextAcc.axAuYr2;
    ayAuYr2 = nextAcc.ayAuYr2;

    // 4. Complete velocity step
    vxAuYr = vxHalf + 0.5 * axAuYr2 * h;
    vyAuYr = vyHalf + 0.5 * ayAuYr2 * h;
    elapsedYears += h;

    if (nextAcc.radiusAu <= MIN_COLLISION_RADIUS_AU) {
      impacted = true;
      break;
    }
  }

  return {
    xAu,
    yAu,
    vxAuYr,
    vyAuYr,
    axAuYr2,
    ayAuYr2,
    elapsedYears,
    impacted,
  };
}

/**
 * Computes instantaneous telemetry (radius, speed, gravitational acceleration,
 * and energy conservation error) from the live state vector.
 */
export function computeOrbitalLiveTelemetry(
  state: OrbitalStateVector,
  rawParams: OrbitalDynamicsParams,
  baselineEnergyKm2S2: number
): OrbitalLiveTelemetry {
  const params = clampOrbitalDynamicsParams(rawParams);
  const radiusAu = Math.hypot(state.xAu, state.yAu);
  const speedAuYr = Math.hypot(state.vxAuYr, state.vyAuYr);
  const speedKmS = speedAuYr * AU_PER_YR_TO_KM_S;

  const muKm3S2 = GM_SUN_KM3_S2 * params.centralMassSolar;
  const rKm = Math.max(radiusAu * AU_IN_KM, 1);
  // a_g = mu / r^2 in km/s^2 -> multiply by 1e6 for mm/s^2
  const accelerationMmS2 = (muKm3S2 / (rKm * rKm)) * 1e6;

  const specificEnergyKm2S2 = 0.5 * speedKmS * speedKmS - muKm3S2 / rKm;
  const denom = Math.max(Math.abs(baselineEnergyKm2S2), 1);
  const energyDriftPercent =
    (Math.abs(specificEnergyKm2S2 - baselineEnergyKm2S2) / denom) * 100;

  return {
    radiusAu,
    speedKmS,
    accelerationMmS2,
    specificEnergyKm2S2,
    energyDriftPercent,
    elapsedYears: state.elapsedYears,
    elapsedDays: state.elapsedYears * 365.25,
    impacted: state.impacted,
  };
}

/**
 * Pre-computes a clean predicted conic trajectory (ellipse or open hyperbola branch)
 * from the launch conditions so learners immediately see how sliders reshape the orbit.
 */
export function samplePredictedConicPath(
  rawParams: OrbitalDynamicsParams,
  segments = 160,
  maxRadiusAu = 7.5
): Array<{ xAu: number; yAu: number }> {
  const params = clampOrbitalDynamicsParams(rawParams);
  const summary = computeOrbitalAnalyticalSummary(params);
  const muAu = G_AU3_MSUN_YR2 * params.centralMassSolar;
  const pAu =
    (summary.specificAngularMomentumAu2Yr * summary.specificAngularMomentumAu2Yr) / muAu;

  // Determine whether launch point (r0, 0) is periapsis (v0 >= v_c) or apoapsis (v0 < v_c)
  const launchIsPeriapsis =
    params.initialVelocityKmS >= summary.circularVelocityKmS - 1e-6;
  const e = summary.eccentricity;
  const points: Array<{ xAu: number; yAu: number }> = [];

  if (e < 0.999) {
    for (let i = 0; i <= segments; i++) {
      const phi = (i / segments) * Math.PI * 2;
      const denom = launchIsPeriapsis ? 1 + e * Math.cos(phi) : 1 - e * Math.cos(phi);
      if (denom <= 1e-5) continue;
      const r = pAu / denom;
      points.push({ xAu: r * Math.cos(phi), yAu: r * Math.sin(phi) });
    }
  } else {
    // Open hyperbolic / parabolic trajectory centered around periapsis at phi = 0
    const maxCos = Math.min(1, Math.max(-0.99, (pAu / maxRadiusAu - 1) / Math.max(e, 1e-4)));
    const maxPhi = Math.min(Math.PI * 0.92, Math.acos(maxCos));
    for (let i = 0; i <= segments; i++) {
      const phi = -maxPhi + (i / segments) * (2 * maxPhi);
      const denom = 1 + e * Math.cos(phi);
      if (denom <= 1e-4) continue;
      const r = pAu / denom;
      if (r <= maxRadiusAu * 1.15) {
        points.push({ xAu: r * Math.cos(phi), yAu: r * Math.sin(phi) });
      }
    }
  }

  return points;
}
