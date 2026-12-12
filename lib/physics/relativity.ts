// Deterministic Schwarzschild Black Hole & General Relativity Calculator
// Reference: Exact Schwarzschild vacuum solution of Einstein's field equations (non-rotating, uncharged)

export const SPEED_OF_LIGHT_M_S = 299_792_458;
export const GRAVITATIONAL_CONSTANT = 6.6743e-11; // m^3 kg^-1 s^-2
export const SOLAR_MASS_KG = 1.98847e30;
// Schwarzschild radius of 1 Solar Mass = 2 * G * M_sun / c^2 ≈ 2.95325 km
export const RS_SUN_KM = (2 * GRAVITATIONAL_CONSTANT * SOLAR_MASS_KG) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S) / 1000;
export const PLANCK_REDUCED = 1.054571817e-34; // J s
export const BOLTZMANN_K = 1.380649e-23; // J K^-1

export interface RelativityParams {
  massSolar: number; // Solar masses (3 to 1e10)
  observerDistanceRs: number; // Distance r / R_s (1.02 to 25)
}

export interface RelativityMetrics {
  schwarzschildRadiusKm: number;
  schwarzschildRadiusAu: number;
  photonSphereKm: number;
  iscoRadiusKm: number;
  observerDistanceKm: number;
  timeDilationFactor: number; // d(tau) / dt = sqrt(1 - R_s / r)
  properSecondsPerDistantHour: number;
  gravitationalRedshiftZ: number;
  escapeVelocityFractionC: number;
  orbitalVelocityFractionC: number | null; // null inside photon sphere (no circular orbit)
  tidalAcceleration2mMS2: number; // tidal stretching across 2m body = 2GM * 2m / r^3
  hawkingTemperatureKelvin: number;
  zoneClassification: 'Event Horizon Boundary' | 'Plunge Region (< ISCO)' | 'Photon Sphere Band' | 'Relativistic Orbit Zone' | 'Weak-Field Regime';
}

export interface RelativityPreset {
  id: string;
  name: string;
  massSolar: number;
  defaultDistanceRs: number;
  description: string;
  source: string;
}

export const RELATIVITY_PRESETS: RelativityPreset[] = [
  {
    id: 'cygnus-x1',
    name: 'Cygnus X-1',
    massSolar: 21.2,
    defaultDistanceRs: 3.0,
    description: 'Well-studied stellar-mass black hole in a high-mass X-ray binary (~7,200 ly away).',
    source: 'Miller-Jones et al. (2021), Science',
  },
  {
    id: 'sgr-a',
    name: 'Sagittarius A*',
    massSolar: 4_300_000,
    defaultDistanceRs: 2.2,
    description: 'Supermassive black hole at the Galactic Center of the Milky Way (~26,670 ly away).',
    source: 'Event Horizon Telescope & GRAVITY Collaboration (2022)',
  },
  {
    id: 'm87-star',
    name: 'M87*',
    massSolar: 6_500_000_000,
    defaultDistanceRs: 1.5,
    description: 'Supermassive black hole at the core of Messier 87 (~53.5 million ly away).',
    source: 'Event Horizon Telescope Collaboration (2019)',
  },
  {
    id: 'stellar-minimal',
    name: '10 M☉ Stellar Remnant',
    massSolar: 10,
    defaultDistanceRs: 4.5,
    description: 'Typical core-collapse supernova black hole showing extreme tidal gradients near horizon.',
    source: 'Illustrative Schwarzschild Model',
  },
];

export const RELATIVITY_ASSUMPTIONS = [
  'Uses the exact Schwarzschild metric for a spherically symmetric, non-rotating (spin a = 0), uncharged black hole.',
  'Real astrophysical black holes (like M87* and Cygnus X-1) possess angular momentum (Kerr metric), which shifts the ISCO inward for prograde orbits.',
  'Time dilation is computed for a stationary hovering observer at coordinate radius r relative to a distant observer at infinity.',
];

export function computeRelativityMetrics(rawParams: RelativityParams): RelativityMetrics {
  const massSolar = Math.min(1e11, Math.max(1, rawParams.massSolar));
  const rOverRs = Math.min(30, Math.max(1.01, rawParams.observerDistanceRs));

  const schwarzschildRadiusKm = RS_SUN_KM * massSolar;
  const schwarzschildRadiusAu = schwarzschildRadiusKm / 149_597_870.7;
  const photonSphereKm = 1.5 * schwarzschildRadiusKm;
  const iscoRadiusKm = 3.0 * schwarzschildRadiusKm;
  const observerDistanceKm = rOverRs * schwarzschildRadiusKm;

  // Gravitational time dilation: d_tau / dt = sqrt(1 - R_s / r)
  const timeDilationFactor = Math.sqrt(1 - 1 / rOverRs);
  const properSecondsPerDistantHour = 3600 * timeDilationFactor;

  // Gravitational redshift z = (1 - R_s / r)^(-1/2) - 1
  const gravitationalRedshiftZ = 1 / timeDilationFactor - 1;

  // Local escape velocity fraction of c: v_e / c = sqrt(R_s / r)
  const escapeVelocityFractionC = Math.sqrt(1 / rOverRs);

  // Circular orbital speed measured by local static observer: v / c = sqrt(R_s / (2 * (r - R_s)))
  // Exists only for r > 1.5 R_s (outside photon sphere)
  const orbitalVelocityFractionC =
    rOverRs > 1.5 ? Math.sqrt(1 / (2 * (rOverRs - 1))) : null;

  // Radial tidal acceleration across a 2-meter test probe: delta_a = (2 * G * M / r^3) * delta_r
  const rMeters = observerDistanceKm * 1000;
  const massKg = massSolar * SOLAR_MASS_KG;
  const tidalAcceleration2mMS2 = (2 * GRAVITATIONAL_CONSTANT * massKg * 2.0) / Math.pow(rMeters, 3);

  // Hawking temperature T_H = (hbar * c^3) / (8 * pi * G * M * k_B)
  const hawkingTemperatureKelvin =
    (PLANCK_REDUCED * Math.pow(SPEED_OF_LIGHT_M_S, 3)) /
    (8 * Math.PI * GRAVITATIONAL_CONSTANT * massKg * BOLTZMANN_K);

  let zoneClassification: RelativityMetrics['zoneClassification'];
  if (rOverRs < 1.15) {
    zoneClassification = 'Event Horizon Boundary';
  } else if (rOverRs < 1.6) {
    zoneClassification = 'Photon Sphere Band';
  } else if (rOverRs < 3.0) {
    zoneClassification = 'Plunge Region (< ISCO)';
  } else if (rOverRs < 10.0) {
    zoneClassification = 'Relativistic Orbit Zone';
  } else {
    zoneClassification = 'Weak-Field Regime';
  }

  return {
    schwarzschildRadiusKm,
    schwarzschildRadiusAu,
    photonSphereKm,
    iscoRadiusKm,
    observerDistanceKm,
    timeDilationFactor,
    properSecondsPerDistantHour,
    gravitationalRedshiftZ,
    escapeVelocityFractionC,
    orbitalVelocityFractionC,
    tidalAcceleration2mMS2,
    hawkingTemperatureKelvin,
    zoneClassification,
  };
}
