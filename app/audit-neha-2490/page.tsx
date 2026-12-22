import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Portfolio Editor",
  robots: { index: false, follow: false, nocache: true },
};

// Discreet entry point for the owner. This is convenience only — it simply
// redirects to the editor, which enforces authentication itself. URL secrecy MUST
// NOT be treated as authentication.
export default function AuditNeha2490() {
  redirect("/edit2490");
}
