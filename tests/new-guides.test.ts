/**
 * Run: npx tsx --test tests/new-guides.test.ts
 *
 * The Ruhezeit and cheek-kiss guides (2026-11-29) link to rule anchors on the country pages. A renamed or
 * deleted rule file would leave a dead anchor, so this pins that every rule they link to still exists, that
 * the metadata fits the SERP budget, that the country pages link to them, and that the sitemap date matches.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { GUIDES, guidePath, guidesForCountry } from "../src/lib/guides";
import { toMetaDesc } from "../src/lib/seo";

const cases = [
  { slug: "ruhezeit-quiet-hours-germany", rules: [["germany", "travel-ruhezeit-quiet-hours"]], countries: ["germany"] },
  {
    slug: "cheek-kiss-greeting",
    rules: [
      ["global", "social-cheek-kissing-how-many-and-which-side"],
      ["france", "social-la-bise-cheek-kiss"],
      ["france", "business-handshake-not-bise"],
      ["brazil", "social-cheek-kissing-greeting"],
      ["mexico", "social-greeting-handshake-cheek-kiss"],
    ],
    countries: ["france", "brazil", "mexico", "global"],
  },
] as const;

for (const c of cases) {
  describe(`guide ${c.slug}`, () => {
    const guide = GUIDES.find((g) => g.slug === c.slug)!;
    const page = readFileSync(`src/pages/guide/${c.slug}.astro`, "utf8");

    it("links to rule files that exist", () => {
      for (const [country, slug] of c.rules) {
        assert.ok(existsSync(`src/content/etiquette/${country}/${slug}.mdx`), `${country}/${slug}`);
        assert.ok(page.includes(`'${country}', '${slug}'`), `page links ${country}/${slug}`);
      }
    });

    it("has a title and description that are not cut off", () => {
      assert.ok(`${guide.seoTitle} · Etiquetteness`.length <= 65, "title");
      assert.ok(guide.description.length <= 155, `description is ${guide.description.length}`);
      assert.equal(toMetaDesc(guide.description), guide.description);
    });

    it("is linked from the country pages it covers", () => {
      for (const country of c.countries) assert.ok(guidesForCountry(country).some((g) => g.slug === c.slug), country);
      assert.equal(guidePath(guide.slug), `/guide/${c.slug}/`);
    });

    it("keeps the sitemap lastmod in step with the guide date", () => {
      const config = readFileSync("astro.config.mjs", "utf8");
      assert.ok(config.includes(`'${guidePath(guide.slug)}', new Date('${guide.updatedAt}')`));
    });

    it("is linked from its rule files", () => {
      for (const [country, slug] of c.rules) {
        if (slug === "business-handshake-not-bise") continue;
        assert.ok(readFileSync(`src/content/etiquette/${country}/${slug}.mdx`, "utf8").includes(guidePath(c.slug)), `${country}/${slug}`);
      }
    });
  });
}
