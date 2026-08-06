import Link from "next/link";
import { linkedinUrl } from "@/components/portfolio-data";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <h2 className="footer-statement">
        The future of artificial intelligence must be intelligent, inclusive and{" "}
        <em>human-centred.</em>
      </h2>
      <div className="footer-row">
        <div className="footer-links">
          <Link className="footer-link" href="/about">About</Link>
          <Link className="footer-link" href="/research">Research</Link>
          <Link className="footer-link" href="/speaking">Speaking</Link>
          <Link className="footer-link" href="/contact">Contact</Link>
          <a className="footer-link" href={linkedinUrl} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>
        <p className="copyright">© 2026 Dr. Neha Sharma</p>
      </div>
    </footer>
  );
}
