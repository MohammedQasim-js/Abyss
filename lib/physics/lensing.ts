// Deterministic Simplified Gravitational Lensing Simulation Engine
// Model: Weak-field thin point-mass lens approximation (Schwarzschild light deflection)
//
// Key physics formulas (explicit units):
//   - Schwarzschild radius: R_s = 2 G M / c^2  (m)
//   - Einstein angular radius:
//       theta_E = sqrt( (4 G M / c^2) * (D_LS / (D_L * D_S)) )  (radians -> arcseconds)
//   - Point-mass thin-lens equation:
//       beta = theta - theta_E^2 / theta
//       => theta_plus  = 0.5 * (beta + sqrt(beta^2 + 4 * theta_E^2))
//       => theta_minus = 0.5 * (beta - sqrt(beta^2 + 4 * theta_E^2))
//   - Weak-field deflection angle for impact parameter b:
//       alpha_hat(b) = 4 G M / (c^2 * b) = 2 R_s / b
//   - Point-source image magnifications (u = |beta| / theta_E):
//       mu_plus  = 0.5 * ( (u^2 + 2) / (u * sqrt(u^2 + 4)) + 1 )
//       mu_minus = 0.5 * ( (u^2 + 2) / (u * sqrt(u^2 + 4)) - 1 )
//
// Model assumptions:
//   - Simplified weak-field thin-lens point-mass approximation (not full General Relativity
//     geodesic ray-tracing around a spinning Kerr black hole).
//   - Assumes small deflection angles (alpha << 1 rad) and a single spherically symmetric
//     point mass lens at fixed cosmological angular-diameter distances.

export const G_SI = 6.6743e-11; // m^3 kg^-1 s^-2
export const C_SI = 299_792_458; // m/s
export const SOLAR_MASS_KG = 1.98847e30; // kg
export const MEGAPARSEC_M = 3.085677581491367e22; // m
export const RAD_TO_ARCSEC = (180 / Math.PI) * 3600; // ~206,264.806 arcsec/rad

// Cosmological reference geometry for a galaxy-scale strong gravitational lens:
// Lens at D_L = 1000 Mpc (~z = 0.35), background source at D_S = 2000 Mpc (~z = 1.0)
export const REF_LENS_DISTANCE_MPC = 1000;
export const REF_SOURCE_DISTANCE_MPC = 2000;
export const REF_LENS_SOURCE_DISTANCE_MPC = 1000;

export interface LensingParams {
  lensMass10e12Solar: number; // 0.2 to 25.0 (in units of 10^12 M_sun)
  sourceOffsetArcsec: number; // -3.5 to +3.5 arcsec (0 = perfect alignment -> Einstein Ring)
  rayCount: number; // 5 to 15 light rays in the optical-bench visualization
  lensingStrengthScale: number; // 0.5 to 2.0 illustrative visual curvature multiplier (1.0 = physical ratio)
}

export type LensingRegime =
  | 'Einstein Ring'
  | 'Strong Lensing Arcs'
  | 'Double Image Split'
  | 'Weak Deflection';

export interface LensedImageSolution {
  thetaPlusArcsec: number;
  thetaMinusArcsec: number;
  magnificationPlus: number;
  magnificationMinus: number;
  totalMagnification: number;
}

export interface LensingMetrics {
  lensMassSolar: number;
  einsteinRadiusArcsec: number;
  einsteinRadiusKpc: number;
  normalizedOffsetU: number;
  regime: LensingRegime;
  primaryImageArcsec: number;
  secondaryImageArcsec: number;
  primaryMagnification: number;
  secondaryMagnification: number;
  totalMagnification: number;
  peakDeflectionArcsec: number;
}

export interface LightRayPoint {
  x: number; // Normalized optical axis [-1 (source), 0 (lens), +1 (observer)]
  y: number; // Normalized transverse coordinate (in arcsec-equivalent sky units)
}

