// Legacy, unreferenced CMS implementation retained with existing local changes.
// It is not a server action module and has no route or UI entry point.
// Centralized mutation layer for the CMS. EVERY write goes through
// here so authentication, CSRF verification, runtime validation, image
// sanitization/lifecycle, and revalidation behave identically.
// All fields use canonical camelCase matching StoredBlock / StoredPublication /
// Profile (fixing the old snake_case camelToColumn mismatch bug).
import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  authConfigured,
  mintSession,
  requireAuth,
  revokeCurrentSession,
} from "@/lib/auth/session";
import {
  checkMultiRateLimit,
  clientIpFromHeaders,
  recordMultiFailure,
  resetRateLimits,
} from "@/lib/auth/rate-limit";
import { isBlobStorage, loadContentDb, updateContentDb } from "./blob-db";
import type { StoredDb } from "./db";
import {
  BLOCK_SCHEMAS,
  DEFAULT_PROFILE_IMAGE,
  PROFILE_SCHEMA,
  PUBLICATION_SCHEMA,
  SITE_IMAGE_KEYS,
  SITE_IMAGES,
  TEXT_GROUPS,
} from "./edit-schema";
import type { FieldDef, SiteImageKey } from "./edit-schema";
import { deleteMediaFile, processAndSaveUpload } from "./media";
import {
  isPlainKey,
  isSafeHexColor,
  isSafeUrl,
  isValidEmail,
  parsePublicationYear,
  sanitizeAccentClasses,
  sanitizeText,
} from "./security";
import { currentPortfolioSlug } from "./subdomain";

export type ActionResult = { ok: true; id?: string; url?: string } | { ok: false; error: string };

const fail = (error: string): ActionResult => ({ ok: false, error });

type StoredPortfolio = StoredDb["portfolios"][number];
type StoredBlock = StoredPortfolio["blocks"][number];
type StoredPublication = StoredPortfolio["publications"][number];

const KNOWN_TEXT_KEYS = new Set(TEXT_GROUPS.flatMap((g) => g.keys.map((k) => k.key)));
const MULTILINE_TEXT_KEYS = new Set(
  TEXT_GROUPS.flatMap((g) => g.keys.filter((k) => k.multiline).map((k) => k.key))
);

const ALLOWED_BLOCK_FIELDS = new Set<keyof StoredBlock>([
  "kicker",
  "title",
  "body",
  "linkUrl",
  "linkLabel",
  "accent",
  "tags",
]);

const INLINEABLE_BLOCK_FIELDS = new Set<keyof StoredBlock>([
  "kicker",
  "title",
  "body",
  "linkUrl",
  "linkLabel",
  "accent",
  "tags",
]);

const INLINEABLE_PUBLICATION_FIELDS = new Set<keyof StoredPublication>([
  "category",
  "citation",
  "url",
  "year",
  "featureKicker",
  "featureBlurb",
]);

const ALLOWED_PROFILE_TEXT_FIELDS = new Set<keyof StoredPortfolio["profile"]>([
  "fullName",
  "headline",
  "biography",
  "email",
  "location",
  "websiteUrl",
  "linkedinUrl",
  "orcidId",
  "orcidUrl",
  "acmSpeakerUrl",
  "icdmaiUrl",
  "brainUrl",
]);

function isNonEmptyString(value: unknown, maxLen = 200): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxLen;
}

function audit(event: string, meta?: Record<string, string | number | boolean>) {
  console.info("[cms-audit]", JSON.stringify({ ts: new Date().toISOString(), event, ...meta }));
}

function revalidateSite() {
  revalidatePath("/", "layout");
}

