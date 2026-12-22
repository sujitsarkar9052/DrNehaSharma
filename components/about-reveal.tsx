"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AddButton, CanvasText, ItemControls } from "@/components/edit/lazy";
import { safeHref } from "@/lib/portfolio/validation";

type RevealLink = { label: string; href: string };
type RevealImage = { src: string; alt: string };

/** Database-backed item (edit mode). */
export type RevealItem = { id: string; body: string; isVisible: boolean };
export type RevealLinkItem = { id: string; title: string; linkUrl: string; isVisible: boolean };

type AboutRevealProps = {
  eyebrow: string;
  paragraphs: readonly string[];
  images?: readonly RevealImage[];
  linksLabel?: string;
  links?: readonly RevealLink[];
  /** When provided, paragraphs/links render from DB records with edit overlays. */
  items?: RevealItem[];
  linkItems?: RevealLinkItem[];
  editable?: boolean;
  portfolioId?: string;
};

export function AboutReveal({
  eyebrow,
  paragraphs,
  images,
  linksLabel,
  links,
  items,
  linkItems,
  editable,
  portfolioId,
}: AboutRevealProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setIsInView(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const editMode = editable === true && Boolean(portfolioId);
  const bodies: RevealItem[] = items ?? paragraphs.map((body, i) => ({ id: `p-${i}`, body, isVisible: true }));
  const linkList: RevealLinkItem[] =
    linkItems ?? (links ?? []).map((l, i) => ({ id: `l-${i}`, title: l.label, linkUrl: l.href, isVisible: true }));

  return (
    <section className={`about-reveal${editMode ? " editable" : ""}`} ref={sectionRef} aria-label="About Dr. Neha Sharma">
      <div className="about-reveal-copy">
        <p className={`eyebrow about-reveal-eyebrow${isInView ? " is-in" : ""}`}>{eyebrow}</p>
        {bodies.map((item, index) => (
          <div className={`about-reveal-group${editMode ? " has-controls" : ""}${!item.isVisible ? " is-hidden-record" : ""}`} key={item.id}>
            <CanvasText
              editMode={editMode}
              as="p"
              className={`reveal-line${isInView ? " is-in" : ""}`}
              style={{ transitionDelay: `${100 + index * 140}ms` }}
              value={item.body}
              multiline
              label="about paragraph"
              target={{ kind: "block", id: item.id, section: "home_about_para", field: "body" }}
            />
            {editMode && !item.isVisible && <span className="is-hidden-badge">Hidden</span>}
            {editMode && portfolioId && (
              <ItemControls
                portfolioId={portfolioId}
                kind="block"
                section="home_about_para"
                recordId={item.id}
                isVisible={item.isVisible}
                isFirst={index === 0}
                isLast={index === bodies.length - 1}
                initialValues={{ body: item.body }}
                modalTitle="About paragraph"
              />
            )}
            {index % 2 === 1 && images?.[Math.floor(index / 2)] && (
              <figure
                className={`about-inline-image${isInView ? " is-in" : ""}`}
                style={{ transitionDelay: `${240 + index * 140}ms` }}
              >
                <Image
                  src={images[Math.floor(index / 2)].src}
                  alt={images[Math.floor(index / 2)].alt}
                  fill
                  sizes="(max-width: 1000px) calc(100vw - 48px), 88vw"
                />
              </figure>
            )}
          </div>
        ))}

        {editMode && portfolioId && (
          <AddButton portfolioId={portfolioId} kind="block" section="home_about_para" label="About paragraph" />
        )}

        {linkList.length > 0 && (
          <div
            className={`reveal-links${isInView ? " is-in" : ""}`}
            style={{ transitionDelay: `${100 + bodies.length * 140}ms` }}
          >
            {linksLabel && <span className="reveal-links-label">{linksLabel}</span>}
            <div className="reveal-links-row">
              {linkList.map((link, linkIndex) => (
                <span className={editMode ? "has-controls" : undefined} key={link.id} style={editMode ? { position: "relative", display: "inline-flex" } : undefined}>
                  {editMode ? (
                    <span className={`pill-outline${!link.isVisible ? " is-hidden-record" : ""}`}>
                      <CanvasText editMode as="span" value={link.title} label="link label" target={{ kind: "block", id: link.id, section: "verified_link", field: "title" }} />
                    </span>
                  ) : (
                    <a className="pill-outline" href={safeHref(link.linkUrl)} target="_blank" rel="noopener noreferrer">
                      {link.title}
                    </a>
                  )}
                  {editMode && portfolioId && (
                    <ItemControls
                      portfolioId={portfolioId}
                      kind="block"
                      section="verified_link"
                      recordId={link.id}
                      isVisible={link.isVisible}
                      isFirst={linkIndex === 0}
                      isLast={linkIndex === linkList.length - 1}
                      initialValues={{ title: link.title, linkUrl: link.linkUrl }}
                      modalTitle={`Verified link — ${link.title}`}
                    />
                  )}
                </span>
              ))}
            </div>
            {editMode && portfolioId && (
              <AddButton portfolioId={portfolioId} kind="block" section="verified_link" label="Verified link" />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
