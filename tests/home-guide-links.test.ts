/**
 * Run: npx tsx --test tests/home-guide-links.test.ts
 *
 * The home page linked to none of the guides (2026-12-06). Its Guides block is built from GUIDES, so this
 * pins that it stays that way and that every listed guide has a page to land on.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { GUIDES } from "../src/lib/guides";

const home = readFileSync("src/pages/index.astro", "utf8");

describe("home page guide links", () => {
  it("renders one link per guide, with the guide's own title", () => {
    assert.match(home, /GUIDES\.map\(/);
    assert.ok(home.includes("href={guidePath(g.slug)}"));
    assert.ok(home.includes("{g.title}</a>"));
  });

  it("has a page for every guide it lists", () => {
    for (const g of GUIDES) assert.ok(existsSync(`src/pages/guide/${g.slug}.astro`), g.slug);
  });
});
