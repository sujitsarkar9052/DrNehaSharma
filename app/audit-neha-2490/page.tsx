import { redirect } from "next/navigation";

// Discreet entry point for the owner. This is convenience only — it simply
// redirects to /edit, which enforces authentication itself. URL secrecy MUST
// NOT be treated as authentication.
export default function AuditNeha2490() {
  redirect("/edit");
}
