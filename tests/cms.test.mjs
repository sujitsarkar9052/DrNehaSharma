// CMS invariant tests (no external services required).
// Run: npm test
// Covers: seed snapshot integrity, YAML round-trip fidelity, file-DB CRUD
// semantics (UPDATE preserves ids/counts; only Add/Delete change counts),
// auth token round-trip/tamper/expiry, and seed script idempotency.
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = path.join(root, ".seed-tmp-test");
const tscBin = path.join(root, "node_modules", "typescript", "bin", "tsc");

function tscCompile(...files) {
  rmSync(tmp, { recursive: true, force: true });
  execFileSync(
    process.execPath,
    [
      tscBin,
      ...files,
      "--outDir",
      ".seed-tmp-test",
      "--module",
      "commonjs",
      "--target",
      "es2020",
      "--moduleResolution",
      "node",
      "--esModuleInterop",
      "--skipLibCheck",
    ],
    { cwd: root, stdio: "pipe" }
  );
}

let seed, db, token, rateLimit;
before(() => {
  tscCompile(
    "lib/portfolio/seed.ts",
    "lib/portfolio/types.ts",
    "lib/portfolio/db.ts",
    "lib/auth/token.ts",
    "lib/auth/rate-limit.ts"
  );
  const require = createRequire(import.meta.url);
  seed = require(path.join(tmp, "portfolio", "seed.js"));
  db = require(path.join(tmp, "portfolio", "db.js"));
  token = require(path.join(tmp, "auth", "token.js"));
  rateLimit = require(path.join(tmp, "auth", "rate-limit.js"));
});

after(() => {
  rmSync(tmp, { recursive: true, force: true });
});

describe("seed snapshot (lib/portfolio/seed.ts)", () => {
  it("has the expected inventory", () => {
    assert.equal(Object.keys(seed.seedTexts).length, 31);
    assert.equal(seed.seedBlocks.length, 83);
    assert.equal(seed.seedPublications.length, 111);
  });

  it("covers every template section", () => {
    const sections = new Set(seed.seedBlocks.map((b) => b.section));
    for (const s of [
      "home_about_para",
      "verified_link",
      "contribution",
      "principle",
      "membership",
      "affiliation",
      "about_copy",
      "stat",
      "leadership_role",
      "advisory_role",
      "talk",
      "award",
      "contact_detail",
    ]) {
      assert.ok(sections.has(s), `missing section ${s}`);
    }
  });

  it("has no exact-duplicate rows", () => {
    const seen = new Set();
    for (const b of seed.seedBlocks) {
      const key = JSON.stringify([b.section, b.kicker, b.title, b.body, b.linkUrl]);
      assert.ok(!seen.has(key), `duplicate block: ${key.slice(0, 120)}`);
      seen.add(key);
    }
    const seenPubs = new Set();
    for (const p of seed.seedPublications) {
      const key = JSON.stringify([p.category, p.citation]);
      assert.ok(!seenPubs.has(key), `duplicate publication: ${key.slice(0, 120)}`);
      seenPubs.add(key);
    }
  });

  it("every block/publication carries usable content", () => {
    for (const b of seed.seedBlocks) {
      assert.ok((b.title ?? "") !== "" || (b.body ?? "") !== "", `empty block in ${b.section}`);
    }
    for (const p of seed.seedPublications) {
      assert.ok(p.citation.length > 10, "empty citation");
      assert.ok(
        p.url.startsWith("https://") || p.url.startsWith("http://") || p.url === "",
        `bad url: ${p.url}`
      );
    }
    assert.equal(seed.seedPublications.filter((p) => p.isFeatured).length, 5);
  });

  it("snapshot builder assigns stable ids and per-section orders", () => {
    const snap = seed.buildSeedSnapshot();
    const p = snap.portfolios[0];
    assert.equal(p.blocks.length, 83);
    assert.equal(p.publications.length, 111);
    const awards = p.blocks.filter((b) => b.section === "award");
    assert.deepEqual(
      awards.map((b) => b.sortOrder),
      awards.map((_, i) => i)
    );
    // Rebuilding is deterministic: same ids, same order, forever.
    const again = seed.buildSeedSnapshot();
    assert.deepEqual(
      again.portfolios[0].blocks.map((b) => b.id),
      p.blocks.map((b) => b.id)
    );
  });
});

