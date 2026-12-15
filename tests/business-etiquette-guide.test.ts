/**
 * Run: npx tsx --test tests/business-etiquette-guide.test.ts
 *
 * The business etiquette guide (2026-12-12) restates business rules that live on the country pages and links
 * to each by its anchor. This pins that every rule it links to still exists, that its metadata fits the SERP
 * budget, that the business category and country pages link to it, and that the sitemap date matches.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { GUIDES, guidePath, guidesForCategory, guidesForCountry } from "../src/lib/guides";
import { toMetaDesc } from "../src/lib/seo";

const SLUG = "business-etiquette-around-the-world";
const guide = GUIDES.find((g) => g.slug === SLUG)!;
const page = readFileSync(`src/pages/guide/${SLUG}.astro`, "utf8");

const RULES = [
  ["japan", "business-card-two-hands"],
  ["china", "business-cards-both-hands"],
  ["china", "business-seating-hierarchy"],
  ["korea", "business-hierarchy-greeting"],
  ["thailand", "business-cards-and-hierarchy"],
  ["vietnam", "business-cards-both-hands"],
  ["italy", "business-cards-and-titles"],
  ["brazil", "business-cards-and-personal-space"],
  ["france", "business-handshake-not-bise"],
  ["germany", "business-punctuality-exact"],
  ["india", "business-hierarchy-and-punctuality"],
  ["mexico", "business-relationship-before-agenda"],
  ["guam", "business-small-talk-before-the-agenda"],
  ["saudi-arabia", "business-friday-and-prayer-times"],
  ["united-kingdom", "business-polite-understatement"],
] as const;

const LINKED_BACK = ["japan/business-card-two-hands", "korea/business-hierarchy-greeting", "germany/business-punctuality-exact"];

describe("business etiquette guide", () => {
  it("links to rule files that exist", () => {
    for (const [country, slug] of RULES) {
      assert.ok(existsSync(`src/content/etiquette/${country}/${slug}.mdx`), `${country}/${slug}`);
      assert.ok(page.includes(`rulePath('${country}', '${slug}')`), `page links ${country}/${slug}`);
    }
  });

  it("has a title and description that are not cut off", () => {
    assert.ok(`${guide.seoTitle} · Etiquetteness`.length <= 65, "title");
    assert.ok(guide.description.length <= 155, `description is ${guide.description.length}`);
    assert.equal(toMetaDesc(guide.description), guide.description);
  });

  it("is linked from the business category and its countries", () => {
    assert.ok(guidesForCategory("business").some((g) => g.slug === SLUG));
    for (const country of guide.countries) assert.ok(guidesForCountry(country).some((g) => g.slug === SLUG), country);
    assert.equal(guidePath(SLUG), `/guide/${SLUG}/`);
  });

  it("is linked from three rule files", () => {
    for (const id of LINKED_BACK) assert.ok(readFileSync(`src/content/etiquette/${id}.mdx`, "utf8").includes(guidePath(SLUG)), id);
  });

  it("keeps the sitemap lastmod in step with the guide date", () => {
    const config = readFileSync("astro.config.mjs", "utf8");
    assert.ok(config.includes(`'${guidePath(guide.slug)}', new Date('${guide.updatedAt}')`));
  });
});
