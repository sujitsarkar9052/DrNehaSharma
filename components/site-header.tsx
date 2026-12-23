"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation } from "@/components/portfolio-data";

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Go to home page" onClick={closeMenu}>
        <span className="brand-wordmark">
          Dr. Neha <em>Sharma</em>
        </span>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {navigation.map(({ href, label }) => (
          <Link
            className={`nav-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            aria-current={pathname === href ? "page" : undefined}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
      </nav>

      <button
        className="nav-toggle"
        type="button"
        aria-label={isOpen ? "Close navigation" : "Open navigation"}
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true" />
      </button>

      <nav
        id="mobile-navigation"
        className={`mobile-nav${isOpen ? " is-open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeMenu();
        }}
      >
        {navigation.map(({ href, label }) => (
          <Link
            className={`mobile-nav-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            aria-current={pathname === href ? "page" : undefined}
            tabIndex={isOpen ? 0 : -1}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
