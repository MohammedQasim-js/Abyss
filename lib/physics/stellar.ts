// Deterministic Main-Sequence Stellar Properties & Conservative Habitable Zone Model
// Grounded in empirical mass-luminosity relations & Kopparapu et al. (2013/2014) radiative scaling

export const SUN_TEMP_K = 5778;
export const SUN_LIFETIME_GYR = 10.0;

export type SpectralClass = 'M' | 'K' | 'G' | 'F' | 'A' | 'B' | 'O';

export interface StellarParams {
  massSolar: number; // 0.08 to 25 M_sun
  planetDistanceAu: number; // 0.01 to 20 AU
  bondAlbedo: number; // 0.0 to 0.8 (Earth ≈ 0.30)
}

export interface StellarMetrics {
  luminositySolar: number;
  radiusSolar: number;
  effectiveTempK: number;
  spectralClass: SpectralClass;
  starColorHex: string;
  mainSequenceLifetimeGyr: number;
  habitableZoneInnerAu: number;
  habitableZoneOuterAu: number;
  planetEquilibriumTempK: number;
  planetZoneStatus: 'Too Hot (Runaway Greenhouse)' | 'Conservative Habitable Zone' | 'Too Cold (Cryogenic)';
  evolutionaryEndpoint: 'Red Dwarf (Trillion-Year Fade)' | 'Planetary Nebula & White Dwarf' | 'Core-Collapse Supernova & Neutron Star' | 'Core-Collapse Supernova & Black Hole';
}

export interface StellarPreset {
  id: string;
  name: string;
  description: string;
  params: StellarParams;
  source: string;
}

export const STELLAR_PRESETS: StellarPreset[] = [
  {
    id: 'sun-earth',
    name: 'Sun & Earth',
    description: 'Baseline G2V main-sequence star with Earth at 1.00 AU and Bond albedo 0.30.',
    params: { massSolar: 1.0, planetDistanceAu: 1.0, bondAlbedo: 0.30 },
    source: 'IAU Solar Reference & NASA Earth Fact Sheet',
  },
  {
    id: 'trappist-1-star',
    name: 'TRAPPIST-1 & Planet e',
    description: 'Ultra-cool M8V red dwarf with a tightly compressed habitable zone.',
    params: { massSolar: 0.09, planetDistanceAu: 0.029, bondAlbedo: 0.30 },
    source: 'NASA Exoplanet Archive (Gillon et al. 2017)',
  },
  {
    id: 'kepler-186',
    name: 'K-Dwarf Orange Star',
    description: 'Long-lived 0.72 M☉ K-type star widely studied for exoplanet habitability.',
    params: { massSolar: 0.72, planetDistanceAu: 0.55, bondAlbedo: 0.30 },
    source: 'Main-Sequence Empirical Scaling',
  },
  {
    id: 'sirius-a',
    name: 'Sirius A (2.06 M☉)',
    description: 'Luminous A1V white-blue star with wide habitable zone and ~1 Gyr main-sequence life.',
    params: { massSolar: 2.06, planetDistanceAu: 4.5, bondAlbedo: 0.30 },
    source: 'Bond et al. (2017), ApJ',
  },
  {
    id: 'rigel-progenitor',
    name: 'Massive B/O Star (15 M☉)',
    description: 'Intense UV luminosity; burns through core hydrogen in millions of years before supernova.',
    params: { massSolar: 15.0, planetDistanceAu: 18.0, bondAlbedo: 0.30 },
    source: 'Stellar Structure Scaling Relations',
  },
];

export const STELLAR_ASSUMPTIONS = [
  'Zero-Age Main Sequence (ZAMS) solar-metallicity empirical mass-luminosity and mass-radius scaling laws.',
  'Conservative Habitable Zone boundaries follow radiative flux scaling (inner runaway greenhouse ~0.95 AU, outer max greenhouse ~1.67 AU at 1 L☉, adjusted for stellar effective temperature).',
  'Planetary equilibrium temperature assumes fast rotation and excludes atmospheric greenhouse warming (Earth’s T_eq is 255 K; greenhouse gases raise surface average to 288 K).',
];

