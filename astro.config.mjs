// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

import mdx from '@astrojs/mdx';

// Reads each entry's `updatedAt` frontmatter directly from disk (rather than via
// astro:content, which isn't available yet at config-eval time) so the sitemap can
// carry a real per-page <lastmod> instead of omitting it. Rules have no pages of
// their own (they are sections of the country pages), so only the home, category
// and country pages get one.
function readEtiquetteLastmods() {
  const contentDir = fileURLToPath(new URL('./src/content/etiquette', import.meta.url));
  const entries = [];

  for (const country of readdirSync(contentDir, { withFileTypes: true })) {
    if (!country.isDirectory()) continue;
    const countryDir = path.join(contentDir, country.name);

    for (const file of readdirSync(countryDir)) {
      if (!file.endsWith('.mdx')) continue;
      const raw = readFileSync(path.join(countryDir, file), 'utf-8');
      const frontmatter = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const category = frontmatter.match(/^category:\s*(\S+)/m)?.[1];
      const updatedAtRaw = frontmatter.match(/^updatedAt:\s*(\S+)/m)?.[1];
      const updatedAt = updatedAtRaw ? new Date(updatedAtRaw).toISOString() : undefined;

      entries.push({ country: country.name, category, updatedAt });
    }
  }

  const dated = entries.map((e) => e.updatedAt).filter(Boolean).sort();
  const siteLastmod = dated.at(-1) ?? new Date().toISOString();
  /** @param {{ updatedAt?: string }[]} matches */
  const latestOf = (matches) => matches.map((e) => e.updatedAt).filter(Boolean).sort().at(-1) ?? siteLastmod;

  const lastmodByPath = new Map();
  lastmodByPath.set('/', siteLastmod);

  for (const category of new Set(entries.map((e) => e.category))) {
    lastmodByPath.set(`/category/${category}/`, latestOf(entries.filter((e) => e.category === category)));
  }
  for (const country of new Set(entries.map((e) => e.country))) {
    lastmodByPath.set(`/country/${country}/`, latestOf(entries.filter((e) => e.country === country)));
  }

  // Cross-country guides (src/lib/guides.ts) carry the date they were written, as astro.config
  // cannot import TypeScript; keep these in step with GUIDES[].updatedAt.
  lastmodByPath.set('/guide/chopstick-etiquette/', new Date('2026-11-20').toISOString());
  lastmodByPath.set('/guide/onsen-etiquette-japan/', new Date('2026-11-30').toISOString());
  lastmodByPath.set('/guide/tipping-in-japan/', new Date('2026-12-04').toISOString());
  lastmodByPath.set('/guide/tipping-in-mexico/', new Date('2026-12-04').toISOString());
  lastmodByPath.set('/guide/tipping-in-europe/', new Date('2026-11-30').toISOString());
  lastmodByPath.set('/guide/ruhezeit-quiet-hours-germany/', new Date('2026-11-29').toISOString());
  lastmodByPath.set('/guide/cheek-kiss-greeting/', new Date('2026-11-29').toISOString());
  lastmodByPath.set('/guide/tipping-in-the-usa/', new Date('2026-12-12').toISOString());
  lastmodByPath.set('/guide/business-etiquette-around-the-world/', new Date('2026-12-12').toISOString());

  return { lastmodByPath, siteLastmod };
}

const { lastmodByPath, siteLastmod } = readEtiquetteLastmods();

// https://astro.build/config
export default defineConfig({
  site: 'https://etiquetteness.com',
  trailingSlash: 'always',

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    sitemap({
      // /search/ is a search box with no content of its own; it is noindex
      // (search.astro), so it stays out of the sitemap too.
      filter: (page) => new URL(page).pathname !== '/search/',
      serialize(item) {
        const lastmod = lastmodByPath.get(new URL(item.url).pathname) ?? siteLastmod;
        return { ...item, lastmod };
      }
    }),
    mdx()
  ]
});