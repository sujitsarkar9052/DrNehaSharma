// Editor field schemas — shared by server actions (validation) and the
// generic RecordModal (form rendering). ONE generic modal reads these;
// there are deliberately no per-entity modal components.
export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "number"
  | "image"
  | "tags"
  | "checkbox";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  maxLength?: number;
  help?: string;
  /** For textarea: visible rows. For tags: one per line. */
  rows?: number;
}

export interface EntitySchema {
  singular: string;
  plural: string;
  fields: FieldDef[];
}

const optional = (maxLength: number) => ({ required: false as const, maxLength });

export const BLOCK_SCHEMAS: Record<string, EntitySchema> = {
  award: {
    singular: "Award",
    plural: "Awards",
    fields: [
      { name: "kicker", label: "Year / label", type: "text", required: true, maxLength: 40 },
      { name: "title", label: "Title", type: "text", required: true, maxLength: 200 },
      { name: "body", label: "Description", type: "textarea", rows: 3, ...optional(2000) },
    ],
  },
  talk: {
    singular: "Talk",
    plural: "Talks",
    fields: [
      { name: "kicker", label: "Kicker (e.g. ACM lecture 01)", type: "text", ...optional(80) },
      { name: "title", label: "Title", type: "text", required: true, maxLength: 200 },
      { name: "body", label: "Description", type: "textarea", rows: 3, ...optional(2000) },
    ],
  },
  leadership_role: {
    singular: "Leadership role",
    plural: "Leadership roles",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 200 },
      { name: "body", label: "Description", type: "textarea", rows: 5, ...optional(5000) },
      { name: "tags", label: "Tags (one per line)", type: "tags", ...optional(2000) },
    ],
  },
  advisory_role: {
    singular: "Advisory role",
    plural: "Advisory roles",
    fields: [
      { name: "title", label: "Institution", type: "text", required: true, maxLength: 200 },
      { name: "body", label: "Role", type: "text", required: true, maxLength: 300 },
    ],
  },
  affiliation: {
    singular: "Affiliation",
    plural: "Affiliations",
    fields: [
      { name: "title", label: "Name", type: "text", required: true, maxLength: 200 },
      {
        name: "imageUrl",
        label: "Logo",
        type: "image",
        help: "PNG, JPG, WebP or GIF, max 5 MB. Replaces the current logo (SVG disabled for security).",
      },
      {
        name: "accent",
        label: "Accent colour",
        type: "text",
        maxLength: 20,
        help: "Hex colour for the card top border, e.g. #00629B.",
      },
    ],
  },
  membership: {
    singular: "Membership",
    plural: "Memberships",
    fields: [
      { name: "title", label: "Abbreviation", type: "text", required: true, maxLength: 20 },
      { name: "body", label: "Detail", type: "textarea", rows: 2, ...optional(1000) },
    ],
  },
  principle: {
    singular: "Principle",
    plural: "Principles",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 80 },
      { name: "body", label: "Description", type: "textarea", rows: 3, ...optional(1000) },
    ],
  },
  stat: {
    singular: "Highlight",
    plural: "Highlights",
    fields: [
      { name: "title", label: "Value (e.g. 26)", type: "text", required: true, maxLength: 20 },
      { name: "body", label: "Label", type: "text", required: true, maxLength: 300 },
    ],
  },
  contribution: {
    singular: "Contribution card",
    plural: "Contribution cards",
    fields: [
      { name: "kicker", label: "Kicker", type: "text", ...optional(80) },
      { name: "title", label: "Title", type: "text", required: true, maxLength: 200 },
      { name: "body", label: "Description", type: "textarea", rows: 3, ...optional(1000) },
      { name: "linkUrl", label: "Link (e.g. /research)", type: "url", ...optional(500) },
      {
        name: "accent",
        label: "Card style",
        type: "text",
        maxLength: 40,
        help: "Allowed tokens: dark, yellow, blue, wide, narrow.",
      },
    ],
  },
  verified_link: {
    singular: "Verified link",
    plural: "Verified links",
    fields: [
      { name: "title", label: "Label", type: "text", required: true, maxLength: 80 },
      { name: "linkUrl", label: "URL", type: "url", required: true, maxLength: 500 },
    ],
  },
  home_about_para: {
    singular: "About paragraph",
    plural: "About paragraphs",
    fields: [{ name: "body", label: "Paragraph", type: "textarea", rows: 5, required: true, maxLength: 3000 }],
  },
  about_copy: {
    singular: "Biography paragraph",
    plural: "Biography paragraphs",
    fields: [{ name: "body", label: "Paragraph", type: "textarea", rows: 5, required: true, maxLength: 3000 }],
  },
  contact_detail: {
    singular: "Contact detail",
    plural: "Contact details",
    fields: [
      { name: "title", label: "Label", type: "text", required: true, maxLength: 60 },
      { name: "body", label: "Value", type: "text", required: true, maxLength: 300 },
    ],
  },
};

