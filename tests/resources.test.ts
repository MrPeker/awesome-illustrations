import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { README_PATH, renderReadme } from '../scripts/readme';
import { ROOT_DIR, readField, readList, readResourceFiles } from '../scripts/resource-files';
import { STYLE_CHOICES } from '../src/data/styles';

const MIN_CONTRAST = 4.5;

const resources = readResourceFiles();
const active = resources.filter(({ status }) => status === 'active');
const activeSlugs = new Set(active.map(({ slug }) => slug));
const isPublicFile = (path: string) => existsSync(join(ROOT_DIR, 'public', path));

function contrastWithBlack(hex: string): number {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05) / 0.05;
}

test('file names match slugs', () => {
  assert.deepEqual(resources.filter(({ file, slug }) => file !== `${slug}.yaml`).map(({ file }) => file), []);
});

test('alternatives name existing resources', () => {
  const slugs = new Set(resources.map(({ slug }) => slug));
  const broken = resources.flatMap(({ slug, content }) =>
    readList(content, 'alternatives').filter((alternative) => !slugs.has(alternative)).map((alternative) => `${slug} -> ${alternative}`),
  );
  assert.deepEqual(broken, []);
});

test('active resources have a healthy link', () => {
  assert.deepEqual(active.filter(({ content }) => readField(content, 'linkHealthy') !== 'true').map(({ slug }) => slug), []);
});

test('images of active resources exist', () => {
  const missing = active.flatMap(({ slug, content }) =>
    ['previewImage', 'sampleImage']
      .map((field) => readField(content, field))
      .filter((path) => path && !isPublicFile(path))
      .map((path) => `${slug}: ${path}`),
  );
  assert.deepEqual(missing, []);
});

test('every sample has alt text', () => {
  const missing = active.filter(({ content }) => readField(content, 'sampleImage') && !readField(content, 'sampleAlt'));
  assert.deepEqual(missing.map(({ slug }) => slug), []);
});

test('black text is readable on every accent color', () => {
  const unreadable = active.filter(({ content }) => contrastWithBlack(readField(content, 'accent')) < MIN_CONTRAST);
  assert.deepEqual(unreadable.map(({ slug }) => slug), []);
});

test('style pictures come from active libraries and exist', () => {
  assert.deepEqual(STYLE_CHOICES.filter(({ source, image }) => !activeSlugs.has(source) || !isPublicFile(image)), []);
});

test('the readme list matches the data', () => {
  const readme = readFileSync(README_PATH, 'utf-8');
  assert.equal(readme, renderReadme(readme), 'Run `npm run readme` and commit the result');
});
