"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation } from "@/components/portfolio-data";

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const closeNavigation = () => setIsOpen(false);

  return (
    <>
      <header className="site-header">
      <Link className="brand" href="/" aria-label="Go to home page">
        <span className="brand-mark" aria-hidden="true">NS</span>
        <span className="brand-copy">
          <strong>Dr. Neha Sharma</strong>
          <span>AI · Data · Research</span>
        </span>
      </Link>

      <div className="header-actions">
        <Link className="pill" href="/contact">Get in touch</Link>
        <button
          className="nav-toggle"
          type="button"
          aria-label="Open navigation"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(true)}
        >
          <span aria-hidden="true" />
        </button>
      </div>

      </header>

      <div
        className={`page-nav${isOpen ? " is-open" : ""}`}
        aria-hidden={!isOpen}
        onClick={() => setIsOpen(false)}
      >
        <div className="nav-panel" onClick={(event) => event.stopPropagation()}>
          <div className="nav-panel-top">
            <span className="nav-eyebrow">Explore the portfolio</span>
            <button
              className="close-nav"
              type="button"
              aria-label="Close navigation"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>
          <nav className="nav-links" aria-label="Main navigation">
            {navigation.map(({ href, label }, index) => (
              <Link
                className={`nav-link${pathname === href ? " is-current" : ""}`}
                href={href}
                key={href}
                onClick={closeNavigation}
              >
                <span>{label}</span>
                <span>{String(index + 1).padStart(2, "0")}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
