// Site navigation structure (presentation, not content).
// Profile links/URLs now live in the database (profiles table + verified_link
// blocks) and are served through lib/portfolio/repository.ts.
export const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/leadership", label: "Leadership" },
  { href: "/research", label: "Research" },
  { href: "/speaking", label: "Speaking" },
  { href: "/recognition", label: "Recognition" },
  { href: "/contact", label: "Contact" },
] as const;