export function computeStellarMetrics(rawParams: StellarParams): StellarMetrics {
  const M = Math.min(25, Math.max(0.08, rawParams.massSolar));
  const dAu = Math.min(40, Math.max(0.005, rawParams.planetDistanceAu));
  const albedo = Math.min(0.85, Math.max(0, rawParams.bondAlbedo));

  // Piecewise empirical Main-Sequence Mass-Luminosity relation (L / L_sun)
  let luminositySolar: number;
  if (M < 0.43) {
    luminositySolar = 0.23 * Math.pow(M, 2.3);
  } else if (M < 2.0) {
    luminositySolar = Math.pow(M, 4.0);
  } else if (M < 20.0) {
    luminositySolar = 1.4 * Math.pow(M, 3.5);
  } else {
    luminositySolar = 32000 * M;
  }

  // Empirical Main-Sequence Mass-Radius relation (R / R_sun)
  const radiusSolar = M <= 1.0 ? Math.pow(M, 0.8) : Math.pow(M, 0.57);

  // Stefan-Boltzmann law: L / L_sun = (R / R_sun)^2 * (T / T_sun)^4
  const effectiveTempK = SUN_TEMP_K * Math.pow(luminositySolar / (radiusSolar * radiusSolar), 0.25);

  // Spectral class & blackbody tint
  let spectralClass: SpectralClass;
  let starColorHex: string;
  if (effectiveTempK >= 30000) {
    spectralClass = 'O';
    starColorHex = '#8AB4FF';
  } else if (effectiveTempK >= 10000) {
    spectralClass = 'B';
    starColorHex = '#A8C7FF';
  } else if (effectiveTempK >= 7500) {
    spectralClass = 'A';
    starColorHex = '#DDE8FF';
  } else if (effectiveTempK >= 6000) {
    spectralClass = 'F';
    starColorHex = '#F7F2DC';
  } else if (effectiveTempK >= 5200) {
    spectralClass = 'G';
    starColorHex = '#F5D08A';
  } else if (effectiveTempK >= 3700) {
    spectralClass = 'K';
    starColorHex = '#E59A52';
  } else {
    spectralClass = 'M';
    starColorHex = '#D9644A';
  }

  // Main-sequence lifetime: tau ≈ 10 Gyr * (M / L)
  const mainSequenceLifetimeGyr = SUN_LIFETIME_GYR * (M / luminositySolar);

  // Kopparapu-inspired radiative flux limits adjusted smoothly for stellar T_eff
  const tStar = Math.min(7200, Math.max(2600, effectiveTempK)) - 5780;
  const sEffInner = Math.max(0.75, 1.107 + 1.332e-4 * tStar + 1.58e-8 * tStar * tStar);
  const sEffOuter = Math.max(0.22, 0.356 + 6.171e-5 * tStar + 1.698e-9 * tStar * tStar);

  const habitableZoneInnerAu = Math.sqrt(luminositySolar / sEffInner);
  const habitableZoneOuterAu = Math.sqrt(luminositySolar / sEffOuter);

  // Equilibrium temperature: T_eq = 278.5 * (1 - A)^(1/4) * L^(1/4) / sqrt(d)
  // At L = 1, d = 1 AU, A = 0.30 => T_eq ≈ 254.8 K (exact Earth radiative equilibrium)
  const planetEquilibriumTempK =
    278.5 * Math.pow(1 - albedo, 0.25) * Math.pow(luminositySolar, 0.25) / Math.sqrt(dAu);

  let planetZoneStatus: StellarMetrics['planetZoneStatus'];
  if (dAu < habitableZoneInnerAu) {
    planetZoneStatus = 'Too Hot (Runaway Greenhouse)';
  } else if (dAu <= habitableZoneOuterAu) {
    planetZoneStatus = 'Conservative Habitable Zone';
  } else {
    planetZoneStatus = 'Too Cold (Cryogenic)';
  }

  let evolutionaryEndpoint: StellarMetrics['evolutionaryEndpoint'];
  if (M < 0.45) {
    evolutionaryEndpoint = 'Red Dwarf (Trillion-Year Fade)';
  } else if (M < 8.0) {
    evolutionaryEndpoint = 'Planetary Nebula & White Dwarf';
  } else if (M < 20.0) {
    evolutionaryEndpoint = 'Core-Collapse Supernova & Neutron Star';
  } else {
    evolutionaryEndpoint = 'Core-Collapse Supernova & Black Hole';
  }

  return {
    luminositySolar,
    radiusSolar,
    effectiveTempK,
    spectralClass,
    starColorHex,
    mainSequenceLifetimeGyr,
    habitableZoneInnerAu,
    habitableZoneOuterAu,
    planetEquilibriumTempK,
    planetZoneStatus,
    evolutionaryEndpoint,
  };
}
