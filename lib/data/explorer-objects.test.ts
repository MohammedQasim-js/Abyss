import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPLORER_CATEGORIES,
  EXPLORER_OBJECTS,
  filterExplorerObjects,
  getCategoryCounts,
  getExplorerObjectBySlug,
  getExplorerSuggestions,
  getRelatedExplorerObjects,
} from './explorer-objects';

test('curated explorer catalog includes all 7 required categories with populated entries', () => {
  const counts = getCategoryCounts(EXPLORER_OBJECTS);
  assert.equal(EXPLORER_CATEGORIES.length, 7);
  for (const category of EXPLORER_CATEGORIES) {
    assert.ok(
      counts[category] >= 1,
      `Expected category "${category}" to contain at least 1 celestial object`
    );
  }
});

test('curated explorer catalog includes all required celestial objects', () => {
  const requiredSlugs = [
    'sun',
    'earth',
    'mars',
    'jupiter',
    'saturn',
    'orion-nebula',
    'andromeda-galaxy',
    'sagittarius-a',
    'm87-star',
  ];
  for (const slug of requiredSlugs) {
    const item = getExplorerObjectBySlug(slug);
    assert.ok(item, `Missing required celestial object: ${slug}`);
    assert.ok(item.keyFacts.length >= 4, `Expected >=4 key facts for ${slug}`);
    assert.ok(item.overview.length >= 2, `Expected overview paragraphs for ${slug}`);
    assert.ok(
      item.interestingDiscoveries.length >= 2,
      `Expected discoveries for ${slug}`
    );
  }
});

test('filterExplorerObjects filters accurately by search query and category', () => {
  const blackHoles = filterExplorerObjects(EXPLORER_OBJECTS, {
    category: 'Black Holes',
  });
  assert.equal(blackHoles.length, 2);
  assert.ok(blackHoles.every((o) => o.category === 'Black Holes'));

  const saturnByKeyword = filterExplorerObjects(EXPLORER_OBJECTS, {
    query: 'cassini rings',
  });
  assert.ok(saturnByKeyword.some((o) => o.slug === 'saturn'));

  const empty = filterExplorerObjects(EXPLORER_OBJECTS, {
    query: 'nonexistent-quasar-9999',
  });
  assert.equal(empty.length, 0);
});

test('getExplorerObjectBySlug resolves canonical slugs and legacy aliases cleanly', () => {
  assert.equal(getExplorerObjectBySlug('sgr-a')?.slug, 'sagittarius-a');
  assert.equal(getExplorerObjectBySlug('m87')?.slug, 'm87-star');
  assert.equal(getExplorerObjectBySlug('trappist-1')?.slug, 'trappist-1e');
  assert.equal(getExplorerObjectBySlug('solar-system')?.slug, 'solar-system');
  assert.equal(getExplorerObjectBySlug('unknown-object-xyz'), undefined);
});

test('getExplorerSuggestions and getRelatedExplorerObjects return unique relevant entries', () => {
  const suggestions = getExplorerSuggestions('nebula', 5);
  assert.ok(suggestions.length >= 2);
  assert.ok(suggestions.some((s) => s.slug === 'orion-nebula'));

  const saturn = getExplorerObjectBySlug('saturn');
  assert.ok(saturn);
  const related = getRelatedExplorerObjects(saturn, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((r) => r.slug !== 'saturn'));
});
