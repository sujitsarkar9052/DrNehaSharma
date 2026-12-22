// Browser-safe validation and sanitization helpers (zero Node.js imports).
// Imported by both Client Components and server-side security helpers.

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_LIST = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export const MEDIA_URL_RE =
  /^\/api\/media\/(profile|affiliation|site)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif))$/;

const CONTROL_CHAR_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;
const ALL_CONTROL_RE = /[\x00-\x1F\x7F]/g;
const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const CONTRIBUTION_ACCENT_TOKENS = new Set(["dark", "yellow", "blue", "wide", "narrow"]);

export function isPlainKey(key: string): boolean {
  return typeof key === "string" && key.length > 0 && !DANGEROUS_KEYS.has(key);
}

/** Reject dangerous schemes, protocol-relative URLs, backslashes, and control chars. */
export function isSafeUrl(value: string): boolean {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  if (ALL_CONTROL_RE.test(value) || value.includes("\\")) return false;
  if (/^\s|\s$/.test(value)) return false;

  if (value.startsWith("#")) return value.length <= 200;
  if (value.startsWith("/")) {
    if (value.startsWith("//") || value.startsWith("/\\")) return false;
    return !/\s/.test(value);
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function safeHref(value: string | undefined, fallback = "#"): string {
  if (!value || !isSafeUrl(value)) return fallback;
  return value;
}

/** Only allow site-owned static asset folders or verified /api/media/ uploads. */
export function isSafeImageUrl(value: string): boolean {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  if (ALL_CONTROL_RE.test(value) || value.includes("\\") || value.includes("..")) return false;
  if (value.includes("?") || value.includes("#")) return false;
  if (MEDIA_URL_RE.test(value)) return true;
  if (
    value.startsWith("/Images/") ||
    value.startsWith("/Photos/") ||
    value.startsWith("/Logos/")
  ) {
    return /\.(png|jpe?g|webp|gif|svg)$/i.test(value);
  }
  return false;
}

export function safeImageSrc(value: string | undefined, fallback = ""): string {
  if (!value || !isSafeImageUrl(value)) return fallback;
  return value;
}

export function isSafeHexColor(value: string): boolean {
  if (value === "") return true;
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

export function sanitizeAccentClasses(value: string): string {
  return value
    .split(/\s+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => CONTRIBUTION_ACCENT_TOKENS.has(t))
    .slice(0, 4)
    .join(" ");
}

export function isValidEmail(value: string): boolean {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > 254) return false;
  if (ALL_CONTROL_RE.test(value)) return false;
  return /^[^\s@<>()[\]\\.,;:"]+(\.[^\s@<>()[\]\\.,;:"]+)*@[^\s@<>()[\]\\.,;:"]+\.[a-z]{2,}$/i.test(
    value
  );
}

export function stripHeaderBreaks(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(ALL_CONTROL_RE, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function sanitizeText(value: unknown, maxLength: number, multiline: boolean): string {
  if (typeof value !== "string") return "";
  const cleaned = multiline
    ? value.replace(/\r\n?/g, "\n").replace(CONTROL_CHAR_RE, "")
    : value.replace(/[\r\n]+/g, " ").replace(CONTROL_CHAR_RE, "");
  const trimmed = cleaned.trim();
  return maxLength > 0 && trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

export function parsePublicationYear(
  raw: unknown
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (raw === null || raw === undefined || raw === "") return { ok: true, value: null };
  const text = typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw.trim() : "";
  if (text === "") return { ok: true, value: null };
  if (!/^\d{4}$/.test(text)) {
    return { ok: false, error: "Year must be a 4-digit number (e.g. 2026)." };
  }
  const year = Number(text);
  if (year < 1900 || year > 2100) {
    return { ok: false, error: "Year must be between 1900 and 2100." };
  }
  return { ok: true, value: year };
}

/** Extract a safe display handle for a LinkedIn URL. */
export function linkedinDisplayLabel(url: string | undefined): string {
  if (!url || !isSafeUrl(url)) return "";
  try {
    const parsed = new URL(url);
    const cleaned = parsed.pathname.replace(/^\/+|\/+$/g, "");
    return cleaned.replace(/^in\//, "") || parsed.hostname;
  } catch {
    return url;
  }
}
