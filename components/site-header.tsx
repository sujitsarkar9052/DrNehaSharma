"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation } from "@/components/portfolio-data";

const dropdownHrefs = ["/leadership", "/speaking", "/recognition"] as const;
const dropdownLabel = "Impact";

type NavItem = (typeof navigation)[number];

function NavDropdown({
  items,
  pathname,
  onNavigate,
}: {
  items: readonly NavItem[];
  pathname: string;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const isActive = items.some(({ href }) => href === pathname);

  return (
    <div
      className={`nav-dropdown${open ? " is-open" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        className={`nav-link nav-dropdown-toggle${isActive ? " is-current" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {dropdownLabel}
        <span className="nav-chevron" aria-hidden="true">▾</span>
      </button>
      <div className="nav-dropdown-menu" role="menu" aria-label={dropdownLabel}>
        {items.map(({ href, label }) => (
          <Link
            className={`nav-dropdown-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate();
            }}
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const closeMenu = () => setIsOpen(false);

  const dropdownItems = navigation.filter(({ href }) =>
    (dropdownHrefs as readonly string[]).includes(href)
  );
  // Exclude /contact from text links since "Get in touch" CTA button already links to /contact
  const topLinks = navigation.filter(
    ({ href }) => !(dropdownHrefs as readonly string[]).includes(href) && href !== "/contact"
  );

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Go to home page" onClick={closeMenu}>
        <span className="brand-wordmark">
          Dr. Neha <em>Sharma</em>
        </span>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {topLinks.slice(0, 2).map(({ href, label }) => (
          <Link
            className={`nav-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
        <NavDropdown items={dropdownItems} pathname={pathname} onNavigate={closeMenu} />
        {topLinks.slice(2).map(({ href, label }) => (
          <Link
            className={`nav-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="header-actions">
        <Link className="pill" href="/contact" onClick={closeMenu}>Get in touch <span aria-hidden="true">↗</span></Link>
        <button
          className="nav-toggle"
          type="button"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>
      </div>

      <nav
        className={`mobile-nav${isOpen ? " is-open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
      >
        {topLinks.slice(0, 2).map(({ href, label }) => (
          <Link
            className={`mobile-nav-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            tabIndex={isOpen ? 0 : -1}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
        <p className="mobile-nav-group-label" aria-hidden={!isOpen}>{dropdownLabel}</p>
        {dropdownItems.map(({ href, label }) => (
          <Link
            className={`mobile-nav-link is-sub${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            tabIndex={isOpen ? 0 : -1}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
        {topLinks.slice(2).map(({ href, label }) => (
          <Link
            className={`mobile-nav-link${pathname === href ? " is-current" : ""}`}
            href={href}
            key={href}
            tabIndex={isOpen ? 0 : -1}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
        <Link
          className="pill mobile-nav-cta"
          href="/contact"
          tabIndex={isOpen ? 0 : -1}
          onClick={closeMenu}
        >
          Get in touch
        </Link>
      </nav>
    </header>
  );
}
