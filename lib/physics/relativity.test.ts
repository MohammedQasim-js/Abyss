import test from 'node:test';
import assert from 'node:assert/strict';
import { computeRelativityMetrics, RS_SUN_KM } from './relativity';

test('Schwarzschild radius of 1 solar mass is ~2.953 km', () => {
  assert.ok(Math.abs(RS_SUN_KM - 2.95325) < 0.002);
  const m = computeRelativityMetrics({ massSolar: 1, observerDistanceRs: 10 });
  assert.ok(Math.abs(m.schwarzschildRadiusKm - 2.95325) < 0.002);
  assert.ok(Math.abs(m.photonSphereKm - 1.5 * m.schwarzschildRadiusKm) < 1e-6);
  assert.ok(Math.abs(m.iscoRadiusKm - 3.0 * m.schwarzschildRadiusKm) < 1e-6);
});

test('Time dilation equals sqrt(0.5) at r = 2 R_s and approaches 0 near horizon', () => {
  const at2Rs = computeRelativityMetrics({ massSolar: 4_300_000, observerDistanceRs: 2.0 });
  assert.ok(Math.abs(at2Rs.timeDilationFactor - Math.SQRT1_2) < 1e-6);
  assert.ok(Math.abs(at2Rs.gravitationalRedshiftZ - (Math.SQRT2 - 1)) < 1e-6);

  const nearHorizon = computeRelativityMetrics({ massSolar: 4_300_000, observerDistanceRs: 1.02 });
  assert.ok(nearHorizon.timeDilationFactor < 0.15);
  assert.equal(nearHorizon.orbitalVelocityFractionC, null); // No circular orbit inside 1.5 R_s
});

test('Supermassive black holes have much gentler horizon tidal forces than stellar black holes', () => {
  const stellar = computeRelativityMetrics({ massSolar: 10, observerDistanceRs: 1.5 });
  const supermassive = computeRelativityMetrics({ massSolar: 6_500_000_000, observerDistanceRs: 1.5 });
  assert.ok(stellar.tidalAcceleration2mMS2 > 1e5);
  assert.ok(supermassive.tidalAcceleration2mMS2 < 1e-3);
});
