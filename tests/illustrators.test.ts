import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT_DIR, readActiveResources, readField, readList } from '../scripts/resource-files';

const ILLUSTRATORS_DIR = join(ROOT_DIR, 'src/data/illustrators');

const illustrators = readdirSync(ILLUSTRATORS_DIR).map((file) => {
  const content = readFileSync(join(ILLUSTRATORS_DIR, file), 'utf-8');
  return { file, slug: readField(content, 'slug'), libraries: [...readList(content, 'made'), ...readList(content, 'founded')] };
});

test('illustrator file names match slugs', () => {
  assert.deepEqual(illustrators.filter(({ file, slug }) => file !== `${slug}.yaml`).map(({ file }) => file), []);
});

test('every illustrator has at least one library, and all of them are active', () => {
  const activeSlugs = new Set(readActiveResources().map(({ slug }) => slug));
  const broken = illustrators.filter(({ libraries }) => libraries.length === 0 || libraries.some((slug) => !activeSlugs.has(slug)));
  assert.deepEqual(broken.map(({ slug }) => slug), []);
});
