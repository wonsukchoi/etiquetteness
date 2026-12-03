/**
 * Run: npx tsx --test tests/onsen-guide.test.ts
 *
 * The onsen guide (2026-11-30) restates the two onsen rules on the Japan page and the JNTO pages it cites. Pins that
 * the rules it links to still exist, that its metadata fits the SERP budget, that the Japan page and the travel
 * category link to it, and that the sitemap date matches.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { GUIDES, guidePath, guidesForCategory, guidesForCountry } from "../src/lib/guides";
import { toMetaDesc } from "../src/lib/seo";

const SLUG = "onsen-etiquette-japan";
const guide = GUIDES.find((g) => g.slug === SLUG)!;
const page = readFileSync(`src/pages/guide/${SLUG}.astro`, "utf8");

const RULES = ["travel-onsen-basics", "travel-onsen-tattoo-policy", "social-shoes-off-indoors"] as const;

describe("onsen guide", () => {
  it("links to rule files that exist", () => {
    for (const slug of RULES) {
      assert.ok(existsSync(`src/content/etiquette/japan/${slug}.mdx`), slug);
      assert.ok(page.includes(`'${slug}'`), `page links ${slug}`);
    }
  });

  it("has a title and description that are not cut off", () => {
    assert.ok(`${guide.seoTitle} · Etiquetteness`.length <= 65, "title");
    assert.ok(guide.description.length <= 155, `description is ${guide.description.length}`);
    assert.equal(toMetaDesc(guide.description), guide.description);
  });

  it("is linked from Japan, the travel category and the two onsen rules", () => {
    assert.ok(guidesForCountry("japan").some((g) => g.slug === SLUG));
    assert.ok(guidesForCategory("travel").some((g) => g.slug === SLUG));
    assert.equal(guidePath(SLUG), "/guide/onsen-etiquette-japan/");
    for (const slug of ["travel-onsen-basics", "travel-onsen-tattoo-policy"]) {
      assert.ok(readFileSync(`src/content/etiquette/japan/${slug}.mdx`, "utf8").includes(guidePath(SLUG)), slug);
    }
  });

  it("keeps the sitemap lastmod in step with the guide date", () => {
    const config = readFileSync("astro.config.mjs", "utf8");
    assert.ok(config.includes(`'${guidePath(SLUG)}', new Date('${guide.updatedAt}')`));
  });

  it("states no figures or prices (every statement restates a source)", () => {
    assert.doesNotMatch(page, /\$\s?\d|\d+\s?%/);
  });
});