export const PUBLICATION_SCHEMA: EntitySchema = {
  singular: "Publication",
  plural: "Publications",
  fields: [
    { name: "category", label: "Category", type: "text", required: true, maxLength: 80 },
    { name: "citation", label: "Citation", type: "textarea", rows: 4, required: true, maxLength: 3000 },
    { name: "year", label: "Year", type: "number", maxLength: 4, help: "Optional 4-digit year (e.g. 2026)." },
    { name: "url", label: "Link (DOI / search URL)", type: "url", ...optional(1000) },
    {
      name: "isFeatured",
      label: "Show as featured card",
      type: "checkbox",
      help: "Featured cards appear at the top of the Research page and Home selected publications.",
    },
    { name: "featureKicker", label: "Featured kicker", type: "text", ...optional(120) },
    { name: "featureBlurb", label: "Featured blurb", type: "textarea", rows: 3, ...optional(1000) },
  ],
};

export const PROFILE_SCHEMA: EntitySchema = {
  singular: "Profile",
  plural: "Profile",
  fields: [
    { name: "fullName", label: "Full name", type: "text", required: true, maxLength: 120 },
    { name: "headline", label: "Headline", type: "text", ...optional(200) },
    { name: "biography", label: "Short biography", type: "textarea", rows: 4, ...optional(2000) },
    {
      name: "profileImageUrl",
      label: "Portrait photo",
      type: "image",
      help: "JPG, PNG, WebP or GIF, max 5 MB. Replaces the hero and profile portrait.",
    },
    { name: "email", label: "Email", type: "text", ...optional(200) },
    { name: "location", label: "Location", type: "text", ...optional(200) },
    { name: "websiteUrl", label: "Website URL", type: "url", ...optional(500) },
    { name: "linkedinUrl", label: "LinkedIn URL", type: "url", ...optional(500) },
    { name: "orcidId", label: "ORCID iD", type: "text", ...optional(40) },
    { name: "orcidUrl", label: "ORCID URL", type: "url", ...optional(500) },
    { name: "acmSpeakerUrl", label: "ACM speaker URL", type: "url", ...optional(500) },
    { name: "icdmaiUrl", label: "ICDMAI URL", type: "url", ...optional(500) },
    { name: "brainUrl", label: "BRAIN URL", type: "url", ...optional(500) },
  ],
};

export const DEFAULT_PROFILE_IMAGE = "/Images/Main.png";

