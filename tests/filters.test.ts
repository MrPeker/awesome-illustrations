import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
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

const SRC_DIR = join(import.meta.dirname, '../src');

function findLibraryLinks(): { file: string; query: string }[] {
  return readdirSync(SRC_DIR, { recursive: true, encoding: 'utf-8' })
    .filter((file) => /\.(astro|tsx|ts)$/.test(file))
    .flatMap((file) =>
      [...readFileSync(join(SRC_DIR, file), 'utf-8').matchAll(/\/\?([^'"`$#]+)#libraries/g)]
        .map((match) => ({ file, query: match[1] })),
    );
}

test('filters survive a round trip through the URL', () => {
  const query = 'q=robot&sort=recent&price=free%2Cpaid&format=svg&commercial=1&3d=1&nocredit=1';
  assert.equal(filtersToParams(paramsToFilters(query)), query);
});

test('every hard-coded library list link activates each filter it names', () => {
  const links = findLibraryLinks();
  assert.ok(links.length > 0);
  for (const { file, query } of links) {
    const expected = new URLSearchParams(query).size;
    assert.equal(getActiveFilterCount(paramsToFilters(query)), expected, `${file}: ${query}`);
  }
});

test('compare slugs drop unknown and duplicate values and stop at four', () => {
  const known = ['a', 'b', 'c', 'd', 'e'];
  assert.deepEqual(paramsToSlugs('?slugs=a,a,x,b,c,d,e', known), ['a', 'b', 'c', 'd']);
  assert.deepEqual(paramsToSlugs('', known), []);
  assert.equal(slugsToParams(['a', 'b']), 'slugs=a%2Cb');
  assert.equal(slugsToParams([]), '');
});

test('every collection query activates each filter it names', () => {
  for (const { title, query } of COLLECTIONS) {
    const expected = new URLSearchParams(query).size;
    assert.equal(getActiveFilterCount(paramsToFilters(query)), expected, title);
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
