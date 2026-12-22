// Server-side session helpers (Next cookies + headers). Secrets stay server-only.
import { cookies, headers } from "next/headers";
import { isSessionRevoked, revokeSession } from "./revocation";
import {
  DEFAULT_MAX_SESSION_TTL_MS,
  createSessionToken,
  decryptSession,
  passwordFingerprint,
  timingSafeStringEqual,
  verifyPassword,
} from "./token";
import type { SessionPayload } from "./token";

export const SESSION_COOKIE = "cms_session";
export const SESSION_TTL_MS = DEFAULT_MAX_SESSION_TTL_MS; // 24 hours

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  priority: "high" as const,
};

let warnedPlaintext = false;

export function adminEmail(): string | undefined {
  const raw = process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase();
  return raw || undefined;
}

export function adminPassword(): string | undefined {
  return process.env.CMS_ADMIN_PASSWORD || undefined;
}

export function sessionSecret(): string | undefined {
  const secret = process.env.CMS_SESSION_SECRET;
  if (!secret || secret.length < 32) return undefined;
  return secret;
}

/** False when owner credentials or a strong session secret are missing. */
export function authConfigured(): boolean {
  return Boolean(adminEmail() && adminPassword() && sessionSecret());
}

/** Strictly decrypt and verify email, password fingerprint, expiry, and revocation. */
export async function getSessionPayload(): Promise<SessionPayload | null> {
  const secret = sessionSecret();
  const expectedEmail = adminEmail();
  const expectedPassword = adminPassword();
  if (!secret || !expectedEmail || !expectedPassword) return null;

  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = decryptSession(secret, token, Date.now(), SESSION_TTL_MS);
  if (!payload) return null;

  if (!timingSafeStringEqual(payload.email, expectedEmail)) return null;
  if (!timingSafeStringEqual(payload.fp, passwordFingerprint(secret, expectedPassword))) {
    return null;
  }
  if (isSessionRevoked(payload.nonce)) return null;

  return payload;
}

export async function isAuthenticated(): Promise<boolean> {
  return (await getSessionPayload()) !== null;
}

/**
 * Defense-in-depth CSRF check for Server Actions.
 * Rejects cross-site fetch metadata and mismatched Origin vs Host headers.
 */
export async function assertSameOrigin(): Promise<void> {
  const headerStore = await headers();
  const fetchSite = headerStore.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    throw new Error("Cross-site request blocked.");
  }
  const origin = headerStore.get("origin");
  if (!origin) return;
  const host = (headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  if (!host) throw new Error("Missing host header.");
  let originHost = "";
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    throw new Error("Invalid request origin.");
  }
  if (originHost !== host) {
    throw new Error("Origin mismatch.");
  }
}

/** Throws when the caller is not the authenticated owner (or fails CSRF checks). */
export async function requireAuth(): Promise<SessionPayload> {
  await assertSameOrigin();
  const payload = await getSessionPayload();
  if (!payload) throw new Error("Not signed in.");
  return payload;
}

/** Revoke the caller's active session server-side (best effort). */
export async function revokeCurrentSession(): Promise<void> {
  const payload = await getSessionPayload();
  if (payload) {
    revokeSession(payload.nonce, payload.expiresAt);
  }
}

/**
 * Validate credentials timing-safely and mint a password-bound AES-256-GCM
 * session token. Throws a generic error on failure to prevent enumeration.
 */
export function mintSession(
  password: string,
  email: string
): { value: string; maxAge: number } {
  const expectedPassword = adminPassword();
  const secret = sessionSecret();
  const expectedEmail = adminEmail();

  if (!expectedPassword || !secret || !expectedEmail) {
    throw new Error("Edit access is not configured on the server.");
  }

  if (
    process.env.NODE_ENV === "production" &&
    !expectedPassword.startsWith("scrypt$") &&
    !warnedPlaintext
  ) {
    warnedPlaintext = true;
    console.warn(
      "[cms-audit] CMS_ADMIN_PASSWORD is stored in plaintext. Run `npm run cms:hash-password` and replace it with a salted scrypt hash."
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const emailValid = timingSafeStringEqual(normalizedEmail, expectedEmail);
  const passwordValid = verifyPassword(password, expectedPassword);

  if (!emailValid || !passwordValid) {
    throw new Error("Invalid email or password.");
  }

  return {
    value: createSessionToken(secret, SESSION_TTL_MS, Date.now(), expectedEmail, expectedPassword),
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
