"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { safeHref } from "@/lib/portfolio/validation";

type RevealLink = { label: string; href: string };
type RevealImage = { src: string; alt: string };

type AboutRevealProps = {
  eyebrow: string;
  paragraphs: readonly string[];
  images?: readonly RevealImage[];
  linksLabel?: string;
  links?: readonly RevealLink[];
};

export function AboutReveal({ eyebrow, paragraphs, images, linksLabel, links = [] }: AboutRevealProps) {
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

  return (
    <section className="about-reveal" ref={sectionRef} aria-label="About Dr. Neha Sharma">
      <div className="about-reveal-copy">
        <p className={`eyebrow about-reveal-eyebrow${isInView ? " is-in" : ""}`}>{eyebrow}</p>
        {paragraphs.map((body, index) => (
          <div className="about-reveal-group" key={index}>
            <p className={`reveal-line${isInView ? " is-in" : ""}`} style={{ transitionDelay: `${100 + index * 140}ms` }}>{body}</p>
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
        {links.length > 0 && (
          <div className={`reveal-links${isInView ? " is-in" : ""}`} style={{ transitionDelay: `${100 + paragraphs.length * 140}ms` }}>
            {linksLabel && <span className="reveal-links-label">{linksLabel}</span>}
            <div className="reveal-links-row">
              {links.map((link, index) => (
                <span key={index}>
                  <a className="pill-outline" href={safeHref(link.href)} target="_blank" rel="noopener noreferrer">{link.label}</a>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
