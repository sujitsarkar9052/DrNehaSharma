// Server-only security helpers (path containment + image magic-byte inspection).
// Re-exports browser-safe validators from ./validation for server convenience.
import { resolve, sep } from "node:path";
import { MEDIA_URL_RE } from "./validation";

export * from "./validation";

export const MAX_IMAGE_DIMENSION = 8000;
export const MAX_IMAGE_PIXELS = 16_000_000;

export const ALLOWED_UPLOAD_COLLECTIONS = new Set(["profile", "affiliation", "site"]);

export const UPLOAD_FILENAME_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif)$/;

export type RasterFormat = "jpeg" | "png" | "webp" | "gif";

export const FORMAT_TO_EXT: Record<RasterFormat, string> = {
  jpeg: ".jpg",
  png: ".png",
  webp: ".webp",
  gif: ".gif",
};

export const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export function parseMediaUrl(
  url: string
): { collection: string; filename: string; ext: string } | null {
  if (typeof url !== "string") return null;
  const match = MEDIA_URL_RE.exec(url);
  if (!match) return null;
  const collection = match[1];
  const filename = match[2];
  const ext = `.${match[3]}`;
  if (!ALLOWED_UPLOAD_COLLECTIONS.has(collection) || !UPLOAD_FILENAME_RE.test(filename)) {
    return null;
  }
  return { collection, filename, ext };
}

/**
 * Resolve a media file path strictly contained inside baseDir.
 * Returns null for any invalid collection, filename, or traversal attempt.
 */
export function resolveContainedPath(
  baseDir: string,
  collection: string,
  filename: string
): string | null {
  if (!ALLOWED_UPLOAD_COLLECTIONS.has(collection)) return null;
  if (!UPLOAD_FILENAME_RE.test(filename)) return null;
  const root = resolve(baseDir);
  const candidate = resolve(root, collection, filename);
  if (!candidate.startsWith(root + sep)) return null;
  return candidate;
}

/** Detect actual raster image format by magic bytes (never trust MIME or extension). */
export function detectImageFormat(buf: Buffer): RasterFormat | null {
  if (!buf || buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }

  // GIF: GIF87a or GIF89a
  const header6 = buf.subarray(0, 6).toString("ascii");
  if (header6 === "GIF87a" || header6 === "GIF89a") {
    return "gif";
  }

  // WebP: RIFF <4 bytes> WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export function looksLikeMarkup(buf: Buffer): boolean {
  const sample = buf
    .subarray(0, Math.min(buf.length, 512))
    .toString("utf8")
    .trimStart()
    .toLowerCase();
  return (
    sample.startsWith("<svg") ||
    sample.startsWith("<?xml") ||
    sample.startsWith("<!doctype") ||
    sample.startsWith("<html") ||
    sample.startsWith("<script")
  );
}
