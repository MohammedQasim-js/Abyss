// Deterministic two-body Keplerian orbital mechanics & numerical solver
// Units: Distance in AU, Mass in Solar Masses (M_sun), Time in Julian Years (yr), Velocity in km/s

export const AU_IN_KM = 149_597_870.7;
export const JULIAN_YEAR_SECONDS = 31_557_600;
// Standard gravitational parameter of the Sun in km^3 / s^2 (IAU 2015 nominal)
export const GM_SUN_KM3_S2 = 1.3271244e11;
// Gravitational constant in AU^3 / (M_sun * yr^2) = 4 * pi^2
export const G_AU_YR = 4 * Math.PI * Math.PI;

export interface OrbitalParams {
  starMassSolar: number; // 0.08 to 5.0 M_sun
  semiMajorAxisAu: number; // 0.01 to 30 AU
  eccentricity: number; // 0.0 to 0.85
}

export interface OrbitalMetrics {
  orbitalPeriodYears: number;
  orbitalPeriodDays: number;
  perihelionAu: number;
  aphelionAu: number;
  semiMinorAxisAu: number;
  meanOrbitalSpeedKmS: number;
  perihelionSpeedKmS: number;
  aphelionSpeedKmS: number;
  specificEnergyKm2S2: number;
  escapeVelocityAtSemiMajorKmS: number;
}

export interface OrbitalStateAtAnomaly {
  xAu: number;
  yAu: number;
  radiusAu: number;
  speedKmS: number;
  trueAnomalyRad: number;
  eccentricAnomalyRad: number;
  meanAnomalyRad: number;
}

export interface OrbitalPreset {
  id: string;
  name: string;
  description: string;
  params: OrbitalParams;
  source: string;
}

export const ORBITAL_PRESETS: OrbitalPreset[] = [
  {
    id: 'earth',
    name: 'Earth (1 AU)',
    description: 'Nearly circular orbit around a 1.0 M☉ G2V star.',
    params: { starMassSolar: 1.0, semiMajorAxisAu: 1.0, eccentricity: 0.017 },
    source: 'NASA JPL Planetary Fact Sheet',
  },
  {
    id: 'mercury',
    name: 'Mercury',
    description: 'High-speed inner terrestrial orbit with pronounced eccentricity.',
    params: { starMassSolar: 1.0, semiMajorAxisAu: 0.387, eccentricity: 0.206 },
    source: 'NASA JPL Planetary Fact Sheet',
  },
  {
    id: 'trappist-1e',
    name: 'TRAPPIST-1e',
    description: 'Temperate Earth-sized exoplanet orbiting an ultra-cool 0.0898 M☉ red dwarf.',
    params: { starMassSolar: 0.09, semiMajorAxisAu: 0.029, eccentricity: 0.005 },
    source: 'NASA Exoplanet Archive (Agol et al. 2021)',
  },
  {
    id: 'comet-elliptical',
    name: 'Periodic Comet (e = 0.72)',
    description: 'Strongly elliptical trajectory illustrating rapid perihelion acceleration (Kepler’s 2nd Law).',
    params: { starMassSolar: 1.0, semiMajorAxisAu: 3.4, eccentricity: 0.72 },
    source: 'Illustrative Keplerian Model',
  },
  {
    id: 'sirius-companion',
    name: 'Hot Giant around 2.1 M☉ Star',
    description: 'Close-in orbit around an A-type star showing steep gravitational well velocities.',
    params: { starMassSolar: 2.1, semiMajorAxisAu: 0.65, eccentricity: 0.35 },
    source: 'Illustrative Keplerian Model',
  },
];

export const ORBITAL_ASSUMPTIONS = [
  'Two-body Newtonian point-mass gravity (test planet mass m ≪ central star mass M).',
  'Ignores N-body planetary perturbations, solar radiation pressure, and General Relativistic perihelion precession.',
  'Orbits lie in a single 2D reference plane (inclination i = 0°).',
];

export function clampOrbitalParams(params: OrbitalParams): OrbitalParams {
  return {
    starMassSolar: Math.min(5.0, Math.max(0.08, params.starMassSolar)),
    semiMajorAxisAu: Math.min(30.0, Math.max(0.01, params.semiMajorAxisAu)),
    eccentricity: Math.min(0.85, Math.max(0.0, params.eccentricity)),
  };
}

/**
 * Computes exact Keplerian orbital metrics using Kepler's Third Law and the Vis-Viva equation.
 */
