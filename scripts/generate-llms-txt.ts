// Generates /llms.txt at build time from the actual content collection, so
// it can't drift out of sync with the real category/country/rule list the
// way a hand-written static file would. Rules are listed per country, linked
// to their sections on the country pages (/country/<c>/#<slug>). Output goes to public/llms.txt,
// which astro build then copies as a normal static asset.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, CATEGORY_META, type Category } from '../src/lib/categories.ts';
import { COUNTRIES, COUNTRY_META } from '../src/lib/countries.ts';
import { compareRules, rulePath } from '../src/lib/rules.ts';
import { GUIDES, guidePath } from '../src/lib/guides.ts';
import { readRuleFiles } from './lib/rule-files.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const contentDir = path.join(root, 'src/content/etiquette');
const outPath = path.join(root, 'public/llms.txt');
const site = 'https://etiquetteness.com';

interface EntryMeta {
  country: string;
  slug: string;
  title: string;
  summary: string;
  category: Category;
  severity: 'strict' | 'casual';
}

function readEntries(): EntryMeta[] {
  const entries = readRuleFiles(contentDir).flatMap(({ dir, file, data }) =>
    data
      ? [{ country: dir, slug: file.replace(/\.mdx$/, ''), title: data.title, summary: data.summary, category: data.category, severity: data.severity }]
      : [],
  );
  // Same order as the country pages: category, strict before casual, title.
  return entries.sort((a, b) => compareRules({ data: a }, { data: b }));
}

function main() {
  const entries = readEntries();
  const liveCountries = COUNTRIES.filter((c) => entries.some((e) => e.country === c));

  const lines: string[] = [];
  lines.push('# Etiquetteness');
  lines.push('');
  lines.push(
    '> The etiquette nobody writes down: unwritten cultural and social rules, by country and situation. Each rule is one sourced, specific custom — not general travel advice.'
  );
  lines.push('');
  lines.push(
    `Content (everything under /country/, /category/ and /guide/) is licensed CC BY-NC 4.0 — reuse and citation with attribution is welcome for non-commercial purposes. Source code is MIT. Full terms and sourcing methodology: ${site}/about/`
  );
  lines.push('');

  lines.push('## When to use this');
  lines.push('');
  lines.push(
    `Use Etiquetteness when a question is about how to behave, not what to see or book, in one of these places: ${liveCountries
      .filter((c) => c !== 'global')
      .map((c) => COUNTRY_META[c].label)
      .join(', ')} (plus cross-country rules under Global). Best fits:`
  );
  lines.push('- Preparing someone for a meal, a business meeting, a visit to a home, a date or giving a gift there.');
  lines.push('- Checking whether a gesture, habit or gift could offend before they do it.');
  lines.push('- Answering a narrow custom question (tipping, chopsticks, shoes indoors, greetings) with a page to cite. Start with the Guides list, then the country rules.');
  lines.push('');
  lines.push(
    'Not a fit: places not listed here, visa, legal or safety advice, bookings or live prices. No rule here does not mean a behaviour is acceptable.'
  );
  lines.push('');
  lines.push(
    `How to use it: pick a link below and fetch it with a plain GET; no key or sign-up. Each rule link is a section (#anchor) of its country page. ${site}/ returns this file as Markdown when requested with "Accept: text/markdown"; other pages are HTML. There is no API. Cite the rule's link.`
  );
  lines.push('');

  lines.push('## Categories');
  for (const category of CATEGORIES) {
    const meta = CATEGORY_META[category];
    lines.push(`- [${meta.label}](${site}/category/${category}/): ${meta.description}`);
  }
  lines.push('');

  lines.push('## Guides');
  for (const g of GUIDES) lines.push(`- [${g.title}](${site}${guidePath(g.slug)}): ${g.description}`);
  lines.push('');

  lines.push('## Countries');
  for (const country of liveCountries) {
    const meta = COUNTRY_META[country];
    const count = entries.filter((e) => e.country === country).length;
    lines.push(`- [${meta.label}](${site}/country/${country}/): ${count} rule${count === 1 ? '' : 's'}`);
  }
  lines.push('');

  for (const country of liveCountries) {
    lines.push(`## Rules: ${COUNTRY_META[country].label}`);
    for (const entry of entries.filter((e) => e.country === country)) {
      lines.push(`- [${entry.title}](${site}${rulePath(country, entry.slug)}): ${entry.summary}`);
    }
    lines.push('');
  }

  writeFileSync(outPath, lines.join('\n'), 'utf-8');
  console.log(`Generated llms.txt with ${entries.length} rules across ${liveCountries.length} countries in public/llms.txt`);
}

main();
