import Link from "next/link";
import { AboutReveal } from "@/components/about-reveal";
import { AddButton, CanvasImage, CanvasText, ItemControls } from "@/components/edit/lazy";
import { DEFAULT_PROFILE_IMAGE } from "@/lib/portfolio/edit-schema";
import { safeHref } from "@/lib/portfolio/validation";
import type { PageEditProps, PortfolioData } from "@/lib/portfolio/types";

export function HomePage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { profile, texts, blocks } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const aboutItems = (blocks.home_about_para ?? []).map((b) => ({
    id: b.id,
    body: b.body,
    isVisible: b.isVisible,
  }));
  const linkItems = (blocks.verified_link ?? []).map((b) => ({
    id: b.id,
    title: b.title,
    linkUrl: b.linkUrl,
    isVisible: b.isVisible,
  }));
  const contributions = blocks.contribution ?? [];

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <CanvasText editMode={editMode} as="p" className="eyebrow" value={texts.hero_eyebrow} label="hero eyebrow" target={{ kind: "text", portfolioId: portfolioId!, textKey: "hero_eyebrow" }} />
          <h1 className="hero-title">
            <CanvasText editMode={editMode} as="span" value={profile.fullName} label="full name" target={{ kind: "profile", portfolioId: portfolioId!, field: "fullName" }} />
          </h1>
          <p className="hero-role">
            <CanvasText editMode={editMode} as="span" value={texts.hero_title_a} label="hero title" target={{ kind: "text", portfolioId: portfolioId!, textKey: "hero_title_a" }} />{" "}
            <CanvasText editMode={editMode} as="span" className="highlight" value={texts.hero_title_highlight} label="hero highlighted words" target={{ kind: "text", portfolioId: portfolioId!, textKey: "hero_title_highlight" }} />{" "}
            <CanvasText editMode={editMode} as="span" value={texts.hero_title_b} label="hero title" target={{ kind: "text", portfolioId: portfolioId!, textKey: "hero_title_b" }} />{" "}
            <CanvasText editMode={editMode} as="em" value={texts.hero_title_em} label="hero closing words" target={{ kind: "text", portfolioId: portfolioId!, textKey: "hero_title_em" }} />
          </p>
          <CanvasText editMode={editMode} as="p" className="hero-intro" value={texts.hero_intro} multiline label="hero introduction" target={{ kind: "text", portfolioId: portfolioId!, textKey: "hero_intro" }} />
          <div className="hero-actions">
            <Link className="pill" href="/research">Explore research <span aria-hidden="true">→</span></Link>
            <Link className="pill-outline" href="/about">About me</Link>
          </div>
        </div>

        <figure className="hero-photo">
          <div className="portrait-frame">
            <CanvasImage
              editMode={editMode}
              className="portrait-image"
              src={profile.profileImageUrl || DEFAULT_PROFILE_IMAGE}
              alt={`${profile.fullName} speaking at a conference`}
              label="portrait photo"
              buttonLabel="Change portrait"
              fill
              preload
              sizes="(max-width: 760px) 90vw, 460px"
              target={{ kind: "profile", portfolioId: portfolioId!, defaultSrc: DEFAULT_PROFILE_IMAGE }}
            />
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

      <AboutReveal
        eyebrow="About Dr. Neha Sharma"
        paragraphs={aboutItems.map((i) => i.body)}
        linksLabel="Verified profiles"
        links={linkItems.map((l) => ({ label: l.title, href: l.linkUrl }))}
        items={aboutItems}
        linkItems={linkItems}
        editable={editable}
        portfolioId={portfolioId}
      />

      <section className="home-work">
        <h2 className="section-label">Selected contributions</h2>
        <div className="work-grid">
          {contributions.map((b, index) => {
            const className = `work-card ${b.accent}${editMode && !b.isVisible ? " is-hidden-record" : ""}${editMode ? " has-controls" : ""}`;
            const content = (
              <>
                <span className="card-arrow" aria-hidden="true">↗</span>
                <CanvasText editMode={editMode} as="span" className="card-kicker" value={b.kicker} label="card kicker" placeholder="Kicker" target={{ kind: "block", id: b.id, section: "contribution", field: "kicker" }} />
                <h2>
                  <CanvasText editMode={editMode} as="span" value={b.title} label="card title" target={{ kind: "block", id: b.id, section: "contribution", field: "title" }} />
                  {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
                </h2>
                <CanvasText editMode={editMode} as="p" value={b.body} multiline label="card text" target={{ kind: "block", id: b.id, section: "contribution", field: "body" }} />
                {editMode && (
                  <ItemControls
                    portfolioId={portfolioId!}
                    kind="block"
                    section="contribution"
                    recordId={b.id}
                    isVisible={b.isVisible}
                    isFirst={index === 0}
                    isLast={index === contributions.length - 1}
                    initialValues={{ kicker: b.kicker, title: b.title, body: b.body, linkUrl: b.linkUrl, accent: b.accent }}
                    modalTitle={`Contribution — ${b.title}`}
                  />
                )}
              </>
            );

            return editMode ? (
              <div className={className} key={b.id}>
                {content}
              </div>
            ) : (
              <Link className={className} href={safeHref(b.linkUrl, "/")} key={b.id}>
                {content}
              </Link>
            );
          })}
        </div>
        {editMode && (
          <AddButton portfolioId={portfolioId!} kind="block" section="contribution" label="Contribution card" />
        )}
      </section>

      <section className="mantra">
        <CanvasText editMode={editMode} as="p" className="eyebrow" value={texts.mantra_eyebrow} label="mantra eyebrow" target={{ kind: "text", portfolioId: portfolioId!, textKey: "mantra_eyebrow" }} />
        <h2 className="quote-title">
          <CanvasText editMode={editMode} as="span" value={texts.mantra_a} multiline label="mantra text" target={{ kind: "text", portfolioId: portfolioId!, textKey: "mantra_a" }} />
          {" "}<CanvasText editMode={editMode} as="em" value={texts.mantra_em} label="mantra ending" target={{ kind: "text", portfolioId: portfolioId!, textKey: "mantra_em" }} />
        </h2>
      </section>
    </>
  );
}
