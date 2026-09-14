// Materializes data/portfolio.yml from lib/portfolio/seed.ts (single source).
// Usage: npm run cms:seed [-- --force]
// Idempotent: refuses to overwrite an existing file unless --force is given
// (a timestamped .bak copy is kept). Re-running without --force never
// duplicates or destroys content.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { stringify } from "yaml";

const target = process.env.CMS_DATA_FILE ?? "data/portfolio.yml";
const force = process.argv.includes("--force");

if (existsSync(target) && !force) {
  console.log(`${target} already exists — leaving it untouched. Use -- --force to rebuild.`);
  process.exit(0);
}

const require = createRequire(import.meta.url);
// Compiled seed location is overridable so tests can use an isolated dir.
const seedModule = process.env.SEED_TMP_MODULE ?? "../.seed-tmp/seed.js";
const seed = require(seedModule);

if (existsSync(target) && force) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backup = `${target}.${stamp}.bak`;
  writeFileSync(backup, readFileSync(target, "utf8"));
  console.log(`Backed up existing file to ${backup}`);
}

const snapshot = seed.buildSeedSnapshot();
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, stringify(snapshot, { lineWidth: 0 }));

const blocks = snapshot.portfolios[0].blocks.length;
const pubs = snapshot.portfolios[0].publications.length;
const texts = Object.keys(snapshot.portfolios[0].texts).length;
console.log(`${target} written: ${texts} texts, ${blocks} blocks, ${pubs} publications.`);
