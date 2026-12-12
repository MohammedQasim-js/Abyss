import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLensedRayPaths,
  buildSkyPlaneArcs,
  clampLensingParams,
  computeEinsteinRadiusArcsec,
  computeLensingMetrics,
  computeReducedDeflectionArcsec,
  solvePointMassLensEquation,
} from './lensing';

test('Einstein radius scales strictly with sqrt(M) in weak-field thin-lens model', () => {
  const theta1 = computeEinsteinRadiusArcsec(1.0);
  const theta4 = computeEinsteinRadiusArcsec(4.0);
  const theta9 = computeEinsteinRadiusArcsec(9.0);

  assert.ok(theta1 > 0.5 && theta1 < 3.0, `Expected realistic arcsec scale, got ${theta1}`);
  assert.ok(Math.abs(theta4 / theta1 - 2.0) < 1e-9);
  assert.ok(Math.abs(theta9 / theta1 - 3.0) < 1e-9);
});

test('point-mass thin-lens solutions theta_+ and theta_- satisfy beta = theta - theta_E^2 / theta', () => {
  const thetaE = 1.65;
  const beta = 0.82;
  const sol = solvePointMassLensEquation(beta, thetaE);

  const checkPlus = sol.thetaPlusArcsec - (thetaE * thetaE) / sol.thetaPlusArcsec;
  const checkMinus = sol.thetaMinusArcsec - (thetaE * thetaE) / sol.thetaMinusArcsec;

  assert.ok(Math.abs(checkPlus - beta) < 1e-9);
  assert.ok(Math.abs(checkMinus - beta) < 1e-9);
  assert.ok(sol.thetaPlusArcsec > thetaE);
  assert.ok(sol.thetaMinusArcsec < 0 && Math.abs(sol.thetaMinusArcsec) < thetaE);
  assert.ok(sol.totalMagnification > 1.0);
});

test('perfect source alignment (beta = 0) yields Einstein Ring regime with finite magnification', () => {
  const metrics = computeLensingMetrics({
    lensMass10e12Solar: 3.0,
    sourceOffsetArcsec: 0,
    rayCount: 9,
    lensingStrengthScale: 1.0,
  });

  assert.equal(metrics.regime, 'Einstein Ring');
  assert.equal(metrics.normalizedOffsetU, 0);
  assert.ok(Math.abs(metrics.primaryImageArcsec - metrics.einsteinRadiusArcsec) < 1e-9);
  assert.ok(Math.abs(metrics.secondaryImageArcsec + metrics.einsteinRadiusArcsec) < 1e-9);
  assert.ok(Number.isFinite(metrics.totalMagnification) && metrics.totalMagnification > 5);

  const skyArcs = buildSkyPlaneArcs({
    lensMass10e12Solar: 3.0,
    sourceOffsetArcsec: 0,
    rayCount: 9,
    lensingStrengthScale: 1.0,
  });
  assert.equal(skyArcs.length, 1);
  assert.equal(skyArcs[0].kind, 'ring');
});

test('deflection angle weakens inversely with impact parameter and ray paths stay finite', () => {
  const alphaNear = Math.abs(computeReducedDeflectionArcsec(1.0, 1.5));
  const alphaFar = Math.abs(computeReducedDeflectionArcsec(2.0, 1.5));
  assert.ok(Math.abs(alphaNear / alphaFar - 2.0) < 1e-9);

  // Singularity guard near b = 0
  const alphaCore = computeReducedDeflectionArcsec(0.0, 1.5);
  assert.ok(Number.isFinite(alphaCore));

  const safeParams = clampLensingParams({
    lensMass10e12Solar: -5,
    sourceOffsetArcsec: Number.NaN,
    rayCount: 50,
    lensingStrengthScale: 100,
  });
  const rays = buildLensedRayPaths(safeParams);
  assert.ok(rays.length >= 5);
  assert.ok(
    rays.every((ray) =>
      ray.points.every((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y))
    )
  );
});
