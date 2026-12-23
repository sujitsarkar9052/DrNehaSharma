import Link from "next/link";
import { AboutReveal } from "@/components/about-reveal";
import { PortfolioImage } from "@/components/portfolio-image";
import { DEFAULT_PROFILE_IMAGE } from "@/lib/portfolio/edit-schema";
import { safeHref } from "@/lib/portfolio/validation";
import type { PortfolioData } from "@/lib/portfolio/types";

export function HomePage({ data }: { data: PortfolioData }) {
  const { profile, texts, blocks } = data;
  const aboutItems = blocks.home_about_para ?? [];
  const linkItems = blocks.verified_link ?? [];
  const contributions = blocks.contribution ?? [];

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{texts.hero_eyebrow}</p>
          <h1 className="hero-title"><span>{profile.fullName}</span></h1>
          <p className="hero-role">
            <span>{texts.hero_title_a}</span>{" "}
            <span className="highlight">{texts.hero_title_highlight}</span>{" "}
            <span>{texts.hero_title_b}</span>{" "}
            <em>{texts.hero_title_em}</em>
          </p>
          <p className="hero-intro">{texts.hero_intro}</p>
          <div className="hero-actions">
            <Link className="pill" href="/leadership">Explore leadership <span aria-hidden="true">→</span></Link>
            <Link className="pill-outline" href="/about">About me</Link>
          </div>
        </div>
        <figure className="hero-photo">
          <div className="portrait-frame">
            <PortfolioImage className="portrait-image" src={profile.profileImageUrl || DEFAULT_PROFILE_IMAGE}
              alt={`${profile.fullName} speaking at a conference`} fill preload sizes="(max-width: 760px) 90vw, 460px" />
          </div>
          {profile.profileImageUrl === DEFAULT_PROFILE_IMAGE && (
            <figcaption><span>BRAINCON 2026</span> Singapore, March 2026</figcaption>
          )}
        </figure>
      </section>
      {data.featuredPublications.length > 0 && (
        <section className="selected">
          <header>
            <h2>Selected publications</h2>
            <Link href="/research">View all publications <span aria-hidden="true">→</span></Link>
          </header>
          {data.featuredPublications.slice(0, 3).map((pub) => (
            <Link key={pub.id} className="paper-row" href={safeHref(pub.url, "/research")}>
              <span className="paper-year">{pub.year}</span>
              <span>{pub.citation}</span>
              <span aria-hidden="true">{pub.url ? "↗" : "→"}</span>
            </Link>
          ))}
        </section>
      )}
      <AboutReveal eyebrow="About Dr. Neha Sharma" paragraphs={aboutItems.map((item) => item.body)}
        linksLabel="Verified profiles" links={linkItems.map((item) => ({ label: item.title, href: item.linkUrl }))} />
      <section className="home-work">
        <h2 className="section-label">Selected contributions</h2>
        <div className="work-grid">
          {contributions.map((b) => (
            <Link className={`work-card ${b.accent}`} href={safeHref(b.linkUrl, "/")} key={b.id}>
              <span className="card-arrow" aria-hidden="true">↗</span>
              <span className="card-kicker">{b.kicker}</span>
              <h2><span>{b.title}</span></h2>
              <p>{b.body}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mantra">
        <p className="eyebrow">{texts.mantra_eyebrow}</p>
        <h2 className="quote-title"><span>{texts.mantra_a}</span>{" "}<em>{texts.mantra_em}</em></h2>
      </section>
    </>
  );
}
