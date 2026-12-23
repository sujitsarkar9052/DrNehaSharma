// Hardened media storage and image sanitization layer.
// - Uploads are stored outside public/ locally and in private Blob on Vercel.
// - Every upload is magic-byte verified, pixel-bounded, metadata-stripped, and
//   re-encoded via sharp before being written with a random UUID filename.
// - SVG/HTML/XML uploads are strictly rejected to prevent stored XSS.
import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { del, get, put } from "@vercel/blob";
import sharp from "sharp";
import { dataFilePath } from "./db";
import { isBlobStorage } from "./blob-db";
import {
  ALLOWED_UPLOAD_COLLECTIONS,
  EXT_TO_MIME,
  FORMAT_TO_EXT,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_DIMENSION,
  MAX_IMAGE_PIXELS,
  detectImageFormat,
  looksLikeMarkup,
  parseMediaUrl,
  resolveContainedPath,
} from "./security";

export function uploadsRootDir(): string {
  return process.env.CMS_UPLOADS_DIR || join(dirname(dataFilePath()), "uploads");
}

/** Collection-specific maximum output edge length (keeps site fast). */
function maxEdgeForCollection(collection: string): number {
  if (collection === "affiliation") return 900;
  if (collection === "profile") return 1600;
  return 1800;
}

export interface SavedMedia {
  url: string;
  filePath: string;
  width: number;
  height: number;
  bytes: number;
}

/** Validate, sanitize, re-encode, and persist an uploaded raster image buffer. */
export async function sanitizeAndSaveImageBuffer(
  collection: string,
  rawBuffer: Buffer,
  rootDir?: string
): Promise<SavedMedia> {
  if (!ALLOWED_UPLOAD_COLLECTIONS.has(collection)) {
    throw new Error("Invalid upload destination.");
  }
  if (!rawBuffer || rawBuffer.length === 0) {
    throw new Error("The selected file is empty.");
  }
  if (rawBuffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }
  if (looksLikeMarkup(rawBuffer)) {
    throw new Error("SVG and HTML files are not allowed for security reasons. Please upload a PNG, JPG, WebP, or GIF image.");
  }

  const detected = detectImageFormat(rawBuffer);
  if (!detected) {
    throw new Error("Unsupported or invalid image file. Please upload a valid JPG, PNG, WebP, or GIF image.");
  }

  const maxEdge = maxEdgeForCollection(collection);
  let output: Buffer;
  let ext: string;
  let width = 0;
  let height = 0;

  try {
    const isAnimatedGif = detected === "gif";
    const meta = await sharp(rawBuffer, {
      animated: isAnimatedGif,
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: "error",
    }).metadata();

    if (
      !meta.format ||
      !meta.width ||
      !meta.height ||
      meta.width > MAX_IMAGE_DIMENSION ||
      meta.height > MAX_IMAGE_DIMENSION
    ) {
      throw new Error("Image dimensions are invalid or too large (max 8000×8000 px).");
    }

    if (meta.format !== detected) {
      throw new Error("Image content does not match its format header.");
    }

    if (isAnimatedGif && (meta.pages ?? 1) > 100) {
      throw new Error("Animated GIF has too many frames (max 100).");
    }

    // Re-encode unconditionally to strip EXIF/XMP/IPTC/GPS metadata and reject polyglots.
    let pipeline = sharp(rawBuffer, {
      animated: isAnimatedGif,
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: isAnimatedGif ? Math.min(maxEdge, 1200) : maxEdge,
        height: isAnimatedGif ? Math.min(maxEdge, 1200) : maxEdge,
        fit: "inside",
        withoutEnlargement: true,
      });

    if (detected === "jpeg") {
      pipeline = pipeline.jpeg({ quality: 86, mozjpeg: true });
      ext = FORMAT_TO_EXT.jpeg;
    } else if (detected === "png") {
      pipeline = pipeline.png({ compressionLevel: 9, adaptiveFiltering: true });
      ext = FORMAT_TO_EXT.png;
    } else if (detected === "webp") {
      pipeline = pipeline.webp({ quality: 86 });
      ext = FORMAT_TO_EXT.webp;
    } else {
      pipeline = pipeline.gif({ effort: 4 });
      ext = FORMAT_TO_EXT.gif;
    }

    const result = await pipeline.toBuffer({ resolveWithObject: true });
    output = result.data;
    width = result.info.width;
    height = result.info.height;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Image ")) {
      throw error;
    }
    if (error instanceof Error && error.message.startsWith("Animated GIF")) {
      throw error;
    }
    throw new Error("Could not process this image. It may be corrupted or unsupported.");
  }

  const filename = `${randomUUID()}${ext}`;
  if (!rootDir && isBlobStorage()) {
    const pathname = `cms/uploads/${collection}/${filename}`;
    try {
      await put(pathname, output, { access: "private", contentType: EXT_TO_MIME[ext] });
    } catch (error) {
      console.error("[portfolio] Blob upload failed:", error);
      throw new Error("Could not upload image. Check the Vercel Blob storage connection.");
    }
    return { url: `/api/media/${collection}/${filename}`, filePath: pathname, width, height, bytes: output.length };
  }
  rootDir ??= uploadsRootDir();
  const dir = join(rootDir, collection);
  mkdirSync(dir, { recursive: true });
  const filePath = resolveContainedPath(rootDir, collection, filename);
  if (!filePath) throw new Error("Invalid upload path.");

  // Exclusive create ('wx') guarantees an existing file is never overwritten.
  writeFileSync(filePath, output, { flag: "wx", mode: 0o600 });

  return {
    url: `/api/media/${collection}/${filename}`,
    filePath,
    width,
    height,
    bytes: output.length,
  };
}

