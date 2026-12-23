// YAML-file database. The entire portfolio dataset lives in ONE human-readable
// file (default: data/portfolio.yml) — pleasant to inspect and hand-fix,
// appropriate for this site's small, single-owner dataset.
//
// Integrity rules:
// - Reads never throw for visitors: missing file → in-memory seed snapshot.
// - YAML parsing uses maxAliasCount/merge guards against alias-bomb DoS.
// - Writes use a unique temp file + atomic rename, so concurrent requests
//   never race on a shared temp file or leave half-written content.
// - IDs are permanent: edits UPDATE the record with the same id; only an
//   explicit Add mints a new crypto.randomUUID().
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parse, stringify } from "yaml";
import { buildSeedSnapshot } from "./seed";
import type { SeedSnapshot } from "./seed";

export type StoredDb = SeedSnapshot;

export function dataFilePath(): string {
  return process.env.CMS_DATA_FILE ?? join(process.cwd(), "data", "portfolio.yml");
}

function isValidDbShape(value: unknown): value is StoredDb {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StoredDb>;
  return (
    Array.isArray(candidate.portfolios) &&
    candidate.portfolios.every(
      (p) =>
        p &&
        typeof p === "object" &&
        typeof p.id === "string" &&
        typeof p.slug === "string" &&
        p.profile &&
        typeof p.profile === "object" &&
        p.texts &&
        typeof p.texts === "object" &&
        Array.isArray(p.blocks) &&
        Array.isArray(p.publications)
    )
  );
}

export function parseDbFile(raw: string, file: string): StoredDb {
  try {
    const parsed: unknown = file.endsWith(".json")
      ? JSON.parse(raw)
      : parse(raw, { maxAliasCount: 50, merge: false });
    if (!isValidDbShape(parsed)) {
      throw new Error("Invalid database schema.");
    }
    return parsed;
  } catch (error) {
    console.error(`[portfolio] corrupt content database (${file}):`, error);
    throw new Error("Content database could not be read. Restore from backup; the file was left untouched.");
  }
}

let cachedDb: { file: string; mtimeMs: number; size: number; data: StoredDb } | null = null;

export function invalidateDbCache(): void {
  cachedDb = null;
}

/** Read the file. Returns null when it does not exist yet. Throws on corrupt content. */
export function readDbFile(file = dataFilePath()): StoredDb | null {
  try {
    const stats = statSync(file);
    if (
      cachedDb &&
      cachedDb.file === file &&
      cachedDb.mtimeMs === stats.mtimeMs &&
      cachedDb.size === stats.size
    ) {
      return cachedDb.data;
    }
    const data = parseDbFile(readFileSync(file, "utf8"), file);
    cachedDb = { file, mtimeMs: stats.mtimeMs, size: stats.size, data };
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

/** Atomic write: unique temp file + rename. */
export function writeDbFile(db: StoredDb, file = dataFilePath()): void {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    writeFileSync(tmp, serializeDb(db, file), { encoding: "utf8", mode: 0o600 });
    renameSync(tmp, file);
    cachedDb = null;
  } catch (error) {
    try {
      rmSync(tmp, { force: true });
    } catch {
      // ignore cleanup failure
    }
    throw error;
  }
}

/**
 * Read-modify-write in one step. Materializes the seed snapshot first when
 * the file is missing, so the first edit starts from current site content.
 */
export function updateDb<T>(mutate: (db: StoredDb) => T, file = dataFilePath()): T {
  const { db } = loadDb(file);
  // Clone defensively? Single-threaded Node executes mutate synchronously, and
  // cachedDb is invalidated immediately on write; reload fresh if mutate throws.
  let result: T;
  try {
    result = mutate(db);
  } catch (error) {
    cachedDb = null;
    throw error;
  }
  try {
    writeDbFile(db, file);
  } catch (error) {
    cachedDb = null;
    console.error(`[portfolio] write failed (${file}):`, error);
    throw new Error(
      "Could not save changes because the content store is not writable. Check persistent storage settings."
    );
  }
  return result;
}

export function findPortfolio(db: StoredDb, slug: string) {
  return db.portfolios.find((p) => p.slug === slug) ?? null;
}
