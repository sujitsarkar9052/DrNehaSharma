// YAML-file database. The entire portfolio dataset lives in ONE human-readable
// file (default: data/portfolio.yml) — pleasant to inspect and hand-fix,
// appropriate for this site's small, single-owner dataset.
//
// A legacy .json path (via CMS_DATA_FILE) still parses, so an older data file
// keeps working; new files are always written as YAML.
//
// Integrity rules:
// - Reads never throw for visitors: missing file → in-memory seed snapshot.
// - Writes materialize the file first, then apply the mutation atomically
//   (temp file + rename), so a crash never leaves half-written content.
// - IDs are permanent: edits UPDATE the record with the same id; only an
//   explicit Add mints a new crypto.randomUUID(). Record counts only change
//   on add/delete — never on edit, reorder, or image replacement.
import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parse, stringify } from "yaml";
import { buildSeedSnapshot } from "./seed";
import type { SeedSnapshot } from "./seed";

export type StoredDb = SeedSnapshot;

export function dataFilePath(): string {
  return process.env.CMS_DATA_FILE ?? join(process.cwd(), "data", "portfolio.yml");
}

function parseDbFile(raw: string, file: string): StoredDb {
  try {
    return (file.endsWith(".json") ? JSON.parse(raw) : parse(raw)) as StoredDb;
  } catch {
    throw new Error(
      `Content database is corrupt (${file}). Restore from backup; the file was left untouched.`
    );
  }
}

let cachedDb: { file: string; mtimeMs: number; data: StoredDb } | null = null;

export function invalidateDbCache(): void {
  cachedDb = null;
}

/** Read the file. Returns null when it does not exist yet. Throws on corrupt content. */
export function readDbFile(file = dataFilePath()): StoredDb | null {
  try {
    const stats = statSync(file);
    if (cachedDb && cachedDb.file === file && cachedDb.mtimeMs === stats.mtimeMs) {
      return cachedDb.data;
    }
    const data = parseDbFile(readFileSync(file, "utf8"), file);
    cachedDb = { file, mtimeMs: stats.mtimeMs, data };
    return data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      cachedDb = null;
      return null;
    }
    throw error;
  }
}

/** Load the database: file content, or the seed snapshot when absent. */
export function loadDb(file = dataFilePath()): { db: StoredDb; isSeed: boolean } {
  const db = readDbFile(file);
  if (db) return { db, isSeed: false };
  return { db: buildSeedSnapshot(), isSeed: true };
}

/** Serialize the database (YAML, one value per line for clean diffs). */
export function serializeDb(db: StoredDb, file = dataFilePath()): string {
  if (file.endsWith(".json")) return JSON.stringify(db, null, 2) + "\n";
  return stringify(db, { lineWidth: 0 });
}

/** Atomic write: temp file + rename. */
export function writeDbFile(db: StoredDb, file = dataFilePath()): void {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, serializeDb(db, file), "utf8");
  renameSync(tmp, file);
  cachedDb = null;
}

/**
 * Read-modify-write in one step. Materializes the seed snapshot first when
 * the file is missing, so the first edit starts from current site content.
 */
export function updateDb<T>(mutate: (db: StoredDb) => T, file = dataFilePath()): T {
  const { db } = loadDb(file);
  const result = mutate(db);
  try {
    writeDbFile(db, file);
  } catch {
    throw new Error(
      `Could not save: the content directory is not writable (${dirname(file)}). ` +
        `On hosting with an ephemeral filesystem, point CMS_DATA_FILE at persistent storage.`
    );
  }
  return result;
}

export function findPortfolio(db: StoredDb, slug: string) {
  return db.portfolios.find((p) => p.slug === slug) ?? null;
}
