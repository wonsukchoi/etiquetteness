/**
 * Run: npx tsx --test tests/tipping-europe-guide.test.ts
 *
 * The tipping-in-Europe guide (2026-11-30) restates figures from national tourism board pages. Pins that every
 * percentage on the page is one the boards gave, that the UK carries no figure, that its metadata fits the SERP
 * budget, that the country pages, the dining category and the global tipping rule link to it, and that the sitemap
 * date matches.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { GUIDES, guidePath, guidesForCategory, guidesForCountry } from "../src/lib/guides";
import { toMetaDesc } from "../src/lib/seo";

const SLUG = "tipping-in-europe";
const guide = GUIDES.find((g) => g.slug === SLUG)!;
const page = readFileSync(`src/pages/guide/${SLUG}.astro`, "utf8");

// Figures read on the boards' pages on 2026-11-30: GNTB 10 percent; France.fr 15%, 2-3%, 10-15%; Italia.it 10%;
// Spain.info five and ten percent; MySwitzerland 10 percent; Holland.com 10%. 1.50€ are the France.fr hotel tips.
const ALLOWED_PERCENT = new Set(["10", "15", "2-3", "10-15", "5-10"]);

describe("tipping in Europe guide", () => {
  it("links to a global rule file that exists", () => {
    assert.ok(existsSync("src/content/etiquette/global/dining-tipping-restaurant-percentage-by-country.mdx"));
    assert.ok(page.includes("'dining-tipping-restaurant-percentage-by-country'"));
  });

  it("has a title and description that are not cut off", () => {
    assert.ok(`${guide.seoTitle} · Etiquetteness`.length <= 65, "title");
    assert.ok(guide.description.length <= 155, `description is ${guide.description.length}`);
    assert.equal(toMetaDesc(guide.description), guide.description);
  });

  it("is linked from Germany, France, Italy, the UK, dining and the global tipping rule", () => {
    for (const c of ["germany", "france", "italy", "united-kingdom"]) {
      assert.ok(guidesForCountry(c).some((g) => g.slug === SLUG), c);
      assert.ok(existsSync(`src/content/etiquette/${c}`), c);
    }
    assert.ok(guidesForCategory("dining").some((g) => g.slug === SLUG));
    assert.equal(guidePath(SLUG), "/guide/tipping-in-europe/");
    const rule = readFileSync("src/content/etiquette/global/dining-tipping-restaurant-percentage-by-country.mdx", "utf8");
    assert.ok(rule.includes(guidePath(SLUG)));
  });

  it("keeps the sitemap lastmod in step with the guide date", () => {
    const config = readFileSync("astro.config.mjs", "utf8");
    assert.ok(config.includes(`'${guidePath(SLUG)}', new Date('${guide.updatedAt}')`));
  });

  it("states only percentages the tourism boards gave", () => {
    const found = [...page.matchAll(/(\d+(?:\s?-\s?\d+)?)\s?%/g)].map((m) => m[1].replace(/\s/g, ""));
    assert.ok(found.length > 0);
    for (const f of found) assert.ok(ALLOWED_PERCENT.has(f), `unsourced figure ${f}%`);
    assert.doesNotMatch(page, /\$\s?\d/);
  });

  it("cites a primary tourism-board page for every country with a figure and none for the UK", () => {
    for (const host of ["germany.travel", "france.fr", "italia.it", "spain.info", "myswitzerland.com", "holland.com"]) {
      assert.ok(page.includes(host), host);
    }
    assert.doesNotMatch(page, /emilypost|ricksteves/i);
    const uk = page.slice(page.indexOf("country: 'United Kingdom'"), page.indexOf("const faqs"));
    assert.doesNotMatch(uk, /\d/);
  });
});
