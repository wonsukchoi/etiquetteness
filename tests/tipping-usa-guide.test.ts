/**
 * Run: npx tsx --test tests/tipping-usa-guide.test.ts
 *
 * The US tipping guide (2026-12-12): rule links exist and link back, metadata fits the SERP budget, the global
 * page and the dining category link to it, and the sitemap date matches.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { GUIDES, guidePath, guidesForCategory, guidesForCountry } from "../src/lib/guides";
import { toMetaDesc } from "../src/lib/seo";

const SLUG = "tipping-in-the-usa";
const guide = GUIDES.find((g) => g.slug === SLUG)!;
const page = readFileSync(`src/pages/guide/${SLUG}.astro`, "utf8");

const RULES = [
  ["global", "dining-tipping-restaurant-percentage-by-country"],
  ["global", "social-tipping-personal-care-services"],
  ["global", "travel-tipping-hotel-housekeeping"],
] as const;

describe("tipping in the USA guide", () => {
  it("links to rule files that exist and that link back", () => {
    for (const [country, slug] of RULES) {
      const file = `src/content/etiquette/${country}/${slug}.mdx`;
      assert.ok(existsSync(file), file);
      assert.ok(page.includes(`'${country}', '${slug}'`), `page links ${slug}`);
      assert.ok(readFileSync(file, "utf8").includes(guidePath(SLUG)), `${slug} links the guide`);
    }
  });

  it("has a title and description that are not cut off", () => {
    assert.ok(`${guide.seoTitle} · Etiquetteness`.length <= 65, "title");
    assert.ok(guide.description.length <= 155, `description is ${guide.description.length}`);
    assert.equal(toMetaDesc(guide.description), guide.description);
  });

  it("is linked from the global page and the dining category", () => {
    assert.ok(guidesForCountry("global").some((g) => g.slug === SLUG));
    assert.ok(guidesForCategory("dining").some((g) => g.slug === SLUG));
  });

  it("keeps the sitemap lastmod in step with the guide date", () => {
    const config = readFileSync("astro.config.mjs", "utf8");
    assert.ok(config.includes(`'${guidePath(SLUG)}', new Date('${guide.updatedAt}')`));
  });
});
