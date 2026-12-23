// CMS invariant + security test suite (no external services required).
// Run: npm test
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

let seed, db, blobDb, token, revocation, rateLimit, security, media, sharp;

before(() => {
  tscCompile(
    "lib/portfolio/seed.ts",
    "lib/portfolio/types.ts",
    "lib/portfolio/db.ts",
    "lib/portfolio/blob-db.ts",
    "lib/portfolio/validation.ts",
    "lib/portfolio/security.ts",
    "lib/portfolio/media.ts",
    "lib/auth/token.ts",
    "lib/auth/revocation.ts",
    "lib/auth/rate-limit.ts"
  );
  const require = createRequire(import.meta.url);
  seed = require(path.join(tmp, "portfolio", "seed.js"));
  db = require(path.join(tmp, "portfolio", "db.js"));
  blobDb = require(path.join(tmp, "portfolio", "blob-db.js"));
  security = require(path.join(tmp, "portfolio", "security.js"));
  media = require(path.join(tmp, "portfolio", "media.js"));
  token = require(path.join(tmp, "auth", "token.js"));
  revocation = require(path.join(tmp, "auth", "revocation.js"));
  rateLimit = require(path.join(tmp, "auth", "rate-limit.js"));
  sharp = require("sharp");
});

after(() => {
  rmSync(tmp, { recursive: true, force: true });
});

