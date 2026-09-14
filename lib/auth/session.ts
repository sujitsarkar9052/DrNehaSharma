// Server-side session helpers (Next cookies). Secrets stay server-only.
import { cookies } from "next/headers";
import {
  createSessionToken,
  decryptSession,
  timingSafeStringEqual,
  verifyPassword,
  verifySessionToken,
} from "./token";
import type { SessionPayload } from "./token";

export const SESSION_COOKIE = "cms_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function adminEmail(): string {
  return (process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase()) || "nvsharma@rediffmail.com";
}

export function adminPassword(): string | undefined {
  return process.env.CMS_ADMIN_PASSWORD || undefined;
}

export function sessionSecret(): string | undefined {
  return process.env.CMS_SESSION_SECRET || undefined;
}

/** False when the owner has not configured edit access yet. */
export function authConfigured(): boolean {
  return Boolean(adminPassword() && sessionSecret());
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const secret = sessionSecret();
  if (!secret) return null;
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decryptSession(secret, token);
}

export async function isAuthenticated(): Promise<boolean> {
  const secret = sessionSecret();
  if (!secret) return false;
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(secret, token);
}

/** Throws when the caller is not the authenticated owner. */
export async function requireAuth(): Promise<void> {
  if (!(await isAuthenticated())) throw new Error("Not signed in.");
}

/**
 * Validate credentials timing-safely and mint an AES-256-GCM encrypted session token.
 * Throws on failure with generic message to prevent user enumeration.
 */
export function mintSession(
  password: string,
  email?: string
): { value: string; maxAge: number } {
  const expectedPassword = adminPassword();
  const secret = sessionSecret();
  const expectedEmail = adminEmail();

  if (!expectedPassword || !secret) {
    throw new Error("Edit access is not configured on the server.");
  }

  // Timing-safe check for both email and password to prevent side-channel leaks
  const normalizedEmail = (email ?? expectedEmail).trim().toLowerCase();
  const emailValid = timingSafeStringEqual(normalizedEmail, expectedEmail);
  const passwordValid = verifyPassword(password, expectedPassword);

  if (!emailValid || !passwordValid) {
    throw new Error("Invalid email or password.");
  }

  return {
    value: createSessionToken(secret, SESSION_TTL_MS, Date.now(), expectedEmail),
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