export interface LensedRayPath {
  id: string;
  kind: 'primary-image' | 'secondary-image' | 'ambient-field';
  impactParamArcsec: number;
  deflectionArcsec: number;
  points: LightRayPoint[];
  apparentLinePoints?: LightRayPoint[];
}

export interface SkyPlaneArcSample {
  id: string;
  kind: 'ring' | 'primary-arc' | 'secondary-arc';
  centerAngleRad: number;
  radiusArcsec: number;
  angularSpanRad: number;
  radialThicknessArcsec: number;
  brightness: number;
}

export interface LensingGuidedStep {
  id: string;
  stepNumber: number;
  title: string;
  instruction: string;
  whatToWatch: string;
  params: LensingParams;
}

export const LENSING_LIMITS = {
  lensMass10e12Solar: { min: 0.2, max: 25.0, step: 0.1 },
  sourceOffsetArcsec: { min: -3.5, max: 3.5, step: 0.05 },
  rayCount: { min: 5, max: 15, step: 2 },
  lensingStrengthScale: { min: 0.5, max: 2.0, step: 0.1 },
} as const;

export const DEFAULT_LENSING_PARAMS: LensingParams = {
  lensMass10e12Solar: 2.5,
  sourceOffsetArcsec: 0.8,
  rayCount: 9,
  lensingStrengthScale: 1.0,
};

export const LENSING_ASSUMPTIONS: readonly string[] = [
  'Simplified weak-field thin point-mass gravitational lens approximation (Einstein angle θ_E ∝ √M).',
  'Assumes a spherically symmetric lens mass at D_L = 1,000 Mpc and background source at D_S = 2,000 Mpc with small deflection angles.',
  'Does not solve full nonlinear General Relativity geodesic equations, rotating Kerr black hole shadows, or elliptical galaxy halo shear.',
  'Ray bends in the optical-bench side view are visually exaggerated relative to cosmological distances so deflection geometry is clear.',
];

export const LENSING_GUIDED_EXPERIMENTS: readonly LensingGuidedStep[] = [
  {
    id: 'weak-deflection',
    stepNumber: 1,
    title: 'Off-Axis Weak Deflection',
    instruction:
      'Set lens mass to 1.0 × 10¹² M☉ and place the background galaxy far off-axis at +2.60 arcsec.',
    whatToWatch:
      'Light passing closer to the central mass bends slightly inward, nudging the primary image outward while the counter-image remains faint and close to the lens core.',
    params: {
      lensMass10e12Solar: 1.0,
      sourceOffsetArcsec: 2.6,
      rayCount: 9,
      lensingStrengthScale: 1.0,
    },
  },
  {
    id: 'double-image',
    stepNumber: 2,
    title: 'Strong Double-Image Split',
    instruction:
      'Increase lens mass to 3.0 × 10¹² M☉ and bring the background source closer to alignment (+0.85 arcsec).',
    whatToWatch:
      'Two distinct curved paths wrap around opposite sides of the massive galaxy and converge on the telescope, producing two magnified arcs in the observer sky view.',
    params: {
      lensMass10e12Solar: 3.0,
      sourceOffsetArcsec: 0.85,
      rayCount: 11,
      lensingStrengthScale: 1.0,
    },
  },
  {
    id: 'einstein-ring',
    stepNumber: 3,
    title: 'Perfect Alignment: The Einstein Ring',
    instruction:
      'Align the source directly behind the lens mass by setting source offset to 0.00 arcsec.',
    whatToWatch:
      'Because the geometry is now rotationally symmetric, light bends equally around every side of the lens, smearing the background galaxy into a complete glowing Einstein Ring at radius θ_E.',
    params: {
      lensMass10e12Solar: 3.0,
      sourceOffsetArcsec: 0.0,
      rayCount: 11,
      lensingStrengthScale: 1.0,
    },
  },
  {
    id: 'cluster-mass',
    stepNumber: 4,
    title: 'Galaxy Cluster Mass Boost',
    instruction:
      'Raise lens mass to 14.0 × 10¹² M☉ with a moderate +1.10 arcsec offset.',
    whatToWatch:
      'Because θ_E scales with √M, multiplying lens mass expands the Einstein radius dramatically—bending even distant light rays and stretching the sky-plane arcs.',
    params: {
      lensMass10e12Solar: 14.0,
      sourceOffsetArcsec: 1.1,
      rayCount: 13,
      lensingStrengthScale: 1.0,
    },
  },
];

