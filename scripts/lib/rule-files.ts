// Shared by the build scripts: walks src/content/etiquette/<country>/<rule>.mdx
// and parses each rule's YAML frontmatter. Files come back sorted so output is
// the same on every machine.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import type { Category } from '../../src/lib/categories.ts';

/** The frontmatter fields the build scripts read (src/content.config.ts is the source of truth). */
export interface RuleFrontmatter {
  title: string;
  summary: string;
  category: Category;
  severity: 'strict' | 'casual';
  country: string;
}

export interface RuleFile {
  /** Folder name under the content dir (the rule's country folder). */
  dir: string;
  /** File name, e.g. "business-card-two-hands.mdx". */
  file: string;
  /** Parsed frontmatter, or undefined when the file has none. */
  data: RuleFrontmatter | undefined;
}

export function readRuleFiles(contentDir: string): RuleFile[] {
  const out: RuleFile[] = [];
  for (const dir of readdirSync(contentDir).sort()) {
    const countryDir = path.join(contentDir, dir);
    if (!statSync(countryDir).isDirectory()) continue;

    for (const file of readdirSync(countryDir).sort()) {
      if (!file.endsWith('.mdx')) continue;
      const raw = readFileSync(path.join(countryDir, file), 'utf-8');
      const frontmatter = raw.match(/^---\n([\s\S]*?)\n---/)?.[1];
      out.push({ dir, file, data: frontmatter ? (yaml.load(frontmatter) as RuleFrontmatter) : undefined });
    }
  }
  return out;
}
