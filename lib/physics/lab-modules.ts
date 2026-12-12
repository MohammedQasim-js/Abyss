import type { PhysicsLabId } from '@/lib/types';

export interface PhysicsLabModuleMeta {
  id: PhysicsLabId;
  title: string;
  subtitle: string;
  difficulty: 'Foundations' | 'Intermediate' | 'Astrophysics';
  featured: boolean;
  durationLabel: string;
  teaches: string;
  keyConcepts: readonly string[];
  modelSummary: string;
}

export const PHYSICS_LAB_MODULES: readonly PhysicsLabModuleMeta[] = [
  {
    id: 'orbital',
    title: 'Orbital Mechanics',
    subtitle: 'Newtonian Two-Body Gravity & Trajectories',
    difficulty: 'Foundations',
    featured: true,
    durationLabel: 'Interactive Lab · 4-Step Guided Experiment',
    teaches:
      'Explore how central mass and initial tangential velocity shape circular orbits, stretched ellipses, and hyperbolic escape trajectories using a live symplectic integrator.',
    keyConcepts: [
      'Newtonian gravity (F = GMm/r²)',
      'Circular vs. escape velocity',
      'Energy & angular momentum conservation',
    ],
    modelSummary: 'Simplified 2D Newtonian two-body point-mass approximation',
  },
  {
    id: 'lensing',
    title: 'Gravitational Lensing',
    subtitle: 'Light Bending, Multiple Images & Einstein Rings',
    difficulty: 'Intermediate',
    featured: true,
    durationLabel: 'Interactive Lab · 4-Step Guided Experiment',
    teaches:
      'Observe how massive galaxies and clusters deflect background light rays, creating displaced double images, luminous tangential arcs, and complete Einstein rings.',
    keyConcepts: [
      'Einstein angular radius (θ_E ∝ √M)',
      'Weak-field light deflection (α ∝ 1/b)',
      'Flux magnification & alignment symmetry',
    ],
    modelSummary: 'Simplified weak-field thin point-mass gravitational lens model',
  },
  {
    id: 'relativity',
    title: 'Black Hole Relativity',
    subtitle: 'Schwarzschild Horizon, Time Dilation & Tides',
    difficulty: 'Astrophysics',
    featured: false,
    durationLabel: 'Interactive Lab · Analytical Metric',
    teaches:
      'Measure how clock rates slow, light redshifts, and tidal stretching varies from stellar-mass black holes up to ultramassive galactic nuclei like M87*.',
    keyConcepts: [
      'Schwarzschild radius (R_s = 2GM/c²)',
      'Gravitational time dilation & redshift',
      'Horizon tidal gradients vs. mass',
    ],
    modelSummary: 'Exact non-rotating uncharged Schwarzschild metric solution',
  },
  {
    id: 'stellar',
    title: 'Stellar & Habitable Zone',
    subtitle: 'Main-Sequence Scaling & Planetary Climate',
    difficulty: 'Foundations',
    featured: false,
    durationLabel: 'Interactive Lab · Scaling Relations',
    teaches:
      'Discover how a star’s mass dictates its luminosity, color, main-sequence lifetime, evolutionary remnant, and the orbital distance of its temperate habitable zone.',
    keyConcepts: [
      'Mass–luminosity power-law scaling',
      'Circumstellar habitable zone bounds',
      'Bare planetary equilibrium temperature',
    ],
    modelSummary: 'Zero-age main-sequence power-law & radiative balance model',
  },
];

export const RELATIVITY_LEARNING_SECTIONS = {
  whatSeeing:
    'A calibrated spacetime radial profile around a non-rotating Schwarzschild black hole showing the Event Horizon (1.0 R_s), Photon Sphere (1.5 R_s), Innermost Stable Circular Orbit (3.0 R_s), and your hovering probe’s live clock rate relative to a distant observer.',
  whatIfChange:
    'Moving the probe closer to 1.0 R_s slows proper time dramatically and sends gravitational redshift climbing toward infinity. Raising black hole mass enlarges the horizon linearly (R_s ∝ M) while dramatically reducing tidal stretching right outside the horizon.',
  whyHappens:
    'In General Relativity, mass-energy curves spacetime geometry so clocks deeper in a gravitational well tick slower by √(1 − R_s / r). Because tidal forces scale as M / r³, at r = R_s ∝ M the horizon tidal gradient drops as 1 / M².',
  whatLearn: [
    'Gravitational time dilation depends purely on the dimensionless ratio r / R_s.',
    'Supermassive black holes have far gentler tidal forces at their event horizon than stellar-mass black holes.',
    'Below the 3.0 R_s ISCO, circular orbits become unstable and matter plunges inward.',
  ],
} as const;

export const STELLAR_LEARNING_SECTIONS = {
  whatSeeing:
    'A radial cross-section of a main-sequence star and its circumstellar habitable zone, paired with an orbiting planet whose bare radiative equilibrium temperature responds immediately to stellar mass, distance, and surface reflectivity (Bond albedo).',
  whatIfChange:
    'Slightly increasing stellar mass boosts luminosity dramatically (L ∝ M³·⁵), pushing the habitable zone far outward while slashing stellar lifetime. Lowering stellar mass into the red-dwarf regime pulls the temperate zone tight against the star.',
  whyHappens:
    'Higher core pressure in massive stars accelerates nuclear fusion far faster than their extra fuel reserve grows, producing blue-hot short-lived stars. Equilibrium temperature balances absorbed starlight against thermal infrared emission (Stefan–Boltzmann law).',
  whatLearn: [
    'Stellar mass is the master variable determining spectral class, luminosity, and evolutionary fate.',
    'Red dwarfs burn slowly for hundreds of billions of years, whereas O-type giants exhaust their cores in millions of years.',
    'Bare radiative balance ignores atmospheric greenhouse warming, which raises Earth’s real surface above its 255 K equilibrium temperature.',
  ],
} as const;
