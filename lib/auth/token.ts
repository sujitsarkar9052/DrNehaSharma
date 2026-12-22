// Stateless owner-session tokens with AES-256-GCM authenticated encryption,
// HKDF key derivation, password-fingerprint binding, and scrypt password hashing.
// Pure functions (node:crypto only) so they are unit-testable without Next.js.
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

export const MAX_PASSWORD_LENGTH = 1024;
export const DEFAULT_MAX_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface SessionPayload {
  email: string;
  issuedAt: number;
  expiresAt: number;
  nonce: string;
  fp: string; // HMAC fingerprint of current password so password rotation revokes sessions
}

const NONCE_RE = /^[0-9a-f]{32}$/i;
const FP_RE = /^[0-9a-f]{64}$/i;
const SCRYPT_SALT_RE = /^[0-9a-f]{32,}$/i;
const SCRYPT_KEY_RE = /^[0-9a-f]{128}$/i;

function deriveKey(secret: string): Buffer {
  return Buffer.from(
    hkdfSync("sha256", Buffer.from(secret, "utf8"), Buffer.from("cms-session-salt-v2", "utf8"), Buffer.from("aes-256-gcm-session-key", "utf8"), 32)
  );
}

/** Fingerprint of the configured admin password bound to the session secret. */
export function passwordFingerprint(secret: string, expectedPassword: string): string {
  return createHmac("sha256", deriveKey(secret))
    .update(`pwd-fp:${expectedPassword}`, "utf8")
    .digest("hex");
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
  if (!password || password.length > MAX_PASSWORD_LENGTH) {
    throw new Error("Invalid password length.");
  }
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

/**
 * Verify an entered password against the expected value (salted scrypt hash
 * recommended; legacy plaintext still supported with timing-safe comparison).
 * Always enforces a max length guard to prevent scrypt CPU DoS.
 */
export function verifyPassword(entered: string, expected: string): boolean {
  if (typeof entered !== "string" || typeof expected !== "string") return false;
  if (!entered || !expected) return false;
  if (entered.length > MAX_PASSWORD_LENGTH) return false;

  if (expected.startsWith("scrypt$")) {
    const parts = expected.split("$");
    if (parts.length !== 3) return false;
    const [, salt, keyHex] = parts;
    if (!SCRYPT_SALT_RE.test(salt) || !SCRYPT_KEY_RE.test(keyHex)) return false;
    try {
      const derived = scryptSync(entered, salt, 64, { N: 16384, r: 8, p: 1 });
      const target = Buffer.from(keyHex, "hex");
      return derived.length === target.length && timingSafeEqual(derived, target);
    } catch {
      return false;
    }
  }

  return timingSafeStringEqual(entered, expected);
}

/**
 * Encrypt session data using AES-256-GCM (authenticated encryption with AAD).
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
 * Decrypt and strictly validate an AES-256-GCM v2 session token.
 * Legacy unencrypted HMAC v1 tokens are no longer accepted.
 */
export function decryptSession(
  secret: string | undefined,
  token: string | undefined,
  now = Date.now(),
  maxTtlMs = DEFAULT_MAX_SESSION_TTL_MS
): SessionPayload | null {
  if (!secret || !token || typeof token !== "string" || !token.startsWith("v2.")) return null;
  if (token.length > 2048) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [, ivHex, tagHex, cipherHex] = parts;
  if (
    !/^[0-9a-f]{24}$/i.test(ivHex) ||
    !/^[0-9a-f]{32}$/i.test(tagHex) ||
    !/^[0-9a-f]+$/i.test(cipherHex) ||
    cipherHex.length % 2 !== 0
  ) {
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
    const payload = JSON.parse(decrypted.toString("utf8")) as Partial<SessionPayload>;

    if (
      typeof payload.email !== "string" ||
      payload.email.length === 0 ||
      payload.email.length > 254 ||
      typeof payload.issuedAt !== "number" ||
      !Number.isFinite(payload.issuedAt) ||
      typeof payload.expiresAt !== "number" ||
      !Number.isFinite(payload.expiresAt) ||
      typeof payload.nonce !== "string" ||
      !NONCE_RE.test(payload.nonce) ||
      typeof payload.fp !== "string" ||
      !FP_RE.test(payload.fp)
    ) {
      return null;
    }

    if (payload.issuedAt > now + 60_000) return null;
    if (payload.expiresAt <= now) return null;
    if (payload.expiresAt <= payload.issuedAt) return null;
    if (payload.expiresAt - payload.issuedAt > maxTtlMs) return null;

    return payload as SessionPayload;
  } catch {
    return null;
  }
}

/** Create an encrypted, password-bound AES-256-GCM session token. */
export function createSessionToken(
  secret: string,
  ttlMs: number,
  now = Date.now(),
  email: string,
  expectedPassword = ""
): string {
  return encryptSession(secret, {
    email: email.trim().toLowerCase(),
    issuedAt: now,
    expiresAt: now + ttlMs,
    nonce: randomBytes(16).toString("hex"),
    fp: passwordFingerprint(secret, expectedPassword),
  });
}

/** Verify a v2 session token (optionally checking expected email and password fingerprint). */
export function verifySessionToken(
  secret: string | undefined,
  token: string | undefined,
  now = Date.now(),
  expected?: { email?: string; password?: string; maxTtlMs?: number }
): boolean {
  const payload = decryptSession(secret, token, now, expected?.maxTtlMs ?? DEFAULT_MAX_SESSION_TTL_MS);
  if (!payload || !secret) return false;
  if (expected?.email && !timingSafeStringEqual(payload.email, expected.email.trim().toLowerCase())) {
    return false;
  }
  if (
    expected?.password !== undefined &&
    !timingSafeStringEqual(payload.fp, passwordFingerprint(secret, expected.password))
  ) {
    return false;
  }
  return true;
}
