// Shared portfolio CMS domain types.
// Used by the repository, server actions, public pages, and the editor.
// Do NOT redefine these per component.

export type PortfolioStatus = "draft" | "published" | "archived";

export interface Portfolio {
  id: string;
  ownerUserId: string | null;
  slug: string;
  subdomain: string;
  displayName: string;
  status: PortfolioStatus;
}

export interface Profile {
  id: string;
  portfolioId: string;
  fullName: string;
  headline: string;
  biography: string;
  profileImageUrl: string;
  bannerImageUrl: string;
  email: string;
  location: string;
  websiteUrl: string;
  linkedinUrl: string;
  orcidId: string;
  orcidUrl: string;
  acmSpeakerUrl: string;
  icdmaiUrl: string;
  brainUrl: string;
}

/** Repeatable card/row item (award, talk, role, affiliation, bio paragraph…). */
export interface ContentBlock {
  id: string;
  portfolioId: string;
  section: string;
  kicker: string;
  title: string;
  body: string;
  imageUrl: string;
  linkUrl: string;
  linkLabel: string;
  tags: string[];
  accent: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface Publication {
  id: string;
  portfolioId: string;
  category: string;
  citation: string;
  url: string;
  year: number | null;
  isFeatured: boolean;
  featureKicker: string;
  featureBlurb: string;
  sortOrder: number;
  isVisible: boolean;
}

/** Everything a page needs, resolved for one portfolio. */
export interface PortfolioData {
  portfolio: Portfolio;
  profile: Profile;
  /** Singleton copy keyed by text key. */
  texts: Record<string, string>;
  /** Repeatable items grouped by section, already ordered. */
  blocks: Record<string, ContentBlock[]>;
  /** Bibliography entries grouped by category (excludes featured-only rows). */
  publications: { category: string; items: Publication[] }[];
  /** Featured publication cards, ordered. */
  featuredPublications: Publication[];
  /** True when served from the local seed (DB unconfigured/unreachable). */
  isPreviewSeed: boolean;
}

/** Props pages accept for visual-edit overlays (edit mode only). */
export interface PageEditProps {
  editable?: boolean;
  portfolioId?: string;
}

/** Sections of content_blocks used by this portfolio template. */
export const BLOCK_SECTIONS = [
  "home_about_para",
  "verified_link",
  "contribution",
  "principle",
  "stat",
  "membership",
  "affiliation",
  "about_copy",
  "leadership_role",
  "advisory_role",
  "talk",
  "award",
  "contact_detail",
] as const;

export type BlockSection = (typeof BLOCK_SECTIONS)[number];
