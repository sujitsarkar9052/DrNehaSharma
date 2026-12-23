import Link from "next/link";
import { isSafeUrl, safeHref } from "@/lib/portfolio/validation";

export function SiteFooter({ linkedinUrl }: { linkedinUrl?: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link className="footer-brand" href="/">Dr. Neha <em>Sharma</em></Link>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link className="footer-link" href="/about">About</Link>
          <Link className="footer-link" href="/research">Research</Link>
          <Link className="footer-link" href="/speaking">Speaking</Link>
          <Link className="footer-link" href="/contact">Contact</Link>
          {linkedinUrl && isSafeUrl(linkedinUrl) && (
            <a className="footer-link" href={safeHref(linkedinUrl)} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          )}
        </nav>
      </div>
      <div className="footer-row">
        <p className="copyright">© 2026 Dr. Neha Sharma</p>
      </div>
    </footer>
  );
}
