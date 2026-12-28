import type { LessonTopicCategory } from '@/lib/types';

export interface NasaEyesDestination {
  id: 'solar-system' | 'exoplanets' | 'asteroids' | 'portal';
  title: string;
  subtitle: string;
  url: string;
  sourceLabel: string;
  visualNote: string;
}

const EYES_SOLAR_SYSTEM: NasaEyesDestination = {
  id: 'solar-system',
  title: "NASA's Eyes on the Solar System",
  subtitle: 'Real-time 3D mission trajectories, planets, and outer moons powered by JPL ephemeris data.',
  url: 'https://eyes.nasa.gov/apps/solar-system/',
  sourceLabel: 'NASA Jet Propulsion Laboratory (JPL) · NASA Eyes',
  visualNote:
    'Combines verified JPL orbital ephemerides and telemetry with interactive 3D geometric models and surface textures.',
};

const EYES_EXOPLANETS: NasaEyesDestination = {
  id: 'exoplanets',
  title: "NASA's Eyes on Exoplanets",
  subtitle: 'Explore thousands of confirmed worlds beyond our Solar System scaled from the NASA Exoplanet Archive.',
  url: 'https://eyes.nasa.gov/apps/exo/',
  sourceLabel: 'NASA Exoplanet Science Institute (NExScI) · NASA Eyes',
  visualNote:
    'Orbital periods, radii, and distances come from confirmed archive measurements; close-up planet surfaces are artist concepts.',
};

const EYES_ASTEROIDS: NasaEyesDestination = {
  id: 'asteroids',
  title: "NASA's Eyes on Asteroids",
  subtitle: 'Inspect near-Earth objects, orbital mechanics, and active small-body missions in 3D.',
  url: 'https://eyes.nasa.gov/apps/asteroids/',
  sourceLabel: 'NASA CNEOS & JPL · NASA Eyes',
  visualNote:
    'Trajectory positions reflect real JPL Horizons orbital elements paired with generalized 3D asteroid visualizations.',
};

const EYES_PORTAL: NasaEyesDestination = {
  id: 'portal',
  title: "NASA's Eyes Visualization Portal",
  subtitle: 'Official browser-based NASA 3D visualization suite covering Earth, Solar System, Exoplanets, and Asteroids.',
  url: 'https://science.nasa.gov/eyes/',
  sourceLabel: 'NASA Science · JPL Visualization Technology Applications',
  visualNote:
    'NASA Eyes blends live/archived mission telemetry with stylized 3D scientific visualizations for spatial context.',
};

export const NASA_EYES_CATALOG: readonly NasaEyesDestination[] = [
  EYES_SOLAR_SYSTEM,
  EYES_EXOPLANETS,
  EYES_ASTEROIDS,
  EYES_PORTAL,
];

const SLUG_TO_EYES: Record<string, NasaEyesDestination> = {
  'solar-system': EYES_SOLAR_SYSTEM,
  sun: EYES_SOLAR_SYSTEM,
  earth: EYES_SOLAR_SYSTEM,
  mars: EYES_SOLAR_SYSTEM,
  jupiter: EYES_SOLAR_SYSTEM,
  saturn: EYES_SOLAR_SYSTEM,
  enceladus: EYES_SOLAR_SYSTEM,
  europa: EYES_SOLAR_SYSTEM,
  'trappist-1e': EYES_EXOPLANETS,
  'orion-nebula': EYES_PORTAL,
  'crab-nebula': EYES_PORTAL,
  'andromeda-galaxy': EYES_PORTAL,
  'sagittarius-a': EYES_PORTAL,
  'm87-star': EYES_PORTAL,
};

const CATEGORY_TO_EYES: Record<LessonTopicCategory, NasaEyesDestination> = {
  Gravity: EYES_SOLAR_SYSTEM,
  'Orbital Mechanics': EYES_ASTEROIDS,
  Exoplanets: EYES_EXOPLANETS,
  'Black Holes': EYES_PORTAL,
  'Stars & Stellar Evolution': EYES_EXOPLANETS,
  Galaxies: EYES_PORTAL,
  'Gravitational Lensing': EYES_PORTAL,
  'Space-Time & Relativity': EYES_PORTAL,
};

export function getNasaEyesForObjectSlug(slug: string): NasaEyesDestination {
  return Object.hasOwn(SLUG_TO_EYES, slug) ? SLUG_TO_EYES[slug] : EYES_PORTAL;
}

export function getNasaEyesForLessonCategory(
  category: LessonTopicCategory
): NasaEyesDestination {
  return Object.hasOwn(CATEGORY_TO_EYES, category)
    ? CATEGORY_TO_EYES[category]
    : EYES_PORTAL;
}