export const LENSING_LEARNING_SECTIONS = {
  whatSeeing:
    'Two synchronized views of gravitational lensing. On the left, light rays emitted by a distant background source bend around a foreground massive galaxy or cluster before reaching our telescope. On the right, the Observer Sky Plane shows how those bent paths appear through a telescope: shifted double images, tangential arcs, or a full Einstein Ring.',
  whatIfChange:
    'Increasing Lens Mass expands the Einstein radius (θ_E ∝ √M), pulling wider rays inward and increasing image separation. Sliding Source Offset toward 0.00" aligns the source behind the lens, dramatically boosting flux magnification and merging separate arcs into a symmetric Einstein Ring.',
  whyHappens:
    'Mass curves surrounding spacetime, causing passing photons to follow curved null paths deflected by angle α = 4GM / (c²b) in the weak-field limit. Because our eyes and telescopes trace arriving light backward in straight lines, bent rays appear to come from multiple displaced positions around the foreground mass.',
  whatLearn: [
    'Gravity bends light even though photons have zero rest mass, because light travels along curved spacetime.',
    'A single background galaxy can appear as multiple distorted images or a complete Einstein Ring depending on alignment (β / θ_E).',
    'Astronomers measure Einstein ring radii to weigh dark matter halos in distant galaxies and clusters directly.',
  ],
} as const;

function sanitizeFinite(val: number, fallback: number): number {
  return Number.isFinite(val) ? val : fallback;
}

export function clampLensingParams(raw: LensingParams): LensingParams {
  const { lensMass10e12Solar, sourceOffsetArcsec, rayCount, lensingStrengthScale } =
    LENSING_LIMITS;
  const clampedCount = Math.round(
    Math.min(
      rayCount.max,
      Math.max(rayCount.min, sanitizeFinite(raw.rayCount, DEFAULT_LENSING_PARAMS.rayCount))
    )
  );
  // Keep rayCount odd so a central alignment ray is symmetric
  const oddCount = clampedCount % 2 === 0 ? clampedCount + 1 : clampedCount;

  return {
    lensMass10e12Solar: Math.min(
      lensMass10e12Solar.max,
      Math.max(
        lensMass10e12Solar.min,
        sanitizeFinite(raw.lensMass10e12Solar, DEFAULT_LENSING_PARAMS.lensMass10e12Solar)
      )
    ),
    sourceOffsetArcsec: Math.min(
      sourceOffsetArcsec.max,
      Math.max(
        sourceOffsetArcsec.min,
        sanitizeFinite(raw.sourceOffsetArcsec, DEFAULT_LENSING_PARAMS.sourceOffsetArcsec)
      )
    ),
    rayCount: Math.min(rayCount.max, Math.max(rayCount.min, oddCount)),
    lensingStrengthScale: Math.min(
      lensingStrengthScale.max,
      Math.max(
        lensingStrengthScale.min,
        sanitizeFinite(
          raw.lensingStrengthScale,
          DEFAULT_LENSING_PARAMS.lensingStrengthScale
        )
      )
    ),
  };
}

/**
 * Computes exact weak-field point-mass Einstein angular radius (in arcseconds)
 * at reference cosmological distances D_L = 1000 Mpc, D_S = 2000 Mpc, D_LS = 1000 Mpc.
 */