/** Validate, sanitize, and persist a browser-uploaded File. */
export async function processAndSaveUpload(collection: string, file: File): Promise<SavedMedia> {
  if (!(file instanceof File)) throw new Error("No image file was received.");
  if (file.size <= 0) throw new Error("The selected file is empty.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image must be 5 MB or smaller.");
  const rawBuffer = Buffer.from(await file.arrayBuffer());
  return sanitizeAndSaveImageBuffer(collection, rawBuffer);
}

/** Safely remove an uploaded media file by its /api/media/ URL (never throws). */
export async function deleteMediaFile(url: string | null | undefined, rootDir?: string): Promise<void> {
  if (!url) return;
  const parsed = parseMediaUrl(url);
  if (!parsed) return;
  if (!rootDir && isBlobStorage()) {
    try {
      await del(`cms/uploads/${parsed.collection}/${parsed.filename}`);
    } catch (error) {
      console.error("[portfolio] Blob cleanup failed:", error);
    }
    return;
  }
  rootDir ??= uploadsRootDir();
  const filePath = resolveContainedPath(rootDir, parsed.collection, parsed.filename);
  if (!filePath) return;
  try {
    const stat = lstatSync(filePath);
    if (stat.isFile() && !stat.isSymbolicLink()) {
      unlinkSync(filePath);
    }
  } catch {
    // Already absent — nothing to remove.
  }
}

/** Safely read an uploaded media file for the /api/media route handler. */
export async function readMediaFile(
  collection: string,
  filename: string,
  rootDir?: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  rootDir ??= isBlobStorage() ? "" : uploadsRootDir();
  if (!rootDir) {
    // Validate the same collection and filename rules as the local backend.
    if (!parseMediaUrl(`/api/media/${collection}/${filename}`)) return null;
    const ext = filename.slice(filename.lastIndexOf("."));
    const contentType = EXT_TO_MIME[ext];
    if (!contentType) return null;
    const result = await get(`cms/uploads/${collection}/${filename}`, { access: "private" });
    if (!result || result.statusCode !== 200) return null;
    return { buffer: Buffer.from(await new Response(result.stream).arrayBuffer()), contentType };
  }
  const filePath = resolveContainedPath(rootDir, collection, filename);
  if (!filePath) return null;
  const dot = filename.lastIndexOf(".");
  const ext = dot >= 0 ? filename.slice(dot) : "";
  const contentType = EXT_TO_MIME[ext];
  if (!contentType) return null;
  try {
    const stat = lstatSync(filePath);
    if (!stat.isFile() || stat.isSymbolicLink()) return null;
    const buffer = readFileSync(filePath);
    return { buffer, contentType };
  } catch {
    return null;
  }
}
