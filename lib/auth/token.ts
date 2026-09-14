// Stateless owner-session tokens with AES-256-GCM authenticated encryption
// and scrypt password hashing. Pure functions (node:crypto only) so they
// are unit-testable without Next.js.
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

export interface SessionPayload {
  email: string;
  issuedAt: number;
  expiresAt: number;
  nonce: string;
}

function deriveKey(secret: string): Buffer {
  return createHash("sha256").update(`cms-session-key:${secret}`).digest();
}

/** Timing-safe string comparison that resists length and character timing leaks. */
export function timingSafeStringEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const hashA = createHmac("sha256", "cms-timing-safe").update(a, "utf8").digest();
  const hashB = createHmac("sha256", "cms-timing-safe").update(b, "utf8").digest();
  return timingSafeEqual(hashA, hashB);
}

/**
 * Generate a salted scrypt hash for password storage.
 * Format: scrypt$<saltHex>$<derivedKeyHex>
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

/**
 * Verify an entered password against expected value.
 * Supports both modern salted scrypt hashes (scrypt$...) and plaintext/HMAC secrets,
 * in constant time without leaking timing information.
 */
export function verifyPassword(entered: string, expected: string): boolean {
  if (!entered || !expected) return false;

  if (expected.startsWith("scrypt$")) {
    const parts = expected.split("$");
    if (parts.length !== 3) return false;
    const [, salt, keyHex] = parts;
    try {
      const derived = scryptSync(entered, salt, 64, { N: 16384, r: 8, p: 1 });
      const target = Buffer.from(keyHex, "hex");
      return derived.length === target.length && timingSafeEqual(derived, target);
    } catch {
      return false;
    }
  }

  // Legacy / plaintext password comparison: compare HMAC-SHA256 digests in timing-safe manner
  return timingSafeStringEqual(entered, expected);
}

/**
 * Encrypt session data using AES-256-GCM (authenticated encryption with associated data).
 * Returns: v2.<ivHex>.<authTagHex>.<ciphertextHex>
 */
export function encryptSession(secret: string, payload: SessionPayload): string {
  const key = deriveKey(secret);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from("cms-session-v2", "utf8"));
  const data = Buffer.from(JSON.stringify(payload), "utf8");
  const ciphertext = Buffer.concat([cipher.update(data), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v2.${iv.toString("hex")}.${tag.toString("hex")}.${ciphertext.toString("hex")}`;
}

/**
 * Decrypt an AES-256-GCM session token and verify expiration and authenticity.
 */
export function decryptSession(
  secret: string | undefined,
  token: string | undefined,
  now = Date.now()
): SessionPayload | null {
  if (!secret || !token || !token.startsWith("v2.")) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [, ivHex, tagHex, cipherHex] = parts;
  if (!/^[0-9a-f]{24}$/i.test(ivHex) || !/^[0-9a-f]{32}$/i.test(tagHex) || !/^[0-9a-f]+$/i.test(cipherHex)) {
    return null;
  }
  try {
    const key = deriveKey(secret);
    const iv = Buffer.from(ivHex, "hex");
    const tag = Buffer.from(tagHex, "hex");
    const ciphertext = Buffer.from(cipherHex, "hex");
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(Buffer.from("cms-session-v2", "utf8"));
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    const payload = JSON.parse(decrypted.toString("utf8")) as SessionPayload;
    if (typeof payload.expiresAt !== "number" || payload.expiresAt <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Create a session token. Default format uses AES-256-GCM encryption.
 */
export function createSessionToken(
  secret: string,
  ttlMs: number,
  now = Date.now(),
  email = "nvsharma@rediffmail.com"
): string {
  return encryptSession(secret, {
    email,
    issuedAt: now,
    expiresAt: now + ttlMs,
    nonce: randomBytes(16).toString("hex"),
  });
}

/**
 * Verify a session token. Supports both modern AES-256-GCM tokens and legacy HMAC tokens.
 */
export function verifySessionToken(
  secret: string | undefined,
  token: string | undefined,
  now = Date.now()
): boolean {
  if (!secret || !token) return false;

  // Modern AES-256-GCM token verification
  if (token.startsWith("v2.")) {
    return decryptSession(secret, token, now) !== null;
  }

  // Legacy HMAC token verification
  const dot = token.indexOf(".");
  if (dot === -1) return false;
  const expiresAt = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(expiresAt) || !/^[0-9a-f]{64}$/.test(sig)) return false;
  if (Number(expiresAt) <= now) return false;
  const expected = createHmac("sha256", secret).update(expiresAt, "utf8").digest();
  try {
    const actual = Buffer.from(sig, "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