export function computeEinsteinRadiusArcsec(
  lensMass10e12Solar: number,
  lensingStrengthScale = 1.0
): number {
  const safeMass = Math.max(0.05, sanitizeFinite(lensMass10e12Solar, 1.0));
  const safeScale = Math.max(0.25, sanitizeFinite(lensingStrengthScale, 1.0));
  const massKg = safeMass * 1e12 * SOLAR_MASS_KG;
  const dL = REF_LENS_DISTANCE_MPC * MEGAPARSEC_M;
  const dS = REF_SOURCE_DISTANCE_MPC * MEGAPARSEC_M;
  const dLS = REF_LENS_SOURCE_DISTANCE_MPC * MEGAPARSEC_M;

  const thetaERad = Math.sqrt(
    ((4 * G_SI * massKg) / (C_SI * C_SI)) * (dLS / (dL * dS))
  );
  return thetaERad * RAD_TO_ARCSEC * safeScale;
}

/**
 * Solves the point-mass thin-lens equation beta = theta - theta_E^2 / theta
 * for both lensed image angular positions and point-source magnifications.
 * Clamps extreme u -> 0 magnification to a realistic finite-source cap (18x)
 * so UI displays stay physically informative without Infinity/NaN.
 */
export function solvePointMassLensEquation(
  betaArcsec: number,
  thetaEArcsec: number
): LensedImageSolution {
  const thetaE = Math.max(0.01, thetaEArcsec);
  const disc = Math.sqrt(betaArcsec * betaArcsec + 4 * thetaE * thetaE);
  const thetaPlusArcsec = 0.5 * (betaArcsec + disc);
  const thetaMinusArcsec = 0.5 * (betaArcsec - disc);

  // Finite background galaxy angular radius (~0.07 arcsec) prevents unphysical infinite magnification at u = 0
  const uRaw = Math.abs(betaArcsec) / thetaE;
  const uEff = Math.max(uRaw, 0.065);
  const common = (uEff * uEff + 2) / (2 * uEff * Math.sqrt(uEff * uEff + 4));
  const magnificationPlus = common + 0.5;
  const magnificationMinus = Math.abs(common - 0.5);
  const totalMagnification = magnificationPlus + magnificationMinus;

  return {
    thetaPlusArcsec,
    thetaMinusArcsec,
    magnificationPlus,
    magnificationMinus,
    totalMagnification,
  };
}

/**
 * Computes weak-field deflection angle alpha_hat = theta_E^2 / b (in reduced-lens arcsec units)
 * with a softening floor near the lens core to avoid singularities.
 */
export function computeReducedDeflectionArcsec(
  impactParamArcsec: number,
  thetaEArcsec: number
): number {
  const sign = impactParamArcsec >= 0 ? 1 : -1;
  const safeAbsB = Math.max(Math.abs(impactParamArcsec), 0.35);
  return sign * ((thetaEArcsec * thetaEArcsec) / safeAbsB);
}

/**
 * Computes the complete deterministic lensing readout bundle.
 */
export function computeLensingMetrics(rawParams: LensingParams): LensingMetrics {
  const params = clampLensingParams(rawParams);
  const einsteinRadiusArcsec = computeEinsteinRadiusArcsec(
    params.lensMass10e12Solar,
    params.lensingStrengthScale
  );
  // Physical Einstein radius at D_L = 1000 Mpc: R_E = D_L * theta_E(rad) in kpc
  const einsteinRadiusKpc =
    (REF_LENS_DISTANCE_MPC * 1000 * einsteinRadiusArcsec) / RAD_TO_ARCSEC;

  const solution = solvePointMassLensEquation(
    params.sourceOffsetArcsec,
    einsteinRadiusArcsec
  );
  const normalizedOffsetU = Math.abs(params.sourceOffsetArcsec) / einsteinRadiusArcsec;

  let regime: LensingRegime;
  if (normalizedOffsetU <= 0.14) {
    regime = 'Einstein Ring';
  } else if (normalizedOffsetU <= 0.72) {
    regime = 'Strong Lensing Arcs';
  } else if (normalizedOffsetU <= 1.45) {
    regime = 'Double Image Split';
  } else {
    regime = 'Weak Deflection';
  }

  // Peak physical deflection for the primary image path: alpha_reduced = theta_E^2 / |theta+|
  const peakDeflectionArcsec = Math.abs(
    computeReducedDeflectionArcsec(solution.thetaPlusArcsec, einsteinRadiusArcsec)
  );

  return {
    lensMassSolar: params.lensMass10e12Solar * 1e12,
    einsteinRadiusArcsec,
    einsteinRadiusKpc,
    normalizedOffsetU,
    regime,
    primaryImageArcsec: solution.thetaPlusArcsec,
    secondaryImageArcsec: solution.thetaMinusArcsec,
    primaryMagnification: solution.magnificationPlus,
    secondaryMagnification: solution.magnificationMinus,
    totalMagnification: solution.totalMagnification,
    peakDeflectionArcsec,
  };
}

