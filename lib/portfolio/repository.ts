// Centralized read layer: JSON file → PortfolioData → UI components.
// Single code path for public pages AND the visual editor (no parallel
// hardcoded/DB rendering). Reads never throw for visitors: a missing data
// file falls back to the in-memory seed snapshot.
import { cache } from "react";
import { findPortfolio, loadDb } from "./db";
import { buildSeedSnapshot } from "./seed";
import { currentPortfolioSlug } from "./subdomain";
import type {
  ContentBlock,
  Portfolio,
  PortfolioData,
  Profile,
  Publication,
} from "./types";
import type { SeedSnapshot } from "./seed";

function toPortfolioData(
  snapshot: SeedSnapshot,
  slug: string,
  opts: { includeHidden: boolean; isSeed: boolean }
): PortfolioData | null {
  const stored =
    snapshot.portfolios.find((p) => p.slug === slug) ?? snapshot.portfolios[0] ?? null;
  if (!stored) return null;
  const portfolio: Portfolio = {
    id: stored.id,
    ownerUserId: null,
    slug: stored.slug,
    subdomain: stored.subdomain,
    displayName: stored.displayName,
    status: stored.status,
  };
  const profile: Profile = { portfolioId: stored.id, ...stored.profile };
  const texts: Record<string, string> = { ...stored.texts };
  const blocks: Record<string, ContentBlock[]> = {};
  for (const b of stored.blocks) {
    if (!opts.includeHidden && !b.isVisible) continue;
    (blocks[b.section] ??= []).push({ portfolioId: stored.id, ...b });
  }
  for (const list of Object.values(blocks)) {
    list.sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const featuredPublications: Publication[] = [];
  const byCategory = new Map<string, Publication[]>();
  const pubs = [...stored.publications].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const p of pubs) {
    if (!opts.includeHidden && !p.isVisible) continue;
    const pub: Publication = { portfolioId: stored.id, ...p };
    if (pub.isFeatured) featuredPublications.push(pub);
    if (pub.category !== "Featured") {
      if (!byCategory.has(pub.category)) byCategory.set(pub.category, []);
      byCategory.get(pub.category)!.push(pub);
    }
  }
  return {
    portfolio,
    profile,
    texts,
    blocks,
    publications: [...byCategory.entries()].map(([category, items]) => ({
      category,
      items,
    })),
    featuredPublications,
    isPreviewSeed: opts.isSeed,
  };
}

/** Build PortfolioData from the static seed (fallback / first run). */
export function seedPortfolioData(): PortfolioData {
  const data = toPortfolioData(buildSeedSnapshot(), "drnehasharma", {
    includeHidden: false,
    isSeed: true,
  });
  if (!data) throw new Error("Seed snapshot is empty.");
  return data;
}

/**
 * Resolve the current portfolio (by request hostname) with all its content.
 * Request-memoized. Never throws for visitors.
 */
export const getPortfolioData = cache(async (): Promise<PortfolioData> => {
  const slug = await currentPortfolioSlug();
  try {
    const { db, isSeed } = loadDb();
    return (
      toPortfolioData(db, slug, { includeHidden: false, isSeed }) ?? seedPortfolioData()
    );
  } catch (error) {
    console.error("[portfolio] content read failed, using seed fallback:", error);
    return seedPortfolioData();
  }
});

/**
 * Owner-scoped fetch for /edit: includes hidden rows. MUST only be called
 * after verifying the session server-side (see app/edit/page.tsx).
 */
export async function getOwnerPortfolioData(slug: string): Promise<PortfolioData | null> {
  try {
    const { db, isSeed } = loadDb();
    if (!findPortfolio(db, slug)) return null;
    return toPortfolioData(db, slug, { includeHidden: true, isSeed });
  } catch (error) {
    console.error("[portfolio] owner read failed:", error);
    return null;
  }
}

/** Split a newline-separated texts value into a tag list. */
export function textToTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