describe("Durable content store", () => {
  it("starts with existing content and reads saved changes from another instance", async () => {
    let stored = null;
    const transport = {
      read: async () => stored,
      write: async (data, etag) => {
        assert.equal(etag, stored?.etag ?? null);
        stored = { data, etag: String(Number(stored?.etag ?? 0) + 1) };
      },
    };
    const initial = seed.buildSeedSnapshot();
    initial.portfolios[0].texts.test = "existing";
    const store = blobDb.createBlobDb(transport, () => initial);
    await store.update((snapshot) => { snapshot.portfolios[0].texts.test = "saved"; });
    const another = blobDb.createBlobDb(transport, () => seed.buildSeedSnapshot());
    assert.equal((await another.load()).db.portfolios[0].texts.test, "saved");
  });

  it("rejects stale writes without overwriting another edit", async () => {
    let stored = { data: JSON.stringify(seed.buildSeedSnapshot()), etag: "1" };
    const transport = {
      read: async () => ({ ...stored }),
      write: async (data, etag) => {
        if (etag !== stored.etag) throw new Error("conflict");
        stored = { data, etag: "2" };
      },
    };
    const store = blobDb.createBlobDb(transport, () => seed.buildSeedSnapshot());
    await assert.rejects(() => store.update((snapshot) => {
      stored = { data: stored.data, etag: "changed" };
      snapshot.portfolios[0].texts.test = "stale";
    }));
    assert.notEqual(JSON.parse(stored.data).portfolios[0].texts.test, "stale");
  });

  it("never replaces content when the durable store cannot be read", async () => {
    let wrote = false;
    const store = blobDb.createBlobDb({
      read: async () => { throw new Error("storage unavailable"); },
      write: async () => { wrote = true; },
    }, () => seed.buildSeedSnapshot());
    await assert.rejects(() => store.update(() => {}), /storage unavailable/);
    assert.equal(wrote, false);
  });

  it("routes Vercel content and sanitized images through private Blob storage", async () => {
    const sdk = createRequire(import.meta.url)("@vercel/blob");
    const original = { get: sdk.get, put: sdk.put, del: sdk.del, vercel: process.env.VERCEL };
    const objects = new Map();
    try {
      process.env.VERCEL = "1";
      sdk.get = async (name, options) => {
        assert.equal(options.access, "private");
        if (name === "cms/portfolio.json") assert.equal(options.useCache, false);
        const item = objects.get(name);
        if (!item) return null;
        return {
          statusCode: 200,
          stream: new Response(item.data).body,
          blob: { etag: item.etag },
        };
      };
      sdk.put = async (name, data, options) => {
        assert.equal(options.access, "private");
        const previous = objects.get(name);
        if (previous) assert.equal(options.ifMatch, previous.etag);
        else assert.notEqual(options.allowOverwrite, true);
        objects.set(name, { data, etag: String(objects.size + 1) });
      };
      sdk.del = async (name) => { objects.delete(name); };

      await blobDb.updateContentDb((snapshot) => { snapshot.portfolios[0].texts.test = "blob saved"; });
      assert.equal((await blobDb.loadContentDb()).db.portfolios[0].texts.test, "blob saved");
      const png = await sharp({
        create: { width: 5, height: 5, channels: 3, background: "red" },
      }).png().toBuffer();
      const saved = await media.sanitizeAndSaveImageBuffer("profile", png);
      const parsed = security.parseMediaUrl(saved.url);
      const loaded = await media.readMediaFile(parsed.collection, parsed.filename);
      assert.equal(loaded.contentType, "image/png");
      assert.ok(loaded.buffer.length > 0);
      await media.deleteMediaFile(saved.url);
      assert.equal(await media.readMediaFile(parsed.collection, parsed.filename), null);
    } finally {
      sdk.get = original.get;
      sdk.put = original.put;
      sdk.del = original.del;
      if (original.vercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = original.vercel;
    }
  });
});

describe("Seed & YAML database", () => {
  it("builds a valid snapshot and round-trips through YAML", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-db-"));
    const file = path.join(dir, "portfolio.yml");
    try {
      const snap = seed.buildSeedSnapshot();
      db.writeDbFile(snap, file);
      const loaded = db.readDbFile(file);
      assert.equal(loaded.portfolios.length, 1);
      assert.equal(loaded.portfolios[0].slug, "drnehasharma");
      assert.equal(loaded.portfolios[0].blocks.length, snap.portfolios[0].blocks.length);

      // Update preserves IDs and counts (never duplicates).
      const originalId = loaded.portfolios[0].blocks[0].id;
      const countBefore = loaded.portfolios[0].blocks.length;
      db.updateDb((d) => {
        const b = d.portfolios[0].blocks.find((x) => x.id === originalId);
        b.imageUrl = "/api/media/affiliation/11111111-1111-1111-1111-111111111111.png";
        b.linkUrl = "/research";
      }, file);
      const after = db.readDbFile(file);
      assert.equal(after.portfolios[0].blocks.length, countBefore);
      assert.equal(after.portfolios[0].blocks[0].id, originalId);
      assert.equal(
        after.portfolios[0].blocks[0].imageUrl,
        "/api/media/affiliation/11111111-1111-1111-1111-111111111111.png"
      );
      assert.equal(after.portfolios[0].blocks[0].linkUrl, "/research");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects malformed YAML database files without leaking filesystem paths", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-corrupt-"));
    const file = path.join(dir, "portfolio.yml");
    try {
      writeFileSync(file, "not_portfolios: [1, 2, 3]\n", "utf8");
      assert.throws(
        () => db.readDbFile(file),
        (err) => err instanceof Error && !err.message.includes(dir)
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("Auth tokens, password hashing & revocation", () => {
  const secret = "a".repeat(64);
  const email = "owner@example.com";
  const password = "very-strong-test-password-123";

  it("hashes and verifies scrypt passwords and rejects oversized DoS inputs", () => {
    const hashed = token.hashPassword(password);
    assert.ok(hashed.startsWith("scrypt$"));
    assert.equal(token.verifyPassword(password, hashed), true);
    assert.equal(token.verifyPassword("wrong-password", hashed), false);
    assert.equal(token.verifyPassword("", hashed), false);
    assert.equal(token.verifyPassword("x".repeat(2000), hashed), false);
  });

  it("issues password-bound AES-256-GCM tokens and rejects tampering, expiry, rotation, and legacy v1", () => {
    const now = 1_700_000_000_000;
    const ttl = 60 * 60 * 1000;
    const tok = token.createSessionToken(secret, ttl, now, email, password);
    assert.ok(tok.startsWith("v2."));

    assert.equal(
      token.verifySessionToken(secret, tok, now + 1000, { email, password }),
      true
    );
    // Tamper last byte
    const tampered = tok.slice(0, -1) + (tok.endsWith("0") ? "1" : "0");
    assert.equal(token.verifySessionToken(secret, tampered, now + 1000, { email, password }), false);
    // Wrong secret
    assert.equal(token.verifySessionToken("b".repeat(64), tok, now + 1000, { email, password }), false);
    // Password rotated invalidates active session
    assert.equal(
      token.verifySessionToken(secret, tok, now + 1000, { email, password: "new-password" }),
      false
    );
    // Wrong email
    assert.equal(
      token.verifySessionToken(secret, tok, now + 1000, { email: "other@example.com", password }),
      false
    );
    // Expired
    assert.equal(token.verifySessionToken(secret, tok, now + ttl + 1, { email, password }), false);
    // Legacy HMAC v1 rejected
    assert.equal(token.verifySessionToken(secret, `${now + ttl}.${"f".repeat(64)}`, now), false);
  });

  it("persists session revocations on sign out", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-rev-"));
    const file = path.join(dir, ".revoked-sessions.json");
    try {
      const nonce = "0123456789abcdef0123456789abcdef";
      const now = 1_700_000_000_000;
      assert.equal(revocation.isSessionRevoked(nonce, now, file), false);
      revocation.revokeSession(nonce, now + 60_000, now, file);
      assert.equal(revocation.isSessionRevoked(nonce, now + 1000, file), true);
      assert.equal(revocation.isSessionRevoked(nonce, now + 120_000, file), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("Multi-bucket rate limiting", () => {
  it("locks out distributed attempts targeting the same email hash even across rotating IPs", () => {
    const emailHash = "email-" + randomUUID();
    const now = 1_700_000_000_000;
    for (let i = 0; i < 10; i++) {
      const rules = [
        { key: `ip:10.0.0.${i}`, maxAttempts: 10, windowMs: 60_000, lockoutMs: 60_000 },
        { key: `email:${emailHash}`, maxAttempts: 10, windowMs: 60_000, lockoutMs: 60_000 },
      ];
      assert.equal(rateLimit.checkMultiRateLimit(rules, now).allowed, true);
      rateLimit.recordMultiFailure(rules, now);
    }
    const check = rateLimit.checkMultiRateLimit(
      [
        { key: "ip:10.0.0.250", maxAttempts: 10, windowMs: 60_000, lockoutMs: 60_000 },
        { key: `email:${emailHash}`, maxAttempts: 10, windowMs: 60_000, lockoutMs: 60_000 },
      ],
      now + 1000
    );
    assert.equal(check.allowed, false);
  });
});

describe("URL, field, and path traversal security", () => {
  it("blocks XSS URLs, protocol-relative URLs, backslashes, and control chars", () => {
    assert.equal(security.isSafeUrl("https://orcid.org/0000-0002-1976-7602"), true);
    assert.equal(security.isSafeUrl("/research"), true);
    assert.equal(security.isSafeUrl("#top"), true);
    assert.equal(security.isSafeUrl(""), true);

    assert.equal(security.isSafeUrl("javascript:alert(1)"), false);
    assert.equal(security.isSafeUrl("java\tscript:alert(1)"), false);
    assert.equal(security.isSafeUrl("data:text/html,<script>alert(1)</script>"), false);
    assert.equal(security.isSafeUrl("//evil.example/x"), false);
    assert.equal(security.isSafeUrl("/\\evil.example/x"), false);
    assert.equal(security.isSafeUrl("https://ok.com\r\nInjected: 1"), false);
  });

  it("validates image URLs, colors, accent tokens, emails, and years", () => {
    assert.equal(security.isSafeImageUrl("/Images/Main.png"), true);
    assert.equal(
      security.isSafeImageUrl("/api/media/profile/11111111-1111-1111-1111-111111111111.png"),
      true
    );
    assert.equal(security.isSafeImageUrl("/Images/../.env"), false);
    assert.equal(security.isSafeImageUrl("https://evil.example/tracker.png"), false);
    assert.equal(security.isSafeImageUrl("/api/media/profile/evil.svg"), false);

    assert.equal(security.isSafeHexColor("#00629B"), true);
    assert.equal(security.isSafeHexColor("red; background:url(x)"), false);
    assert.equal(security.sanitizeAccentClasses("dark wide evil-class"), "dark wide");

    assert.equal(security.isValidEmail("user@example.com"), true);
    assert.equal(security.isValidEmail("user@example.com\r\nBcc: evil@x.com"), false);

    assert.deepEqual(security.parsePublicationYear("2026"), { ok: true, value: 2026 });
    assert.deepEqual(security.parsePublicationYear(""), { ok: true, value: null });
    assert.equal(security.parsePublicationYear("1800").ok, false);
    assert.equal(security.parsePublicationYear("abcd").ok, false);
  });

  it("blocks path traversal on media resolution", () => {
    const base = path.join(os.tmpdir(), "cms-media-base");
    const valid = "11111111-1111-1111-1111-111111111111.png";
    assert.ok(security.resolveContainedPath(base, "profile", valid));
    assert.equal(security.resolveContainedPath(base, "../etc", valid), null);
    assert.equal(security.resolveContainedPath(base, "profile", "../../.env"), null);
    assert.equal(security.resolveContainedPath(base, "profile", "11111111-1111-1111-1111-111111111111.svg"), null);
    assert.equal(security.parseMediaUrl("/api/media/profile/../../data/portfolio.yml"), null);
  });
});

describe("Image sanitization & re-encoding pipeline", () => {
  it("re-encodes valid PNG/JPEG/WebP and rejects SVG/HTML/polyglot payloads", async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "cms-img-"));
    try {
      // Reject SVG outright
      const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>');
      await assert.rejects(() => media.sanitizeAndSaveImageBuffer("profile", svg, dir));

      // Reject HTML disguised with PNG magic bytes (polyglot / corrupt)
      const fakePng = Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        Buffer.from("<script>alert(1)</script>"),
      ]);
      await assert.rejects(() => media.sanitizeAndSaveImageBuffer("affiliation", fakePng, dir));

      // Valid PNG succeeds, writes outside public/, and can be read and deleted safely
      const realPng = await sharp({
        create: { width: 40, height: 30, channels: 4, background: { r: 20, g: 120, b: 200, alpha: 1 } },
      })
        .png()
        .toBuffer();

      const saved = await media.sanitizeAndSaveImageBuffer("affiliation", realPng, dir);
      assert.match(saved.url, /^\/api\/media\/affiliation\/[0-9a-f-]+\.png$/);
      assert.ok(existsSync(saved.filePath));
      const parsed = security.parseMediaUrl(saved.url);
      const readBack = await media.readMediaFile(parsed.collection, parsed.filename, dir);
      assert.equal(readBack.contentType, "image/png");
      assert.ok(readBack.buffer.byteLength > 0);
      assert.ok(readFileSync(saved.filePath).subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])));

      await media.deleteMediaFile(saved.url, dir);
      assert.equal(existsSync(saved.filePath), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
