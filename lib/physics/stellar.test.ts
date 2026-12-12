import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStellarMetrics } from './stellar';

test('Solar baseline produces 1 L_sun, ~5778 K, Class G, ~10 Gyr lifetime, and habitable Earth at 1 AU', () => {
  const sun = computeStellarMetrics({
    massSolar: 1.0,
    planetDistanceAu: 1.0,
    bondAlbedo: 0.30,
  });
  assert.ok(Math.abs(sun.luminositySolar - 1.0) < 1e-6);
  assert.ok(Math.abs(sun.effectiveTempK - 5778) < 2);
  assert.equal(sun.spectralClass, 'G');
  assert.ok(Math.abs(sun.mainSequenceLifetimeGyr - 10.0) < 0.1);
  assert.ok(sun.habitableZoneInnerAu < 1.0 && sun.habitableZoneOuterAu > 1.0);
  assert.equal(sun.planetZoneStatus, 'Conservative Habitable Zone');
  assert.ok(Math.abs(sun.planetEquilibriumTempK - 254.8) < 2);
});

test('Low-mass red dwarf has compact habitable zone and >100 Gyr lifetime', () => {
  const mdwarf = computeStellarMetrics({
    massSolar: 0.09,
    planetDistanceAu: 0.029,
    bondAlbedo: 0.30,
  });
  assert.equal(mdwarf.spectralClass, 'M');
  assert.ok(mdwarf.mainSequenceLifetimeGyr > 100);
  assert.ok(mdwarf.habitableZoneOuterAu < 0.1);
});

test('Massive 22 M_sun star yields O-class blue star ending in black hole', () => {
  const massive = computeStellarMetrics({
    massSolar: 22,
    planetDistanceAu: 10,
    bondAlbedo: 0.30,
  });
  assert.equal(massive.spectralClass, 'O');
  assert.equal(massive.evolutionaryEndpoint, 'Core-Collapse Supernova & Black Hole');
  assert.ok(massive.mainSequenceLifetimeGyr < 0.02);
});
