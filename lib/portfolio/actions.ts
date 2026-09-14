"use server";

// Centralized mutation layer for the YAML database. EVERY write goes through
// here so authentication, validation, image lifecycle, and revalidation
// behave identically.
// UPDATE-by-id for edits (never INSERT on save); INSERT only for explicit Add.
import { randomUUID } from "node:crypto";
import { mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  authConfigured,
  mintSession,
  requireAuth,
} from "@/lib/auth/session";
import { checkRateLimit, recordFailedAttempt, resetRateLimit } from "@/lib/auth/rate-limit";
import { loadDb, updateDb } from "./db";
import type { StoredDb } from "./db";
import { BLOCK_SCHEMAS, PROFILE_SCHEMA, PUBLICATION_SCHEMA, TEXT_GROUPS } from "./edit-schema";
import type { FieldDef } from "./edit-schema";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

const fail = (error: string): ActionResult => ({ ok: false, error });

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

type StoredPortfolio = StoredDb["portfolios"][number];
type StoredBlock = StoredPortfolio["blocks"][number];
type StoredPublication = StoredPortfolio["publications"][number];

function isSafeUrl(value: string): boolean {
  if (value === "") return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (value.startsWith("#")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Run a mutation against one portfolio. Unknown IDs fail closed. */
function withPortfolio<T>(portfolioId: string, work: (p: StoredPortfolio, db: StoredDb) => T): T {
  return updateDb((db) => {
    const portfolio = db.portfolios.find((p) => p.id === portfolioId) ?? null;
    if (!portfolio) throw new Error("Portfolio not found.");
    return work(portfolio, db);
  });
}

function findBlock(p: StoredPortfolio, id: string): StoredBlock {
  const block = p.blocks.find((b) => b.id === id) ?? null;
  if (!block) throw new Error("Record not found.");
  return block;
}

function findPublication(p: StoredPortfolio, id: string): StoredPublication {
  const pub = p.publications.find((x) => x.id === id) ?? null;
  if (!pub) throw new Error("Record not found.");
  return pub;
}

/** Sanitize one free-form value against its field definition. */
function cleanValue(def: FieldDef, raw: unknown): string | boolean {
  if (def.type === "checkbox") return raw === true || raw === "true" || raw === "on";
  let value = typeof raw === "string" ? raw.trim() : "";
  if (def.maxLength && value.length > def.maxLength) value = value.slice(0, def.maxLength);
  return value;
}

function validateRequired(def: FieldDef, value: string | boolean): string | null {
  if (def.required && (value === "" || value === false))
    return `${def.label} is required.`;
  if ((def.type === "url" || def.name.toLowerCase().includes("url")) && typeof value === "string" && value !== "" && !isSafeUrl(value))
    return `${def.label} must be a valid http(s) URL or a site path like /research.`;
  return null;
}

function parseTags(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 60);
}

function revalidateSite() {
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------ images

function uploadsDir(): string {
  return join(process.cwd(), "public", "uploads");
}

async function saveUploadFile(
  collection: string,
  file: File
): Promise<string> {
  const ext = ALLOWED_IMAGE_MIME[file.type];
  if (!ext) throw new Error("Only JPG, PNG, GIF, WebP or SVG images are allowed.");
  if (file.size <= 0) throw new Error("Empty file.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image must be under 5 MB.");
  // Normalize extension from MIME (never trust the client filename).
  void extname(file.name);
  const filename = `${randomUUID()}${ext}`;
  mkdirSync(join(uploadsDir(), collection), { recursive: true });
  writeFileSync(join(uploadsDir(), collection, filename), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${collection}/${filename}`;
}

/** Remove the old upload after a successful replacement (best-effort, safe). */
function retireOldUpload(db: StoredDb, oldUrl: string, newUrl: string) {
  if (!oldUrl || oldUrl === newUrl) return;
  if (!oldUrl.startsWith("/uploads/")) return; // seed/local asset — never touch
  const stillUsed = db.portfolios.some(
    (p) =>
      p.blocks.some((b) => b.imageUrl === oldUrl) ||
      p.profile.profileImageUrl === oldUrl ||
      p.profile.bannerImageUrl === oldUrl
  );
  if (stillUsed) return;
  try {
    unlinkSync(join(process.cwd(), "public", oldUrl));
  } catch {
    // Already gone — nothing to do.
  }
}

// --------------------------------------------------------------------- auth

export async function signInAction(
  _prev: { ok: boolean; error?: string },
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  if (!authConfigured()) {
    return { ok: false, error: "Edit access is not configured on the server." };
  }

  const headerStore = await headers();
  const clientIp =
    headerStore.get("x-forwarded-for")?.split(",")[0].trim() ||
    headerStore.get("x-real-ip") ||
    "unknown-ip";

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  const rateLimitKey = `${clientIp}:${email.toLowerCase()}`;
  const rateStatus = checkRateLimit(rateLimitKey);
  if (!rateStatus.allowed) {
    return {
      ok: false,
      error: `Too many failed login attempts. Please wait ${rateStatus.retryAfterSeconds ?? 900} seconds before trying again.`,
    };
  }

  try {
    const session = mintSession(password, email);
    resetRateLimit(rateLimitKey);
    const store = await cookies();
    store.set(SESSION_COOKIE, session.value, {
      ...SESSION_COOKIE_OPTIONS,
      maxAge: session.maxAge,
    });
  } catch {
    const failure = recordFailedAttempt(rateLimitKey);
    if (!failure.allowed) {
      return {
        ok: false,
        error: `Too many failed login attempts. Temporarily locked for ${failure.retryAfterSeconds ?? 900} seconds.`,
      };
    }
    const remainingNotice =
      failure.remainingAttempts <= 2
        ? ` (${failure.remainingAttempts} attempts remaining)`
        : "";
    return {
      ok: false,
      error: `Invalid email or password.${remainingNotice}`,
    };
  }

  redirect("/edit");
}

export async function signOutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/edit");
}

// ------------------------------------------------------------------ profile

const PROFILE_FIELDS = PROFILE_SCHEMA.fields.map((f) => f.name);

export async function saveProfileAction(input: {
  portfolioId: string;
  values: Record<string, string>;
  profileImage?: File | null;
  bannerImage?: File | null;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    const values: Record<string, string> = {};
    for (const def of PROFILE_SCHEMA.fields) {
      if (def.type === "image") continue;
      const value = cleanValue(def, input.values[def.name]);
      const problem = validateRequired(def, value);
      if (problem) return fail(problem);
      values[def.name] = value as string;
    }
    for (const key of Object.keys(input.values)) {
      if (!PROFILE_FIELDS.includes(key)) delete values[key];
    }
    let newProfileImage: string | null = null;
    let newBanner: string | null = null;
    if (input.profileImage && input.profileImage.size > 0) {
      newProfileImage = await saveUploadFile("profile", input.profileImage);
    }
    if (input.bannerImage && input.bannerImage.size > 0) {
      newBanner = await saveUploadFile("profile", input.bannerImage);
    }
    if (newProfileImage) values.profileImageUrl = newProfileImage;
    if (newBanner) values.bannerImageUrl = newBanner;

    // Capture replaced URLs so the old files can be retired after the update.
    let oldProfileImage = "";
    let oldBanner = "";
    let profileId = "";
    try {
      updateDb((db) => {
        const portfolio = db.portfolios.find((x) => x.id === input.portfolioId) ?? null;
        if (!portfolio) throw new Error("Portfolio not found.");
        oldProfileImage = portfolio.profile.profileImageUrl;
        oldBanner = portfolio.profile.bannerImageUrl;
        Object.assign(portfolio.profile, values);
        profileId = portfolio.profile.id;
      });
    } catch (error) {
      removeUpload(newProfileImage);
      removeUpload(newBanner);
      throw error;
    }
    // Retire replaced uploads (best-effort; keeps referenced files).
    updateDb((db) => {
      if (newProfileImage) retireOldUpload(db, oldProfileImage, newProfileImage);
      if (newBanner) retireOldUpload(db, oldBanner, newBanner);
    });
    revalidateSite();
    return { ok: true, id: profileId };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

// -------------------------------------------------------------------- texts

const KNOWN_TEXT_KEYS = new Set(TEXT_GROUPS.flatMap((g) => g.keys.map((k) => k.key)));

export async function saveTextAction(input: {
  portfolioId: string;
  textKey: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!KNOWN_TEXT_KEYS.has(input.textKey)) return fail("Unknown text field.");
    const value = input.value.trim().slice(0, 8000);
    withPortfolio(input.portfolioId, (p) => {
      p.texts[input.textKey] = value;
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

// -------------------------------------------------------------------- blocks

const BLOCK_COLUMNS = ["kicker", "title", "body", "image_url", "link_url", "link_label", "accent"] as const;

function camelToColumn(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/** Remove a freshly uploaded file (rollback when the DB update fails). */
function removeUpload(url: string | null) {
  if (!url || !url.startsWith("/uploads/")) return;
  try {
    unlinkSync(join(process.cwd(), "public", url));
  } catch {
    // Already gone — nothing to do.
  }
}

export async function saveBlockAction(input: {
  id: string | null;
  portfolioId: string;
  section: string;
  values: Record<string, string | boolean>;
  image?: File | null;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    const schema = BLOCK_SCHEMAS[input.section];
    if (!schema) return fail("Unknown section.");

    const columns: Record<string, string | string[]> = {};
    for (const def of schema.fields) {
      if (def.type === "image") continue; // handled via upload below
      const value = cleanValue(def, input.values[def.name]);
      const problem = validateRequired(def, value);
      if (problem) return fail(problem);
      if (def.type === "tags") columns.tags = parseTags(value as string);
      else if ((BLOCK_COLUMNS as readonly string[]).includes(camelToColumn(def.name)))
        columns[camelToColumn(def.name)] = value as string;
    }

    const hasImageField = schema.fields.some((f) => f.type === "image");
    let uploadedUrl: string | null = null;
    if (hasImageField && input.image && input.image.size > 0) {
      uploadedUrl = await saveUploadFile(input.section, input.image);
      columns.image_url = uploadedUrl;
    }

    try {
      if (input.id) {
        // UPDATE the existing record — id is preserved, never duplicated.
        let oldImage = "";
        withPortfolio(input.portfolioId, (p, db) => {
          const block = findBlock(p, input.id as string);
          oldImage = block.imageUrl;
          Object.assign(block, columns);
          if (uploadedUrl) retireOldUpload(db, oldImage, uploadedUrl);
        });
        revalidateSite();
        return { ok: true, id: input.id };
      }
      // INSERT — only for an explicit Add.
      let createdId = "";
      withPortfolio(input.portfolioId, (p) => {
        const max = p.blocks
          .filter((b) => b.section === input.section)
          .reduce((m, b) => Math.max(m, b.sortOrder), -1);
        createdId = randomUUID();
        p.blocks.push({
          id: createdId,
          section: input.section,
          kicker: "",
          title: "",
          body: "",
          imageUrl: "",
          linkUrl: "",
          linkLabel: "",
          tags: [],
          accent: "",
          sortOrder: max + 1,
          isVisible: true,
          ...(columns as Partial<StoredBlock>),
        });
      });
      revalidateSite();
      return { ok: true, id: createdId };
    } catch (error) {
      removeUpload(uploadedUrl);
      throw error;
    }
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

/** Locate any block by id across portfolios (fail-closed on unknown ids). */
function findAnyBlock(id: string): { p: StoredPortfolio; block: StoredBlock } {
  const { db } = loadDb();
  for (const p of db.portfolios) {
    const block = p.blocks.find((b) => b.id === id) ?? null;
    if (block) return { p, block };
  }
  throw new Error("Record not found.");
}

export async function deleteBlockAction(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    const { p } = findAnyBlock(id);
    let removedImage = "";
    updateDb((db) => {
      const portfolio = db.portfolios.find((x) => x.id === p.id) ?? null;
      if (!portfolio) throw new Error("Record not found.");
      const index = portfolio.blocks.findIndex((b) => b.id === id);
      if (index === -1) throw new Error("Record not found.");
      removedImage = portfolio.blocks[index].imageUrl;
      portfolio.blocks.splice(index, 1);
    });
    updateDb((db) => {
      if (removedImage) retireOldUpload(db, removedImage, "");
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Delete failed.");
  }
}

export async function setBlockVisibilityAction(id: string, visible: boolean): Promise<ActionResult> {
  try {
    await requireAuth();
    withPortfolio(findAnyBlock(id).p.id, (p) => {
      findBlock(p, id).isVisible = visible;
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function moveBlockAction(id: string, direction: "up" | "down"): Promise<ActionResult> {
  try {
    await requireAuth();
    const { p, block } = findAnyBlock(id);
    withPortfolio(p.id, (portfolio) => {
      const siblings = portfolio.blocks
        .filter((b) => b.section === block.section)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const index = siblings.findIndex((b) => b.id === id);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (index === -1 || swapWith < 0 || swapWith >= siblings.length) return;
      const a = siblings[index];
      const b = siblings[swapWith];
      const tmp = a.sortOrder;
      a.sortOrder = b.sortOrder;
      b.sortOrder = tmp;
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Reorder failed.");
  }
}

// -------------------------------------------------------------- publications

export async function savePublicationAction(input: {
  id: string | null;
  portfolioId: string;
  values: Record<string, string | boolean>;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    const columns: Record<string, string | boolean> = {};
    for (const def of PUBLICATION_SCHEMA.fields) {
      const value = cleanValue(def, input.values[def.name]);
      const problem = validateRequired(def, value);
      if (problem) return fail(problem);
      columns[camelToColumn(def.name)] = def.type === "checkbox" ? value === true : (value as string);
    }
    if (input.id) {
      withPortfolio(input.portfolioId, (p) => {
        Object.assign(findPublication(p, input.id as string), columns);
      });
      revalidateSite();
      return { ok: true, id: input.id };
    }
    let createdId = "";
    withPortfolio(input.portfolioId, (p) => {
      const max = p.publications
        .filter((x) => x.category === (columns.category as string))
        .reduce((m, x) => Math.max(m, x.sortOrder), -1);
      createdId = randomUUID();
      p.publications.push({
        id: createdId,
        category: "",
        citation: "",
        url: "",
        year: null,
        isFeatured: false,
        featureKicker: "",
        featureBlurb: "",
        sortOrder: max + 1,
        isVisible: true,
        ...(columns as unknown as Partial<StoredPublication>),
      });
    });
    revalidateSite();
    return { ok: true, id: createdId };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

/** Locate any publication by id across portfolios (fail-closed). */
function findAnyPublication(id: string): { p: StoredPortfolio; pub: StoredPublication } {
  const { db } = loadDb();
  for (const p of db.portfolios) {
    const pub = p.publications.find((x) => x.id === id) ?? null;
    if (pub) return { p, pub };
  }
  throw new Error("Record not found.");
}

export async function deletePublicationAction(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    const { p } = findAnyPublication(id);
    withPortfolio(p.id, (portfolio) => {
      const index = portfolio.publications.findIndex((x) => x.id === id);
      if (index === -1) throw new Error("Record not found.");
      portfolio.publications.splice(index, 1);
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Delete failed.");
  }
}

export async function setPublicationVisibilityAction(
  id: string,
  visible: boolean
): Promise<ActionResult> {
  try {
    await requireAuth();
    withPortfolio(findAnyPublication(id).p.id, (p) => {
      findPublication(p, id).isVisible = visible;
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function movePublicationAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await requireAuth();
    const { p, pub } = findAnyPublication(id);
    withPortfolio(p.id, (portfolio) => {
      const siblings = portfolio.publications
        .filter((x) => x.category === pub.category)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const index = siblings.findIndex((x) => x.id === id);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (index === -1 || swapWith < 0 || swapWith >= siblings.length) return;
      const a = siblings[index];
      const b = siblings[swapWith];
      const tmp = a.sortOrder;
      a.sortOrder = b.sortOrder;
      b.sortOrder = tmp;
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Reorder failed.");
  }
}

// ------------------------------------------------------- canvas field edits
// Single-field UPDATEs powering direct canvas editing (click the text, type,
// blur to save). Same validation as the modal path; the record id is
// preserved and nothing else in the file changes.

const INLINEABLE_COLUMN = new Set(["kicker", "title", "body", "link_url", "link_label", "accent"]);

function resolveBlockField(section: string, field: string): FieldDef {
  const schema = BLOCK_SCHEMAS[section];
  const def = schema?.fields.find((f) => f.name === field) ?? null;
  if (!def || def.type === "image") throw new Error("This field cannot be edited inline.");
  const column = def.type === "tags" ? "tags" : camelToColumn(def.name);
  if (!INLINEABLE_COLUMN.has(column) && column !== "tags")
    throw new Error("This field cannot be edited inline.");
  return def;
}

export async function saveBlockFieldAction(input: {
  id: string;
  field: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    const { p } = findAnyBlock(input.id);
    const live = p.blocks.find((b) => b.id === input.id);
    const def = resolveBlockField(live?.section ?? "", input.field);
    const value = cleanValue(def, input.value);
    const problem = validateRequired(def, value);
    if (problem) return fail(problem);
    withPortfolio(p.id, (portfolio) => {
      const block = findBlock(portfolio, input.id);
      if (def.type === "tags") block.tags = parseTags(value as string);
      else (block as unknown as Record<string, string>)[camelToColumn(def.name)] = value as string;
    });
    revalidateSite();
    return { ok: true, id: input.id };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

const INLINEABLE_PUBLICATION = new Set([
  "category",
  "citation",
  "url",
  "feature_kicker",
  "feature_blurb",
]);

export async function savePublicationFieldAction(input: {
  id: string;
  field: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    const def = PUBLICATION_SCHEMA.fields.find((f) => f.name === input.field) ?? null;
    if (!def || def.type === "checkbox") throw new Error("This field cannot be edited inline.");
    const column = camelToColumn(def.name);
    if (!INLINEABLE_PUBLICATION.has(column)) throw new Error("This field cannot be edited inline.");
    const value = cleanValue(def, input.value);
    const problem = validateRequired(def, value);
    if (problem) return fail(problem);
    const { p } = findAnyPublication(input.id);
    withPortfolio(p.id, (portfolio) => {
      const pub = findPublication(portfolio, input.id);
      (pub as unknown as Record<string, string>)[column] = value as string;
    });
    revalidateSite();
    return { ok: true, id: input.id };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function saveProfileFieldAction(input: {
  portfolioId: string;
  field: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    const def = PROFILE_SCHEMA.fields.find((f) => f.name === input.field) ?? null;
    if (!def || def.type === "image") throw new Error("This field cannot be edited inline.");
    const value = cleanValue(def, input.value);
    const problem = validateRequired(def, value);
    if (problem) return fail(problem);
    let profileId = "";
    withPortfolio(input.portfolioId, (portfolio) => {
      (portfolio.profile as unknown as Record<string, string>)[def.name] = value as string;
      profileId = portfolio.profile.id;
    });
    revalidateSite();
    return { ok: true, id: profileId };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}
