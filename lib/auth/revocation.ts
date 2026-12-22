// Server-side session revocation list (persisted next to CMS_DATA_FILE).
// Ensures "Sign out" immediately invalidates a stolen cookie on the server,
// rather than only clearing the cookie in the caller's browser.
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

interface RevokedEntry {
  nonce: string;
  expiresAt: number;
}

const MAX_REVOKED_ENTRIES = 500;
const NONCE_RE = /^[0-9a-f]{32}$/i;

function defaultRevocationFile(): string {
  const dataFile = process.env.CMS_DATA_FILE ?? join(process.cwd(), "data", "portfolio.yml");
  return join(dirname(dataFile), ".revoked-sessions.json");
}

function readEntries(file: string, now: number): RevokedEntry[] {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is RevokedEntry =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as RevokedEntry).nonce === "string" &&
        NONCE_RE.test((entry as RevokedEntry).nonce) &&
        typeof (entry as RevokedEntry).expiresAt === "number" &&
        (entry as RevokedEntry).expiresAt > now
    );
  } catch {
    return [];
  }
}

export function isSessionRevoked(
  nonce: string,
  now = Date.now(),
  file = defaultRevocationFile()
): boolean {
  if (!NONCE_RE.test(nonce)) return true;
  const entries = readEntries(file, now);
  return entries.some((entry) => entry.nonce === nonce);
}

export function revokeSession(
  nonce: string,
  expiresAt: number,
  now = Date.now(),
  file = defaultRevocationFile()
): void {
  if (!NONCE_RE.test(nonce)) return;
  const entries = readEntries(file, now).filter((entry) => entry.nonce !== nonce);
  if (expiresAt > now) {
    entries.push({ nonce, expiresAt });
  }
  const trimmed = entries
    .sort((a, b) => a.expiresAt - b.expiresAt)
    .slice(-MAX_REVOKED_ENTRIES);

  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    writeFileSync(tmp, JSON.stringify(trimmed) + "\n", { encoding: "utf8", mode: 0o600 });
    renameSync(tmp, file);
  } catch (error) {
    try {
      rmSync(tmp, { force: true });
    } catch {
      // ignore cleanup error
    }
    console.error("[cms-audit] failed to persist session revocation:", error);
  }
}