/**
 * Generates smooth curved optical-bench ray trajectories from source (x = -1)
 * past the central lens mass (x = 0) to the observer (x = +1).
 * Includes:
 *   - The exact two converging image rays passing at theta_+ and theta_- that
 *     reach the observer at (1, 0), plus their straight backward apparent lines.
 *   - A symmetric bundle of ambient background rays bent by alpha(b) = theta_E^2 / b
 *     so learners clearly see stronger curvature closer to the lens mass.
 */
export function buildLensedRayPaths(
  rawParams: LensingParams,
  samplesPerRay = 48
): LensedRayPath[] {
  const params = clampLensingParams(rawParams);
  const metrics = computeLensingMetrics(params);
  const beta = params.sourceOffsetArcsec;
  const thetaE = metrics.einsteinRadiusArcsec;
  const paths: LensedRayPath[] = [];

  // Helper: smooth C1-continuous quadratic/hyperbolic bend centered at lens plane x = 0
  // Starts at (-1, yStart), passes through (0, yLens), ends at (+1, yEnd)
  const buildSmoothBentRay = (
    yStart: number,
    yLens: number,
    yEnd: number
  ): LightRayPoint[] => {
    const pts: LightRayPoint[] = [];
    // Use a soft hyperbolic-tangent transition around x = 0 so rays curve smoothly near the mass
    const slopeLeft = yLens - yStart;
    const slopeRight = yEnd - yLens;
    const avgSlope = 0.5 * (slopeLeft + slopeRight);
    const halfJump = 0.5 * (slopeRight - slopeLeft);
    const k = 4.2; // Smooth curvature localization width around the gravitational potential
    const normAt1 = Math.log(Math.cosh(k)) / k;

    for (let i = 0; i <= samplesPerRay; i++) {
      const x = -1 + (2 * i) / samplesPerRay;
      // Smooth integral of tanh(k*x) gives curved deflection concentrated near x = 0
      const smoothCorner = Math.log(Math.cosh(k * x)) / k;
      // Normalize so ray hits exact endpoints at x = -1 and x = +1
      const yBase = yLens + avgSlope * x + halfJump * (smoothCorner - normAt1 * 0);
      // Adjust slight vertical offset at endpoints to guarantee exact source/observer contact
      const yAtMinus1 = yLens - avgSlope + halfJump * normAt1;
      const yAtPlus1 = yLens + avgSlope + halfJump * normAt1;
      const errLeft = yStart - yAtMinus1;
      const errRight = yEnd - yAtPlus1;
      const t = (x + 1) / 2;
      const y = yBase + errLeft * (1 - t) + errRight * t;
      pts.push({ x, y });
    }
    return pts;
  };

  // 1. Primary converging ray (upper / same-side image at theta_+)
  const thetaPlus = metrics.primaryImageArcsec;
  paths.push({
    id: 'primary-image',
    kind: 'primary-image',
    impactParamArcsec: thetaPlus,
    deflectionArcsec: Math.abs(thetaPlus - beta),
    points: buildSmoothBentRay(beta, thetaPlus, 0),
    // Straight backward apparent sightline from observer (1, 0) through (0, thetaPlus) to (-1, 2*thetaPlus)
    apparentLinePoints: [
      { x: 1, y: 0 },
      { x: -1, y: 2 * thetaPlus },
    ],
  });

  // 2. Secondary converging ray (opposite-side image at theta_-)
  const thetaMinus = metrics.secondaryImageArcsec;
  paths.push({
    id: 'secondary-image',
    kind: 'secondary-image',
    impactParamArcsec: thetaMinus,
    deflectionArcsec: Math.abs(thetaMinus - beta),
    points: buildSmoothBentRay(beta, thetaMinus, 0),
    apparentLinePoints: [
      { x: 1, y: 0 },
      { x: -1, y: 2 * thetaMinus },
    ],
  });

  // 3. Ambient parallel/field rays showing radial dependence of deflection (alpha ~ 1/b)
  const ambientCount = Math.max(3, params.rayCount - 2);
  const maxImpact = 4.6;
  for (let i = 0; i < ambientCount; i++) {
    const frac = ambientCount === 1 ? 0 : (i / (ambientCount - 1)) * 2 - 1; // [-1, 1]
    const b = frac * maxImpact;
    if (Math.abs(b) < 0.48) continue; // Skip rays colliding with central core

    const deflection = computeReducedDeflectionArcsec(b, thetaE);
    // Clamped deflection for clean visual readability
    const cappedDefl = Math.sign(deflection) * Math.min(Math.abs(deflection), 4.2);
    const yEnd = b - cappedDefl;
    paths.push({
      id: `ambient-${i}`,
      kind: 'ambient-field',
      impactParamArcsec: b,
      deflectionArcsec: Math.abs(deflection),
      points: buildSmoothBentRay(b, b, yEnd),
    });
  }

  return paths;
}

