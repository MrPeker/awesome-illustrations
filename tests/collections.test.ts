import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readResourceFiles } from '../scripts/resource-files';
import { COLLECTIONS } from '../src/lib/collections';

test('collection addresses are unique and valid', () => {
  const slugs = COLLECTIONS.map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.deepEqual(slugs.filter((slug) => !/^[a-z0-9-]+$/.test(slug)), []);
});

test('written answers do not name a hidden library', () => {
  const hiddenNames = readResourceFiles().filter(({ status }) => status !== 'active').map(({ name }) => name);
  const answers = COLLECTIONS.flatMap(({ questions }) => questions.map(({ answer }) => answer)).filter((answer) => typeof answer === 'string');
  assert.deepEqual(hiddenNames.filter((name) => answers.some((answer) => answer.includes(name))), []);
});
