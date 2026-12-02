/**
 * Run: npx tsx --test tests/rule-files.test.ts
 *
 * The build scripts (redirects, og images) share one walker over the rule MDX files.
 * Every rule file must come back with frontmatter, in a stable sorted order.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readRuleFiles } from "../scripts/lib/rule-files.ts";

const files = readRuleFiles("src/content/etiquette");

describe("readRuleFiles", () => {
  it("finds rule files, each with a country and category", () => {
    assert.ok(files.length > 100);
    for (const { dir, file, data } of files) {
      assert.ok(data, `${dir}/${file} has no frontmatter`);
      assert.ok(data.country && data.category, `${dir}/${file} lacks country or category`);
    }
  });

  it("gives every rule string title and summary, which the scripts use without String()", () => {
    for (const { dir, file, data } of files) {
      assert.equal(typeof data?.title, "string", `${dir}/${file} title`);
      assert.equal(typeof data?.summary, "string", `${dir}/${file} summary`);
      assert.equal(typeof data?.country, "string", `${dir}/${file} country`);
      assert.ok(["strict", "casual"].includes(data?.severity as string), `${dir}/${file} severity`);
    }
  });

  it("returns files sorted by folder, then name", () => {
    const keys = files.map((f) => `${f.dir}/${f.file}`);
    assert.deepEqual(keys, [...keys].sort());
  });
});
