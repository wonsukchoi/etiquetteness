import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const home = readFileSync('src/pages/index.astro', 'utf8');
const card = readFileSync('src/components/EntryCard.astro', 'utf8');

test('home filters re-read the URL on Back and Forward', () => {
  assert.match(home, /addEventListener\('popstate'[\s\S]*?params = new URLSearchParams\(location\.search\);\s*render\(\);/);
});

test('home filters scroll the active pill into its row', () => {
  assert.match(home, /nav\.scrollLeft \+=/);
});

test('a rule row is named by its visible text (WCAG 2.5.3)', () => {
  assert.doesNotMatch(card, /aria-label=/);
});
