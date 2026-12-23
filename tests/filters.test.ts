import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STYLE_CHOICES, findActiveStyle, toggleStyle } from '../src/data/styles';
import { COLLECTIONS } from '../src/lib/collections';
import {
  filtersToParams,
  getActiveFilterCount,
  paramsToFilters,
  paramsToSlugs,
  slugsToParams,
} from '../src/lib/filters';
import { EMPTY_FILTERS } from '../src/lib/types';

test('filters survive a round trip through the URL', () => {
  const query = 'q=robot&sort=recent&price=free%2Cpaid&format=svg&commercial=1&3d=1&nocredit=1';
  assert.equal(filtersToParams(paramsToFilters(query)), query);
});

test('compare slugs drop unknown and duplicate values and stop at four', () => {
  const known = ['a', 'b', 'c', 'd', 'e'];
  assert.deepEqual(paramsToSlugs('?slugs=a,a,x,b,c,d,e', known), ['a', 'b', 'c', 'd']);
  assert.deepEqual(paramsToSlugs('', known), []);
  assert.equal(slugsToParams(['a', 'b']), 'slugs=a%2Cb');
  assert.equal(slugsToParams([]), '');
});

test('every collection query activates each filter it names', () => {
  for (const { slug, query } of COLLECTIONS) {
    if (!query) continue;
    assert.equal(getActiveFilterCount(paramsToFilters(query)), new URLSearchParams(query).size, slug);
  }
});

test('a picked style is active, replaces the last style, and clears on a second pick', () => {
  const free = { ...EMPTY_FILTERS, priceModel: ['free'] };
  const [flat, threeD] = STYLE_CHOICES;
  const picked = toggleStyle(toggleStyle(free, flat), threeD);
  assert.equal(findActiveStyle(picked)?.id, threeD.id);
  assert.deepEqual(picked.type, []);
  assert.deepEqual(toggleStyle(picked, threeD), free);
});

test('a style stays active after a round trip through the URL', () => {
  for (const choice of STYLE_CHOICES) {
    const query = filtersToParams(toggleStyle(EMPTY_FILTERS, choice));
    assert.equal(findActiveStyle(paramsToFilters(query))?.id, choice.id);
  }
});