/**
 * Generates observer sky-plane lensed arc geometry (complete Einstein Ring when
 * aligned, or primary + secondary tangential arcs as the source moves off-axis).
 */
export function buildSkyPlaneArcs(rawParams: LensingParams): SkyPlaneArcSample[] {
  const params = clampLensingParams(rawParams);
  const metrics = computeLensingMetrics(params);
  const thetaE = metrics.einsteinRadiusArcsec;
  const u = metrics.normalizedOffsetU;

  // Source lies along the vertical axis (+Y if sourceOffset >= 0, -Y if < 0)
  const primaryAngle = params.sourceOffsetArcsec >= 0 ? -Math.PI / 2 : Math.PI / 2;
  const secondaryAngle = primaryAngle + Math.PI;

  if (u <= 0.14) {
    return [
      {
        id: 'einstein-ring',
        kind: 'ring',
        centerAngleRad: 0,
        radiusArcsec: thetaE,
        angularSpanRad: Math.PI * 2,
        radialThicknessArcsec: 0.16,
        brightness: 1.0,
      },
    ];
  }

  // Tangential stretch increases strongly as u -> 0
  const primarySpan = Math.min(Math.PI * 1.45, Math.max(0.28, 1.35 / Math.pow(u, 0.85)));
  const secondarySpan = Math.min(Math.PI * 1.2, Math.max(0.18, 0.95 / Math.pow(u, 0.95)));

  return [
    {
      id: 'primary-arc',
      kind: 'primary-arc',
      centerAngleRad: primaryAngle,
      radiusArcsec: Math.abs(metrics.primaryImageArcsec),
      angularSpanRad: primarySpan,
      radialThicknessArcsec: Math.min(0.26, 0.11 + 0.04 * Math.min(metrics.primaryMagnification, 4)),
      brightness: Math.min(1, 0.55 + 0.18 * metrics.primaryMagnification),
    },
    {
      id: 'secondary-arc',
      kind: 'secondary-arc',
      centerAngleRad: secondaryAngle,
      radiusArcsec: Math.abs(metrics.secondaryImageArcsec),
      angularSpanRad: secondarySpan,
      radialThicknessArcsec: Math.max(
        0.07,
        Math.min(0.2, 0.08 + 0.06 * Math.min(metrics.secondaryMagnification, 2.5))
      ),
      brightness: Math.max(0.22, Math.min(0.92, 0.25 + 0.35 * metrics.secondaryMagnification)),
    },
  ];
}