export function computeOrbitalMetrics(rawParams: OrbitalParams): OrbitalMetrics {
  const { starMassSolar: M, semiMajorAxisAu: a, eccentricity: e } = clampOrbitalParams(rawParams);

  // Kepler's Third Law: T^2 = a^3 / M (in AU, M_sun, Julian years)
  const orbitalPeriodYears = Math.sqrt((a * a * a) / M);
  const orbitalPeriodDays = orbitalPeriodYears * 365.25;

  const perihelionAu = a * (1 - e);
  const aphelionAu = a * (1 + e);
  const semiMinorAxisAu = a * Math.sqrt(1 - e * e);

  const muKm3S2 = GM_SUN_KM3_S2 * M;
  const aKm = a * AU_IN_KM;
  const rPeriKm = perihelionAu * AU_IN_KM;
  const rAphKm = aphelionAu * AU_IN_KM;

  // Vis-Viva equation: v = sqrt(mu * (2/r - 1/a))
  const perihelionSpeedKmS = Math.sqrt(muKm3S2 * (2 / rPeriKm - 1 / aKm));
  const aphelionSpeedKmS = Math.sqrt(muKm3S2 * (2 / rAphKm - 1 / aKm));
  // Circular-equivalent speed at r = a
  const meanOrbitalSpeedKmS = Math.sqrt(muKm3S2 / aKm);
  const escapeVelocityAtSemiMajorKmS = Math.sqrt((2 * muKm3S2) / aKm);

  // Specific orbital energy epsilon = -mu / (2a)
  const specificEnergyKm2S2 = -muKm3S2 / (2 * aKm);

  return {
    orbitalPeriodYears,
    orbitalPeriodDays,
    perihelionAu,
    aphelionAu,
    semiMinorAxisAu,
    meanOrbitalSpeedKmS,
    perihelionSpeedKmS,
    aphelionSpeedKmS,
    specificEnergyKm2S2,
    escapeVelocityAtSemiMajorKmS,
  };
}

/**
 * Solves Kepler's Equation M = E - e * sin(E) using Newton-Raphson iteration.
 */
export function solveKeplerEquation(meanAnomalyRad: number, eccentricity: number): number {
  const e = Math.min(0.95, Math.max(0, eccentricity));
  // Normalize M to [-pi, pi]
  let M = ((meanAnomalyRad + Math.PI) % (2 * Math.PI));
  if (M < 0) M += 2 * Math.PI;
  M -= Math.PI;

  let E = e < 0.8 ? M : Math.sign(M) * Math.PI;
  for (let i = 0; i < 12; i++) {
    const f = E - e * Math.sin(E) - M;
    const fPrime = 1 - e * Math.cos(E);
    const delta = f / fPrime;
    E -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return E;
}

/**
 * Computes deterministic position and instantaneous speed at a given orbital phase fraction [0, 1).
 * Focus (central star) is placed at (0, 0), perihelion along +X axis.
 */
export function computeOrbitalStateAtPhase(
  rawParams: OrbitalParams,
  phaseFraction: number
): OrbitalStateAtAnomaly {
  const { starMassSolar: M, semiMajorAxisAu: a, eccentricity: e } = clampOrbitalParams(rawParams);
  const normalizedPhase = ((phaseFraction % 1) + 1) % 1;
  const meanAnomalyRad = normalizedPhase * 2 * Math.PI;
  const E = solveKeplerEquation(meanAnomalyRad, e);

  // Position relative to central star at focus (0, 0)
  const xAu = a * (Math.cos(E) - e);
  const yAu = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const radiusAu = Math.hypot(xAu, yAu);
  const trueAnomalyRad = Math.atan2(yAu, xAu);

  // Instantaneous velocity via Vis-Viva
  const muKm3S2 = GM_SUN_KM3_S2 * M;
  const rKm = radiusAu * AU_IN_KM;
  const aKm = a * AU_IN_KM;
  const speedKmS = Math.sqrt(Math.max(0, muKm3S2 * (2 / rKm - 1 / aKm)));

  return {
    xAu,
    yAu,
    radiusAu,
    speedKmS,
    trueAnomalyRad,
    eccentricAnomalyRad: E,
    meanAnomalyRad,
  };
}

/**
 * Generates sample points along the full Keplerian ellipse for plotting.
 */
export function sampleOrbitEllipse(rawParams: OrbitalParams, segments = 128): Array<{ xAu: number; yAu: number }> {
  const { semiMajorAxisAu: a, eccentricity: e } = clampOrbitalParams(rawParams);
  const b = a * Math.sqrt(1 - e * e);
  const points: Array<{ xAu: number; yAu: number }> = [];
  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * 2 * Math.PI;
    points.push({
      xAu: a * (Math.cos(E) - e),
      yAu: b * Math.sin(E),
    });
  }
  return points;
}

/**
 * Computes a Kepler's Second Law equal-time sweep polygon (from phaseStart to phaseStart + deltaPhase).
 * Area swept per unit time dA/dt = L / 2 is constant everywhere along the ellipse.
 */
export function sampleEqualAreaWedge(
  rawParams: OrbitalParams,
  phaseStart: number,
  deltaPhase = 0.08,
  steps = 20
): { points: Array<{ xAu: number; yAu: number }>; sweptAreaAu2: number } {
  const { semiMajorAxisAu: a, eccentricity: e } = clampOrbitalParams(rawParams);
  const b = a * Math.sqrt(1 - e * e);
  const points: Array<{ xAu: number; yAu: number }> = [{ xAu: 0, yAu: 0 }];
  for (let i = 0; i <= steps; i++) {
    const state = computeOrbitalStateAtPhase(rawParams, phaseStart + (i / steps) * deltaPhase);
    points.push({ xAu: state.xAu, yAu: state.yAu });
  }
  const totalEllipseArea = Math.PI * a * b;
  return {
    points,
    sweptAreaAu2: totalEllipseArea * deltaPhase,
  };
}