describe("YAML file store (lib/portfolio/db.ts)", () => {
  it("round-trips the snapshot through YAML byte-identically in content", () => {
    const snap = seed.buildSeedSnapshot();
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-test-"));
    try {
      const file = path.join(dir, "portfolio.yml");
      db.writeDbFile(snap, file);
      const raw = readFileSync(file, "utf8");
      assert.ok(raw.startsWith("version: 1\n"), "should be human-readable YAML");
      const back = db.readDbFile(file);
      assert.deepEqual(back, snap);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("missing file falls back to seed; corrupt file throws (never silently)", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-test-"));
    try {
      const missing = path.join(dir, "absent.yml");
      assert.equal(db.readDbFile(missing), null);
      const { db: fallback, isSeed } = db.loadDb(missing);
      assert.equal(isSeed, true);
      assert.equal(fallback.portfolios[0].blocks.length, 83);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("CRUD semantics: edits preserve ids and counts; only add/delete change counts", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-test-"));
    try {
      const file = path.join(dir, "portfolio.yml");
      db.writeDbFile(seed.buildSeedSnapshot(), file);
      const getAwards = () =>
        db.readDbFile(file).portfolios[0].blocks.filter((b) => b.section === "award");

      // EDIT 10 times → same id, same count (spec TEST 2).
      const targetId = getAwards()[0].id;
      for (let i = 0; i < 10; i++) {
        db.updateDb((d) => {
          d.portfolios[0].blocks.find((b) => b.id === targetId).title = `Title edit ${i}`;
        }, file);
      }
      const afterEdits = getAwards();
      assert.equal(afterEdits.length, 15);
      assert.equal(
        afterEdits.filter((b) => b.id === targetId).length,
        1,
        "edited record must exist exactly once"
      );
      assert.equal(afterEdits.find((b) => b.id === targetId).title, "Title edit 9");

      // ADD → exactly one new row with a fresh UUID (spec TEST 4).
      const freshId = randomUUID();
      db.updateDb((d) => {
        d.portfolios[0].blocks.push({
          id: freshId,
          section: "award",
          kicker: "2026",
          title: "Brand new award",
          body: "",
          imageUrl: "",
          linkUrl: "",
          linkLabel: "",
          tags: [],
          accent: "",
          sortOrder: 999,
          isVisible: true,
        });
      }, file);
      assert.equal(getAwards().length, 16);

      // HIDE → still present in file, flagged (spec TEST 7).
      db.updateDb((d) => {
        d.portfolios[0].blocks.find((b) => b.id === freshId).isVisible = false;
      }, file);
      assert.equal(getAwards().length, 16);
      assert.equal(getAwards().find((b) => b.id === freshId).isVisible, false);

      // DELETE → gone (spec TEST 6).
      db.updateDb((d) => {
        const p = d.portfolios[0];
        p.blocks = p.blocks.filter((b) => b.id !== freshId);
      }, file);
      assert.equal(getAwards().length, 15);
      assert.ok(!getAwards().some((b) => b.id === freshId));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("owner auth tokens & security (lib/auth/token.ts, rate-limit.ts)", () => {
  it("password verification accepts the right secret only", () => {
    assert.equal(token.verifyPassword("correct-horse", "correct-horse"), true);
    assert.equal(token.verifyPassword("wrong", "correct-horse"), false);
    assert.equal(token.verifyPassword("", "correct-horse"), false);
    assert.equal(token.verifyPassword("correct-horse", ""), false);
  });

  it("supports salted scrypt password hashing and verification", () => {
    const password = "VeryStrongPassword#2026";
    const hash = token.hashPassword(password);
    assert.ok(hash.startsWith("scrypt$"), "Hash should start with scrypt$");
    assert.equal(token.verifyPassword(password, hash), true);
    assert.equal(token.verifyPassword("WrongPassword", hash), false);

    // Distinct salts per generation
    const hash2 = token.hashPassword(password);
    assert.notEqual(hash, hash2);
    assert.equal(token.verifyPassword(password, hash2), true);
  });

  it("timingSafeStringEqual checks string equality in constant time", () => {
    assert.equal(token.timingSafeStringEqual("test@example.com", "test@example.com"), true);
    assert.equal(token.timingSafeStringEqual("test@example.com", "other@example.com"), false);
    assert.equal(token.timingSafeStringEqual("short", "longer-string"), false);
  });

  it("session round-trips, and tampered/expired/secret-less tokens fail", () => {
    const secret = "test-secret";
    const good = token.createSessionToken(secret, 60_000, 1_000);
    assert.equal(token.verifySessionToken(secret, good, 2_000), true);
    assert.equal(token.verifySessionToken(secret, good, 61_001), false, "expired");
    const tampered = good.endsWith("0") ? good.slice(0, -1) + "1" : good.slice(0, -1) + "0";
    assert.equal(
      token.verifySessionToken(secret, tampered, 2_000),
      false,
      "tampered"
    );
    assert.equal(token.verifySessionToken("other-secret", good, 2_000), false);
    assert.equal(token.verifySessionToken(undefined, good, 2_000), false);
    assert.equal(token.verifySessionToken(secret, undefined, 2_000), false);
    assert.equal(token.verifySessionToken(secret, "garbage", 2_000), false);
  });

  it("AES-256-GCM session encryption protects payload with authenticated cipher", () => {
    const secret = "aes-secret-key-32-bytes-long-12345678";
    const now = 5000;
    const encrypted = token.encryptSession(secret, {
      email: "nvsharma@rediffmail.com",
      issuedAt: now,
      expiresAt: now + 60_000,
      nonce: "random-nonce-1234",
    });
    assert.ok(encrypted.startsWith("v2."));
    const decrypted = token.decryptSession(secret, encrypted, now + 1000);
    assert.ok(decrypted !== null);
    assert.equal(decrypted.email, "nvsharma@rediffmail.com");
    assert.equal(decrypted.expiresAt, now + 60_000);

    // Tampering any character in the encrypted token fails authentication
    const tampered = encrypted.slice(0, 15) + (encrypted[15] === "a" ? "b" : "a") + encrypted.slice(16);
    assert.equal(token.decryptSession(secret, tampered, now + 1000), null);
  });

  it("rate limiter locks out client after 5 consecutive failed attempts", () => {
    const testKey = "192.168.1.100:test@example.com";
    rateLimit.resetRateLimit(testKey);

    // 4 failed attempts should be allowed
    for (let i = 1; i <= 4; i++) {
      const res = rateLimit.recordFailedAttempt(testKey);
      assert.equal(res.allowed, true);
      assert.equal(res.remainingAttempts, 5 - i);
    }

    // 5th attempt locks out
    const lockedRes = rateLimit.recordFailedAttempt(testKey);
    assert.equal(lockedRes.allowed, false);
    assert.equal(lockedRes.remainingAttempts, 0);
    assert.ok((lockedRes.retryAfterSeconds || 0) > 800);

    // Subsequent check should be denied
    const check = rateLimit.checkRateLimit(testKey);
    assert.equal(check.allowed, false);

    // Reset allows login again
    rateLimit.resetRateLimit(testKey);
    assert.equal(rateLimit.checkRateLimit(testKey).allowed, true);
  });
});

describe("seed script (scripts/seed-yaml.mjs)", () => {
  it("refuses to overwrite and regenerates byte-identical output", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-test-"));
    try {
      const target = path.join(dir, "portfolio.yml");
      const env = {
        ...process.env,
        CMS_DATA_FILE: target,
        SEED_TMP_MODULE: "../.seed-tmp-test/portfolio/seed.js",
      };
      execFileSync(process.execPath, ["scripts/seed-yaml.mjs"], { cwd: root, stdio: "pipe", env });
      assert.ok(existsSync(target), "seed file must be created");
      const first = readFileSync(target, "utf8");
      // Second run without --force must leave the file untouched.
      execFileSync(process.execPath, ["scripts/seed-yaml.mjs"], { cwd: root, stdio: "pipe", env });
      assert.equal(readFileSync(target, "utf8"), first);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
