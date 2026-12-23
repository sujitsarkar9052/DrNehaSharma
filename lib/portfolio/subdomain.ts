import { headers } from "next/headers";
import { loadContentDb } from "./blob-db";

export const DEFAULT_PORTFOLIO_SLUG = "drnehasharma";

/** Pure helper — unit-testable without Next.js. */
export function slugFromHostname(hostname: string): string {
  const host = hostname.split(":")[0].toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.endsWith(".localhost")
  ) {
    return DEFAULT_PORTFOLIO_SLUG;
  }
  const parts = host.split(".");
  // No subdomain (apex / vercel.app / custom root) → default portfolio.
  if (parts.length < 3) return DEFAULT_PORTFOLIO_SLUG;
  const sub = parts[0];
  if (sub === "www" || sub === "") return DEFAULT_PORTFOLIO_SLUG;
  return sub;
}

export async function currentPortfolioSlug(): Promise<string> {
  // If only one portfolio exists in the database, resolve directly without
  // reading request headers. This allows Next.js to statically prerender
  // public routes (SSG/ISR) at build time, slashing TTFB to single-digit ms.
  try {
    const { db } = await loadContentDb();
    if (db.portfolios.length <= 1) {
      return db.portfolios[0]?.slug ?? DEFAULT_PORTFOLIO_SLUG;
    }
  } catch {
    return DEFAULT_PORTFOLIO_SLUG;
  }

  try {
    const store = await headers();
    const host =
      store.get("x-forwarded-host") ?? store.get("host") ?? "localhost";
    return slugFromHostname(host.split(",")[0].trim());
  } catch {
    return DEFAULT_PORTFOLIO_SLUG;
  }
}
