import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveNavItem, isNavItemActive, NAV_ITEMS } from './navigation';
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings';
import {
  getCelestialEntryBySlug,
  getFeaturedOverviewObjects,
} from './data/featured-catalog';

test('navigation defines all 7 required ABYSS sections', () => {
  const labels = NAV_ITEMS.map((item) => item.label);
  assert.deepEqual(labels, [
    'Overview',
    'Cosmic Explorer',
    'Physics Lab',
    'Journey Mode',
    'Learning Hub',
    'My Progress',
    'Settings',
  ]);
});

test('active route matching handles root and nested slug routes accurately', () => {
  assert.equal(isNavItemActive('/', '/'), true);
  assert.equal(isNavItemActive('/explorer', '/'), false);
  assert.equal(isNavItemActive('/explorer/orion-nebula', '/explorer'), true);
  assert.equal(isNavItemActive('/journeys/event-horizon', '/journeys'), true);
  assert.equal(getActiveNavItem('/explorer/m87-star').id, 'explorer');
  assert.equal(getActiveNavItem('/settings').id, 'settings');
});

test('sanitizeSettings enforces safe defaults and clamps long observer names', () => {
  assert.deepEqual(sanitizeSettings(null), DEFAULT_SETTINGS);
  const cleaned = sanitizeSettings({
    sidebarCollapsed: true,
    reducedMotion: true,
    distanceUnit: 'metric',
    showCitations: false,
    observerName: 'A'.repeat(120),
  });
  assert.equal(cleaned.sidebarCollapsed, true);
  assert.equal(cleaned.reducedMotion, true);
  assert.equal(cleaned.distanceUnit, 'metric');
  assert.equal(cleaned.showCitations, false);
  assert.equal(cleaned.observerName.length, 60);
});

test('featured overview catalog includes all 5 flagship targets and resolves slug aliases', () => {
  const names = getFeaturedOverviewObjects().map((o) => o.name);
  assert.deepEqual(names, [
    'Sagittarius A*',
    'M87*',
    'The Solar System',
    'The Orion Nebula',
    'The Andromeda Galaxy',
  ]);

  assert.equal(getCelestialEntryBySlug('m87-star')?.name, 'M87*');
  assert.equal(getCelestialEntryBySlug('orion-nebula')?.name, 'The Orion Nebula');
  assert.equal(getCelestialEntryBySlug('sgr-a-star')?.slug, 'sagittarius-a');
  assert.equal(getCelestialEntryBySlug('unknown-nebula'), undefined);
});
