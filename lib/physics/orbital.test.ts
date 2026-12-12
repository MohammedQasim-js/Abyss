import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOrbitalMetrics,
  computeOrbitalStateAtPhase,
  sampleEqualAreaWedge,
  solveKeplerEquation,
} from './orbital';

test('Kepler Third Law returns exact 1.00 yr period and ~29.78 km/s for Earth baseline', () => {
  const m = computeOrbitalMetrics({
    starMassSolar: 1.0,
    semiMajorAxisAu: 1.0,
    eccentricity: 0.0,
  });
  assert.ok(Math.abs(m.orbitalPeriodYears - 1.0) < 1e-9);
  assert.ok(Math.abs(m.meanOrbitalSpeedKmS - 29.7847) < 0.02);
  assert.ok(Math.abs(m.perihelionAu - 1.0) < 1e-9);
  assert.ok(Math.abs(m.aphelionAu - 1.0) < 1e-9);
});

test('Vis-Viva speed is strictly greater at perihelion than aphelion for elliptical orbits', () => {
  const params = { starMassSolar: 1.0, semiMajorAxisAu: 2.0, eccentricity: 0.5 };
  const m = computeOrbitalMetrics(params);
  assert.ok(Math.abs(m.perihelionAu - 1.0) < 1e-9);
  assert.ok(Math.abs(m.aphelionAu - 3.0) < 1e-9);
  assert.ok(m.perihelionSpeedKmS > m.meanOrbitalSpeedKmS);
  assert.ok(m.meanOrbitalSpeedKmS > m.aphelionSpeedKmS);
  // By angular momentum conservation: r_p * v_p == r_a * v_a
  const L_peri = m.perihelionAu * m.perihelionSpeedKmS;
  const L_aph = m.aphelionAu * m.aphelionSpeedKmS;
  assert.ok(Math.abs(L_peri - L_aph) < 1e-6);
});

test('Kepler equation solver satisfies M = E - e*sin(E) across high eccentricities', () => {
  const e = 0.78;
  for (const M of [0, 0.3, 1.2, 2.5, -1.8]) {
    const E = solveKeplerEquation(M, e);
    const residual = Math.abs(E - e * Math.sin(E) - M);
    assert.ok(residual < 1e-9, `Residual ${residual} too large for M=${M}`);
  }
});

test('Equal-time sweep wedges have equal swept area at perihelion and aphelion', () => {
  const params = { starMassSolar: 1.0, semiMajorAxisAu: 3.0, eccentricity: 0.65 };
  const periWedge = sampleEqualAreaWedge(params, 0.0, 0.08);
  const aphWedge = sampleEqualAreaWedge(params, 0.46, 0.08);
  assert.ok(Math.abs(periWedge.sweptAreaAu2 - aphWedge.sweptAreaAu2) < 1e-9);

  const statePeri = computeOrbitalStateAtPhase(params, 0.0);
  const stateAph = computeOrbitalStateAtPhase(params, 0.5);
  assert.ok(statePeri.radiusAu < stateAph.radiusAu);
  assert.ok(statePeri.speedKmS > stateAph.speedKmS);
});