function hashIdentifier(value: string): string {
  return createHash("sha256").update(value.toLowerCase(), "utf8").digest("hex").slice(0, 24);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Verify the requested portfolioId matches the currently authorized site slug. */
async function withAuthorizedPortfolio<T>(
  portfolioId: string,
  work: (p: StoredPortfolio, db: StoredDb) => T
): Promise<T> {
  if (!isNonEmptyString(portfolioId, 120)) throw new Error("Invalid portfolio.");
  const slug = await currentPortfolioSlug();
  return updateContentDb((db) => {
    const portfolio = db.portfolios.find((p) => p.id === portfolioId && p.slug === slug) ?? null;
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

/** Locate a block belonging strictly to the authorized current portfolio. */
async function findAuthorizedBlock(id: string): Promise<{ portfolioId: string; section: string }> {
  if (!isNonEmptyString(id, 120)) throw new Error("Record not found.");
  const slug = await currentPortfolioSlug();
  const { db } = await loadContentDb();
  const portfolio = db.portfolios.find((p) => p.slug === slug) ?? null;
  if (!portfolio) throw new Error("Portfolio not found.");
  const block = portfolio.blocks.find((b) => b.id === id) ?? null;
  if (!block) throw new Error("Record not found.");
  return { portfolioId: portfolio.id, section: block.section };
}

/** Locate a publication belonging strictly to the authorized current portfolio. */
async function findAuthorizedPublication(id: string): Promise<{ portfolioId: string; category: string }> {
  if (!isNonEmptyString(id, 120)) throw new Error("Record not found.");
  const slug = await currentPortfolioSlug();
  const { db } = await loadContentDb();
  const portfolio = db.portfolios.find((p) => p.slug === slug) ?? null;
  if (!portfolio) throw new Error("Portfolio not found.");
  const pub = portfolio.publications.find((x) => x.id === id) ?? null;
  if (!pub) throw new Error("Record not found.");
  return { portfolioId: portfolio.id, category: pub.category };
}

/** Check whether an upload URL is still referenced anywhere in the entire DB. */
function isUploadStillReferenced(db: StoredDb, url: string): boolean {
  return db.portfolios.some(
    (p) =>
      p.profile.profileImageUrl === url ||
      p.profile.bannerImageUrl === url ||
      p.blocks.some((b) => b.imageUrl === url) ||
      Object.entries(p.texts).some(([key, val]) => SITE_IMAGE_KEYS.has(key) && val === url)
  );
}

/** Delete an old upload strictly AFTER the atomic DB commit succeeds. */
async function retireOldUploadAfterCommit(oldUrl: string, newUrl: string): Promise<void> {
  if (!oldUrl || oldUrl === newUrl) return;
  if (!oldUrl.startsWith("/api/media/")) return;
  // A concurrent edit may still refer to this object. Keep old Blob uploads
  // rather than risking a broken image from a cross-instance cleanup race.
  if (isBlobStorage()) return;
  try {
    const { db } = await loadContentDb();
    if (!isUploadStillReferenced(db, oldUrl)) {
      await deleteMediaFile(oldUrl);
    }
  } catch {
    // Non-fatal: keep file if DB state cannot be verified.
  }
}

function cleanValue(def: FieldDef, raw: unknown): string | boolean {
  if (def.type === "checkbox") return raw === true || raw === "true" || raw === "on";
  const multiline = def.type === "textarea" || def.type === "tags";
  return sanitizeText(raw, def.maxLength ?? 5000, multiline);
}

function validateField(
  def: FieldDef,
  value: string | boolean,
  section?: string
): string | null {
  if (def.required && (value === "" || value === false)) {
    return `${def.label} is required.`;
  }
  if (typeof value !== "string") return null;

  if (
    (def.type === "url" || def.name.toLowerCase().includes("url")) &&
    value !== "" &&
    !isSafeUrl(value)
  ) {
    return `${def.label} must be a valid http(s) URL or a site path like /research.`;
  }
  if (def.name === "email" && value !== "" && !isValidEmail(value)) {
    return "Please enter a valid email address.";
  }
  if (def.name === "accent" && section === "affiliation" && !isSafeHexColor(value)) {
    return "Accent colour must be a hex colour like #00629B.";
  }
  return null;
}

function parseTags(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 60);
}

function assignBlockField(block: StoredBlock, field: string, value: string | string[]) {
  switch (field) {
    case "kicker":
      block.kicker = value as string;
      break;
    case "title":
      block.title = value as string;
      break;
    case "body":
      block.body = value as string;
      break;
    case "linkUrl":
      block.linkUrl = value as string;
      break;
    case "linkLabel":
      block.linkLabel = value as string;
      break;
    case "accent":
      block.accent = value as string;
      break;
    case "tags":
      block.tags = value as string[];
      break;
  }
}

function assignPublicationField(
  pub: StoredPublication,
  field: string,
  value: string | boolean | number | null
) {
  switch (field) {
    case "category":
      pub.category = value as string;
      break;
    case "citation":
      pub.citation = value as string;
      break;
    case "url":
      pub.url = value as string;
      break;
    case "year":
      pub.year = value as number | null;
      break;
    case "isFeatured":
      pub.isFeatured = value === true;
      break;
    case "featureKicker":
      pub.featureKicker = value as string;
      break;
    case "featureBlurb":
      pub.featureBlurb = value as string;
      break;
  }
}

function assignProfileField(profile: StoredPortfolio["profile"], field: string, value: string) {
  switch (field) {
    case "fullName":
      profile.fullName = value;
      break;
    case "headline":
      profile.headline = value;
      break;
    case "biography":
      profile.biography = value;
      break;
    case "email":
      profile.email = value;
      break;
    case "location":
      profile.location = value;
      break;
    case "websiteUrl":
      profile.websiteUrl = value;
      break;
    case "linkedinUrl":
      profile.linkedinUrl = value;
      break;
    case "orcidId":
      profile.orcidId = value;
      break;
    case "orcidUrl":
      profile.orcidUrl = value;
      break;
    case "acmSpeakerUrl":
      profile.acmSpeakerUrl = value;
      break;
    case "icdmaiUrl":
      profile.icdmaiUrl = value;
      break;
    case "brainUrl":
      profile.brainUrl = value;
      break;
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
  const clientIp = clientIpFromHeaders(headerStore);
  const email = typeof formData.get("email") === "string" ? (formData.get("email") as string).trim() : "";
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";

  if (!email || !password || email.length > 254 || password.length > 1024) {
    return { ok: false, error: "Email and password are required." };
  }

  const emailHash = hashIdentifier(email);
  const rules = [
    { key: `login-ip:${clientIp}`, maxAttempts: 10, windowMs: 15 * 60 * 1000, lockoutMs: 15 * 60 * 1000 },
    { key: `login-email:${emailHash}`, maxAttempts: 10, windowMs: 15 * 60 * 1000, lockoutMs: 15 * 60 * 1000 },
    { key: `login-pair:${clientIp}:${emailHash}`, maxAttempts: 5, windowMs: 15 * 60 * 1000, lockoutMs: 15 * 60 * 1000 },
  ];

  const rateStatus = checkMultiRateLimit(rules);
  if (!rateStatus.allowed) {
    audit("login_rate_limited", { ip: clientIp, emailHash });
    return {
      ok: false,
      error: `Too many failed login attempts. Please wait ${rateStatus.retryAfterSeconds ?? 900} seconds before trying again.`,
    };
  }

  try {
    const session = mintSession(password, email);
    resetRateLimits(rules.map((r) => r.key));
    const store = await cookies();
    store.set(SESSION_COOKIE, session.value, {
      ...SESSION_COOKIE_OPTIONS,
      maxAge: session.maxAge,
    });
    audit("login_success", { ip: clientIp });
  } catch {
    const failure = recordMultiFailure(rules);
    audit("login_failure", { ip: clientIp, emailHash, locked: !failure.allowed });
    // Small jittered delay slows online brute-force guessing.
    await sleep(300 + Math.floor(Math.random() * 150));
    if (!failure.allowed) {
      return {
        ok: false,
        error: `Too many failed login attempts. Temporarily locked for ${failure.retryAfterSeconds ?? 900} seconds.`,
      };
    }
    return { ok: false, error: "Invalid email or password." };
  }

  redirect("/edit2490");
}

export async function signOutAction() {
  try {
    await revokeCurrentSession();
    audit("logout");
  } catch {
    // Always clear cookie even if session lookup fails.
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });
  redirect("/edit2490");
}

// ------------------------------------------------------------------ profile

export async function saveProfileAction(input: {
  portfolioId: string;
  values: Record<string, string>;
  profileImage?: File | null;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!input || typeof input !== "object" || !input.values || typeof input.values !== "object") {
      return fail("Invalid profile submission.");
    }

    const sanitized: Record<string, string> = Object.create(null);
    for (const def of PROFILE_SCHEMA.fields) {
      if (def.type === "image") continue;
      if (!ALLOWED_PROFILE_TEXT_FIELDS.has(def.name as keyof StoredPortfolio["profile"])) continue;
      const value = cleanValue(def, input.values[def.name]);
      const problem = validateField(def, value);
      if (problem) return fail(problem);
      sanitized[def.name] = value as string;
    }

    let newProfileImageUrl: string | null = null;
    if (input.profileImage && input.profileImage.size > 0) {
      try {
        const saved = await processAndSaveUpload("profile", input.profileImage);
        newProfileImageUrl = saved.url;
        audit("upload_profile_image", { bytes: saved.bytes });
      } catch (err) {
        audit("upload_rejected", { target: "profile" });
        throw err;
      }
    }

    let oldProfileImage = "";
    let profileId = "";
    try {
      await withAuthorizedPortfolio(input.portfolioId, (portfolio) => {
        for (const [key, val] of Object.entries(sanitized)) {
          if (isPlainKey(key)) assignProfileField(portfolio.profile, key, val);
        }
        if (newProfileImageUrl) {
          oldProfileImage = portfolio.profile.profileImageUrl;
          portfolio.profile.profileImageUrl = newProfileImageUrl;
        }
        profileId = portfolio.profile.id;
      });
    } catch (error) {
      await deleteMediaFile(newProfileImageUrl);
      throw error;
    }

    if (newProfileImageUrl) {
      await retireOldUploadAfterCommit(oldProfileImage, newProfileImageUrl);
    }
    revalidateSite();
    return { ok: true, id: profileId, url: newProfileImageUrl ?? undefined };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function saveProfileImageAction(input: {
  portfolioId: string;
  image: File | null;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!input?.image || !(input.image instanceof File) || input.image.size <= 0) {
      return fail("Please choose an image file.");
    }
    let savedUrl = "";
    try {
      const saved = await processAndSaveUpload("profile", input.image);
      savedUrl = saved.url;
      audit("upload_profile_image", { bytes: saved.bytes });
    } catch (err) {
      audit("upload_rejected", { target: "profile_direct" });
      throw err;
    }

    let oldUrl = "";
    try {
      await withAuthorizedPortfolio(input.portfolioId, (portfolio) => {
        oldUrl = portfolio.profile.profileImageUrl;
        portfolio.profile.profileImageUrl = savedUrl;
      });
    } catch (error) {
      await deleteMediaFile(savedUrl);
      throw error;
    }

    await retireOldUploadAfterCommit(oldUrl, savedUrl);
    revalidateSite();
    return { ok: true, url: savedUrl };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Image upload failed.");
  }
}

export async function resetProfileImageAction(input: {
  portfolioId: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    let oldUrl = "";
    await withAuthorizedPortfolio(input.portfolioId, (portfolio) => {
      oldUrl = portfolio.profile.profileImageUrl;
      portfolio.profile.profileImageUrl = DEFAULT_PROFILE_IMAGE;
    });
    await retireOldUploadAfterCommit(oldUrl, DEFAULT_PROFILE_IMAGE);
    revalidateSite();
    return { ok: true, url: DEFAULT_PROFILE_IMAGE };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Reset failed.");
  }
}

// --------------------------------------------------------------- site images

export async function saveSiteImageAction(input: {
  portfolioId: string;
  imageKey: string;
  image: File | null;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!isNonEmptyString(input?.imageKey, 80) || !SITE_IMAGE_KEYS.has(input.imageKey)) {
      return fail("Unknown image slot.");
    }
    if (!input?.image || !(input.image instanceof File) || input.image.size <= 0) {
      return fail("Please choose an image file.");
    }

    let savedUrl = "";
    try {
      const saved = await processAndSaveUpload("site", input.image);
      savedUrl = saved.url;
      audit("upload_site_image", { slot: input.imageKey, bytes: saved.bytes });
    } catch (err) {
      audit("upload_rejected", { target: input.imageKey });
      throw err;
    }

    let oldUrl = "";
    try {
      await withAuthorizedPortfolio(input.portfolioId, (portfolio) => {
        oldUrl = portfolio.texts[input.imageKey] ?? "";
        portfolio.texts[input.imageKey] = savedUrl;
      });
    } catch (error) {
      await deleteMediaFile(savedUrl);
      throw error;
    }

    await retireOldUploadAfterCommit(oldUrl, savedUrl);
    revalidateSite();
    return { ok: true, url: savedUrl };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Image upload failed.");
  }
}

export async function resetSiteImageAction(input: {
  portfolioId: string;
  imageKey: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!isNonEmptyString(input?.imageKey, 80) || !SITE_IMAGE_KEYS.has(input.imageKey)) {
      return fail("Unknown image slot.");
    }
    const defaultSrc = SITE_IMAGES[input.imageKey as SiteImageKey].defaultSrc;
    let oldUrl = "";
    await withAuthorizedPortfolio(input.portfolioId, (portfolio) => {
      oldUrl = portfolio.texts[input.imageKey] ?? "";
      delete portfolio.texts[input.imageKey];
    });
    await retireOldUploadAfterCommit(oldUrl, defaultSrc);
    revalidateSite();
    return { ok: true, url: defaultSrc };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Reset failed.");
  }
}

// -------------------------------------------------------------------- texts

export async function saveTextAction(input: {
  portfolioId: string;
  textKey: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!input || !isNonEmptyString(input.textKey, 80) || !KNOWN_TEXT_KEYS.has(input.textKey)) {
      return fail("Unknown text field.");
    }
    if (SITE_IMAGE_KEYS.has(input.textKey)) {
      return fail("Use the image uploader to change site photos.");
    }
    if (typeof input.value !== "string") return fail("Invalid text value.");
    const value = sanitizeText(input.value, 8000, MULTILINE_TEXT_KEYS.has(input.textKey));
    await withAuthorizedPortfolio(input.portfolioId, (p) => {
      p.texts[input.textKey] = value;
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

// -------------------------------------------------------------------- blocks

export async function saveBlockAction(input: {
  id: string | null;
  portfolioId: string;
  section: string;
  values: Record<string, string | boolean>;
  image?: File | null;
  removeImage?: boolean;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!input || typeof input !== "object" || !isPlainKey(input.section)) {
      return fail("Unknown section.");
    }
    const schema = BLOCK_SCHEMAS[input.section];
    if (!schema) return fail("Unknown section.");
    if (!input.values || typeof input.values !== "object") return fail("Invalid values.");

    const sanitized: Record<string, string | string[]> = Object.create(null);
    for (const def of schema.fields) {
      if (def.type === "image") continue;
      if (!ALLOWED_BLOCK_FIELDS.has(def.name as keyof StoredBlock)) continue;
      const raw = cleanValue(def, input.values[def.name]);
      const problem = validateField(def, raw, input.section);
      if (problem) return fail(problem);
      if (def.type === "tags") {
        sanitized.tags = parseTags(raw as string);
      } else if (def.name === "accent" && input.section === "contribution") {
        sanitized.accent = sanitizeAccentClasses(raw as string);
      } else {
        sanitized[def.name] = raw as string;
      }
    }

    const hasImageField = schema.fields.some((f) => f.type === "image");
    let uploadedUrl: string | null = null;
    if (hasImageField && input.image && input.image.size > 0) {
      const collection = input.section === "affiliation" ? "affiliation" : "site";
      try {
        const saved = await processAndSaveUpload(collection, input.image);
        uploadedUrl = saved.url;
        audit("upload_block_image", { section: input.section, bytes: saved.bytes });
      } catch (err) {
        audit("upload_rejected", { target: input.section });
        throw err;
      }
    }

    try {
      if (input.id) {
        let oldImage = "";
        await withAuthorizedPortfolio(input.portfolioId, (p) => {
          const block = findBlock(p, input.id as string);
          if (block.section !== input.section) throw new Error("Section mismatch.");
          for (const [key, val] of Object.entries(sanitized)) {
            assignBlockField(block, key, val);
          }
          if (uploadedUrl) {
            oldImage = block.imageUrl;
            block.imageUrl = uploadedUrl;
          } else if (hasImageField && input.removeImage === true) {
            oldImage = block.imageUrl;
            block.imageUrl = "";
          }
        });
        if (oldImage) {
          await retireOldUploadAfterCommit(oldImage, uploadedUrl ?? "");
        }
        revalidateSite();
        return { ok: true, id: input.id, url: uploadedUrl ?? undefined };
      }

      let createdId = "";
      await withAuthorizedPortfolio(input.portfolioId, (p) => {
        const max = p.blocks
          .filter((b) => b.section === input.section)
          .reduce((m, b) => Math.max(m, b.sortOrder), -1);
        createdId = randomUUID();
        const block: StoredBlock = {
          id: createdId,
          section: input.section,
          kicker: "",
          title: "",
          body: "",
          imageUrl: uploadedUrl ?? "",
          linkUrl: "",
          linkLabel: "",
          tags: [],
          accent: "",
          sortOrder: max + 1,
          isVisible: true,
        };
        for (const [key, val] of Object.entries(sanitized)) {
          assignBlockField(block, key, val);
        }
        p.blocks.push(block);
      });
      revalidateSite();
      return { ok: true, id: createdId, url: uploadedUrl ?? undefined };
    } catch (error) {
      await deleteMediaFile(uploadedUrl);
      throw error;
    }
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function saveBlockImageAction(input: {
  id: string;
  portfolioId: string;
  image: File | null;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!isNonEmptyString(input?.id, 120)) return fail("Record not found.");
    if (!input?.image || !(input.image instanceof File) || input.image.size <= 0) {
      return fail("Please choose an image file.");
    }
    const { section } = await findAuthorizedBlock(input.id);
    const schema = BLOCK_SCHEMAS[section];
    if (!schema?.fields.some((f) => f.type === "image")) {
      return fail("This item does not support an image.");
    }
    const collection = section === "affiliation" ? "affiliation" : "site";
    let savedUrl = "";
    try {
      const saved = await processAndSaveUpload(collection, input.image);
      savedUrl = saved.url;
      audit("upload_block_image", { section, bytes: saved.bytes });
    } catch (err) {
      audit("upload_rejected", { target: section });
      throw err;
    }

    let oldImage = "";
    try {
      await withAuthorizedPortfolio(input.portfolioId, (p) => {
        const block = findBlock(p, input.id);
        oldImage = block.imageUrl;
        block.imageUrl = savedUrl;
      });
    } catch (error) {
      await deleteMediaFile(savedUrl);
      throw error;
    }
    await retireOldUploadAfterCommit(oldImage, savedUrl);
    revalidateSite();
    return { ok: true, id: input.id, url: savedUrl };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Image upload failed.");
  }
}

export async function deleteBlockAction(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    const { portfolioId } = await findAuthorizedBlock(id);
    let removedImage = "";
    await withAuthorizedPortfolio(portfolioId, (portfolio) => {
      const index = portfolio.blocks.findIndex((b) => b.id === id);
      if (index === -1) throw new Error("Record not found.");
      removedImage = portfolio.blocks[index].imageUrl;
      portfolio.blocks.splice(index, 1);
    });
    if (removedImage) await retireOldUploadAfterCommit(removedImage, "");
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Delete failed.");
  }
}

export async function setBlockVisibilityAction(id: string, visible: boolean): Promise<ActionResult> {
  try {
    await requireAuth();
    if (typeof visible !== "boolean") return fail("Invalid visibility value.");
    const { portfolioId } = await findAuthorizedBlock(id);
    await withAuthorizedPortfolio(portfolioId, (p) => {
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
    if (direction !== "up" && direction !== "down") return fail("Invalid move direction.");
    const { portfolioId, section } = await findAuthorizedBlock(id);
    await withAuthorizedPortfolio(portfolioId, (portfolio) => {
      const siblings = portfolio.blocks
        .filter((b) => b.section === section)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const index = siblings.findIndex((b) => b.id === id);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (index === -1 || swapWith < 0 || swapWith >= siblings.length) return;
      const [moved] = siblings.splice(index, 1);
      siblings.splice(swapWith, 0, moved);
      // Re-index cleanly so duplicate sortOrder values never block reordering.
      siblings.forEach((item, idx) => {
        item.sortOrder = idx;
      });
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
    if (!input || typeof input !== "object" || !input.values || typeof input.values !== "object") {
      return fail("Invalid publication submission.");
    }

    const sanitized: Record<string, string | boolean | number | null> = Object.create(null);
    for (const def of PUBLICATION_SCHEMA.fields) {
      if (def.name === "year") {
        const parsedYear = parsePublicationYear(input.values.year);
        if (!parsedYear.ok) return fail(parsedYear.error);
        sanitized.year = parsedYear.value;
        continue;
      }
      const value = cleanValue(def, input.values[def.name]);
      const problem = validateField(def, value);
      if (problem) return fail(problem);
      sanitized[def.name] = def.type === "checkbox" ? value === true : (value as string);
    }

    if (input.id) {
      await withAuthorizedPortfolio(input.portfolioId, (p) => {
        const pub = findPublication(p, input.id as string);
        for (const [key, val] of Object.entries(sanitized)) {
          assignPublicationField(pub, key, val);
        }
      });
      revalidateSite();
      return { ok: true, id: input.id };
    }

    let createdId = "";
    await withAuthorizedPortfolio(input.portfolioId, (p) => {
      const category = String(sanitized.category ?? "");
      const max = p.publications
        .filter((x) => x.category === category)
        .reduce((m, x) => Math.max(m, x.sortOrder), -1);
      createdId = randomUUID();
      const pub: StoredPublication = {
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
      };
      for (const [key, val] of Object.entries(sanitized)) {
        assignPublicationField(pub, key, val);
      }
      p.publications.push(pub);
    });
    revalidateSite();
    return { ok: true, id: createdId };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function deletePublicationAction(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    const { portfolioId } = await findAuthorizedPublication(id);
    await withAuthorizedPortfolio(portfolioId, (portfolio) => {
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
    if (typeof visible !== "boolean") return fail("Invalid visibility value.");
    const { portfolioId } = await findAuthorizedPublication(id);
    await withAuthorizedPortfolio(portfolioId, (p) => {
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
    if (direction !== "up" && direction !== "down") return fail("Invalid move direction.");
    const { portfolioId, category } = await findAuthorizedPublication(id);
    await withAuthorizedPortfolio(portfolioId, (portfolio) => {
      const siblings = portfolio.publications
        .filter((x) => x.category === category)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const index = siblings.findIndex((x) => x.id === id);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (index === -1 || swapWith < 0 || swapWith >= siblings.length) return;
      const [moved] = siblings.splice(index, 1);
      siblings.splice(swapWith, 0, moved);
      siblings.forEach((item, idx) => {
        item.sortOrder = idx;
      });
    });
    revalidateSite();
    return { ok: true };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Reorder failed.");
  }
}

// ------------------------------------------------------- canvas field edits

export async function saveBlockFieldAction(input: {
  id: string;
  field: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!input || !isPlainKey(input.field) || !INLINEABLE_BLOCK_FIELDS.has(input.field as keyof StoredBlock)) {
      return fail("This field cannot be edited inline.");
    }
    const { portfolioId, section } = await findAuthorizedBlock(input.id);
    const schema = BLOCK_SCHEMAS[section];
    const def = schema?.fields.find((f) => f.name === input.field) ?? null;
    if (!def || def.type === "image") return fail("This field cannot be edited inline.");

    const raw = cleanValue(def, input.value);
    const problem = validateField(def, raw, section);
    if (problem) return fail(problem);

    await withAuthorizedPortfolio(portfolioId, (portfolio) => {
      const block = findBlock(portfolio, input.id);
      if (def.type === "tags") assignBlockField(block, "tags", parseTags(raw as string));
      else if (def.name === "accent" && section === "contribution") {
        assignBlockField(block, "accent", sanitizeAccentClasses(raw as string));
      } else {
        assignBlockField(block, def.name, raw as string);
      }
    });
    revalidateSite();
    return { ok: true, id: input.id };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}

export async function savePublicationFieldAction(input: {
  id: string;
  field: string;
  value: string;
}): Promise<ActionResult> {
  try {
    await requireAuth();
    if (
      !input ||
      !isPlainKey(input.field) ||
      !INLINEABLE_PUBLICATION_FIELDS.has(input.field as keyof StoredPublication)
    ) {
      return fail("This field cannot be edited inline.");
    }
    const def = PUBLICATION_SCHEMA.fields.find((f) => f.name === input.field) ?? null;
    if (!def || def.type === "checkbox") return fail("This field cannot be edited inline.");

    const { portfolioId } = await findAuthorizedPublication(input.id);
    if (def.name === "year") {
      const parsedYear = parsePublicationYear(input.value);
      if (!parsedYear.ok) return fail(parsedYear.error);
      await withAuthorizedPortfolio(portfolioId, (portfolio) => {
        assignPublicationField(findPublication(portfolio, input.id), "year", parsedYear.value);
      });
      revalidateSite();
      return { ok: true, id: input.id };
    }

    const value = cleanValue(def, input.value);
    const problem = validateField(def, value);
    if (problem) return fail(problem);

    await withAuthorizedPortfolio(portfolioId, (portfolio) => {
      assignPublicationField(findPublication(portfolio, input.id), def.name, value as string);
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
    if (
      !input ||
      !isPlainKey(input.field) ||
      !ALLOWED_PROFILE_TEXT_FIELDS.has(input.field as keyof StoredPortfolio["profile"])
    ) {
      return fail("This field cannot be edited inline.");
    }
    const def = PROFILE_SCHEMA.fields.find((f) => f.name === input.field) ?? null;
    if (!def || def.type === "image") return fail("This field cannot be edited inline.");

    const value = cleanValue(def, input.value);
    const problem = validateField(def, value);
    if (problem) return fail(problem);

    let profileId = "";
    await withAuthorizedPortfolio(input.portfolioId, (portfolio) => {
      assignProfileField(portfolio.profile, def.name, value as string);
      profileId = portfolio.profile.id;
    });
    revalidateSite();
    return { ok: true, id: profileId };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Save failed.");
  }
}
