import Link from "next/link";

export function SiteFooter({
  statementLead,
  statementEm,
  linkedinUrl,
}: {
  statementLead?: string;
  statementEm?: string;
  linkedinUrl?: string;
}) {
  return (
    <footer className="site-footer">
      <h2 className="footer-statement">
        {statementLead ?? "The future of artificial intelligence must be intelligent, inclusive and "}{" "}
        <em>{statementEm ?? "human-centred."}</em>
      </h2>
      <div className="footer-row">
        <div className="footer-links">
          <Link className="footer-link" href="/about">About</Link>
          <Link className="footer-link" href="/research">Research</Link>
          <Link className="footer-link" href="/speaking">Speaking</Link>
          <Link className="footer-link" href="/contact">Contact</Link>
          {linkedinUrl && (
            <a className="footer-link" href={linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
        </div>
        <p className="copyright">© 2026 Dr. Neha Sharma</p>
      </div>
    </footer>
  );
}
