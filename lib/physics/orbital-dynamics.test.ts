import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampOrbitalDynamicsParams,
  computeOrbitalAnalyticalSummary,
  computeOrbitalLiveTelemetry,
  createInitialOrbitalState,
  DEFAULT_ORBITAL_DYNAMICS_PARAMS,
  samplePredictedConicPath,
  stepOrbitalState,
} from './orbital-dynamics';

test('circular baseline at 1 AU around 1 M_sun yields Circular regime, e ~ 0, and T ~ 1.00 yr', () => {
  const summary = computeOrbitalAnalyticalSummary(DEFAULT_ORBITAL_DYNAMICS_PARAMS);
  assert.equal(summary.regime, 'Circular');
  assert.ok(summary.eccentricity < 0.005, `Expected e < 0.005, got ${summary.eccentricity}`);
  assert.ok(
    summary.orbitalPeriodYears !== null && Math.abs(summary.orbitalPeriodYears - 1.0) < 0.005,
    `Expected T ~ 1.0 yr, got ${summary.orbitalPeriodYears}`
  );
  assert.ok(Math.abs(summary.circularVelocityKmS - 29.784) < 0.02);
  assert.ok(Math.abs(summary.escapeVelocityKmS - 42.122) < 0.03);
});

test('raising initial velocity transitions smoothly from Elliptical to Hyperbolic Escape', () => {
  const elliptical = computeOrbitalAnalyticalSummary({
    centralMassSolar: 1.0,
    initialDistanceAu: 1.0,
    initialVelocityKmS: 36.0,
    simulationSpeed: 1.0,
  });
  assert.ok(
    elliptical.regime === 'Elliptical' || elliptical.regime === 'Highly Eccentric'
  );
  assert.ok(elliptical.eccentricity > 0.3 && elliptical.eccentricity < 0.99);
  assert.ok(elliptical.specificEnergyKm2S2 < 0);
  assert.ok(elliptical.apoapsisAu !== null && elliptical.apoapsisAu > 2.0);

  const escape = computeOrbitalAnalyticalSummary({
    centralMassSolar: 1.0,
    initialDistanceAu: 1.0,
    initialVelocityKmS: 45.0,
    simulationSpeed: 1.0,
  });
  assert.equal(escape.regime, 'Escape (Hyperbolic)');
  assert.ok(escape.specificEnergyKm2S2 > 0);
  assert.equal(escape.apoapsisAu, null);
  assert.equal(escape.orbitalPeriodYears, null);
});

test('Velocity-Verlet integration conserves specific orbital energy tightly across a full elliptical orbit', () => {
  const params = {
    centralMassSolar: 1.0,
    initialDistanceAu: 1.0,
    initialVelocityKmS: 35.0,
    simulationSpeed: 1.0,
  };
  const summary = computeOrbitalAnalyticalSummary(params);
  let state = createInitialOrbitalState(params);
  assert.ok(summary.orbitalPeriodYears !== null);

  // Integrate for 1 full orbital period in deterministic 0.01 yr steps
  const steps = Math.ceil(summary.orbitalPeriodYears / 0.01);
  for (let i = 0; i < steps; i++) {
    state = stepOrbitalState(state, params, 0.01);
  }

  const telemetry = computeOrbitalLiveTelemetry(
    state,
    params,
    summary.specificEnergyKm2S2
  );
  assert.equal(telemetry.impacted, false);
  assert.ok(
    telemetry.energyDriftPercent < 0.05,
    `Expected energy drift < 0.05%, got ${telemetry.energyDriftPercent}%`
  );
});

test('invalid and extreme inputs are clamped cleanly without NaN or Infinity', () => {
  const clamped = clampOrbitalDynamicsParams({
    centralMassSolar: -10,
    initialDistanceAu: Number.NaN,
    initialVelocityKmS: 9999,
    simulationSpeed: 0,
  });
  assert.equal(clamped.centralMassSolar, 0.1);
  assert.equal(clamped.initialDistanceAu, DEFAULT_ORBITAL_DYNAMICS_PARAMS.initialDistanceAu);
  assert.equal(clamped.initialVelocityKmS, 72.0);
  assert.equal(clamped.simulationSpeed, 0.25);

  const path = samplePredictedConicPath(clamped);
  assert.ok(path.length > 20);
  assert.ok(path.every((pt) => Number.isFinite(pt.xAu) && Number.isFinite(pt.yAu)));
});