/** Editable page-level feature images stored in `texts` with safe static defaults. */
export const SITE_IMAGES = {
  image_about_education: {
    label: "Education photo",
    defaultSrc: "/Photos/Kiran-Bedi-1-Copy.jpg",
    defaultAlt: "Dr. Neha Sharma with academic colleagues",
  },
  image_about_memberships: {
    label: "Memberships photo",
    defaultSrc: "/Photos/WhatsApp Image 2025-02-10 at 6.10.00 PM (1).jpeg",
    defaultAlt: "Dr. Neha Sharma at a professional community or conference event",
  },
  image_leadership_conference: {
    label: "Conference ecosystems photo",
    defaultSrc: "/Photos/DIL00824.JPG",
    defaultAlt: "Dr. Neha Sharma at an international conference or panel discussion",
  },
  image_research_interests: {
    label: "Research interests photo",
    defaultSrc: "/Photos/4.JPG",
    defaultAlt: "Research manuscripts and editorial work",
  },
  image_speaking_engagement: {
    label: "International engagement photo",
    defaultSrc: "/Photos/20180121_113507.jpg",
    defaultAlt: "Speaking at a keynote, lecture, or international webinar",
  },
  image_recognition_designations: {
    label: "Recognition photo",
    defaultSrc: "/Photos/IMG_4061.JPG",
    defaultAlt: "At a professional recognition event",
  },
} as const;

export type SiteImageKey = keyof typeof SITE_IMAGES;

export const SITE_IMAGE_KEYS = new Set<string>(Object.keys(SITE_IMAGES));

/** Singleton texts editable in /edit, grouped with human labels. */
export const TEXT_GROUPS: { label: string; keys: { key: string; label: string; multiline?: boolean }[] }[] = [
  {
    label: "Hero",
    keys: [
      { key: "hero_eyebrow", label: "Eyebrow" },
      { key: "hero_title_a", label: "Title (part 1)" },
      { key: "hero_title_highlight", label: "Title (highlighted)" },
      { key: "hero_title_b", label: "Title (part 2)" },
      { key: "hero_title_em", label: "Title (italic end)" },
      { key: "hero_intro", label: "Introduction", multiline: true },
    ],
  },
  {
    label: "Statements",
    keys: [
      { key: "mantra_eyebrow", label: "Mantra eyebrow" },
      { key: "mantra_a", label: "Mantra text", multiline: true },
      { key: "mantra_em", label: "Mantra ending (italic)" },
      { key: "mission_a", label: "Mission text", multiline: true },
      { key: "mission_em", label: "Mission ending (italic)" },
      { key: "footer_a", label: "Footer statement", multiline: true },
      { key: "footer_em", label: "Footer ending (italic)" },
    ],
  },
  {
    label: "Page summaries",
    keys: [
      { key: "research_summary", label: "Research summary", multiline: true },
      { key: "interests_body", label: "Research interests", multiline: true },
      { key: "philosophy_quote", label: "Research philosophy quote", multiline: true },
      { key: "speaking_summary", label: "Speaking summary", multiline: true },
      { key: "engagement_body", label: "International engagement", multiline: true },
      { key: "recognition_summary", label: "Recognition summary", multiline: true },
      { key: "designations_eyebrow", label: "Designations section eyebrow" },
      { key: "designations_title", label: "Designations section title" },
      { key: "leadership_summary", label: "Leadership summary", multiline: true },
      { key: "contact_title_a", label: "Contact title" },
      { key: "contact_title_em", label: "Contact title (italic)" },
      { key: "contact_copy", label: "Contact copy", multiline: true },
      { key: "education_body", label: "Education section copy", multiline: true },
      { key: "conference_body_a", label: "Conference ecosystems (para 1)", multiline: true },
      { key: "conference_body_b", label: "Conference ecosystems (para 2)", multiline: true },
      { key: "perspective_quote", label: "Leadership perspective quote", multiline: true },
    ],
  },
  {
    label: "Tag lists (one per line)",
    keys: [
      { key: "tags_education", label: "Education tags", multiline: true },
      { key: "tags_interests", label: "Research interest tags", multiline: true },
      { key: "tags_engagement", label: "Engagement tags", multiline: true },
      { key: "tags_designations", label: "Designation tags", multiline: true },
    ],
  },
];
