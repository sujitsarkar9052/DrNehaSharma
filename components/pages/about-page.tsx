import type { CSSProperties } from "react";
import { FeatureRow, StatementBand } from "@/components/portfolio-ui";
import { PortfolioImage } from "@/components/portfolio-image";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import { isSafeHexColor } from "@/lib/portfolio/validation";
import type { PortfolioData } from "@/lib/portfolio/types";

// Replace the original placeholder graphics while preserving custom uploaded logos.
const officialLogos: Record<string, string> = {
  "/Logos/brain-logo.svg": "/Logos/brain-official.png",
  "/Logos/dhbw-heidenheim.svg": "/Logos/dhbw-heidenheim-official.png",
};

export function AboutPage({ data }: { data: PortfolioData }) {
  const { profile, texts, blocks } = data;
  const principles = blocks.principle ?? [];
  const memberships = blocks.membership ?? [];
  const affiliations = blocks.affiliation ?? [];
  const aboutCopy = blocks.about_copy ?? [];

  return (
    <div className="page-inner">
      <section className="about-grid">
        <div>
          <p className="eyebrow">About {profile.fullName}</p>
          <h1 className="section-title">A career at the intersection of people, data and institutions.</h1>
        </div>
        <div className="mono-copy">
          {aboutCopy.slice(0, 3).map((b) => <p key={b.id}><span>{b.body}</span></p>)}
        </div>
        <div className="mono-copy">
          {aboutCopy.slice(3).map((b) => <p key={b.id}><span>{b.body}</span></p>)}
          <div className="signature-line" aria-hidden="true" />
        </div>
      </section>
      <StatementBand eyebrow="Personal mission">
        <h2 className="display-title"><span>{texts.mission_a}</span><em>{texts.mission_em}</em></h2>
      </StatementBand>
      <FeatureRow eyebrow="Education & academic leadership" title="Learning that moves from knowledge to contribution."
        media={<div className="portrait-frame"><PortfolioImage className="portrait-image"
          src={texts.image_about_education || SITE_IMAGES.image_about_education.defaultSrc}
          alt={SITE_IMAGES.image_about_education.defaultAlt} fill sizes="(max-width: 1000px) calc(100vw - 48px), 42vw" /></div>}
        tags={textToTags(texts.tags_education)}>
        <p>{texts.education_body}</p>
      </FeatureRow>
      <section className="principles-grid" aria-label="Guiding principles">
        {principles.map((b, index) => (
          <article className="principle" key={b.id}>
            <span className="number">{String(index + 1).padStart(2, "0")}</span>
            <h2><span>{b.title}</span></h2>
            <p>{b.body}</p>
          </article>
        ))}
      </section>
      <FeatureRow reverse eyebrow="Professional memberships" title="Community belongs at the centre of professional life."
        media={<div className="portrait-frame"><PortfolioImage className="portrait-image"
          src={texts.image_about_memberships || SITE_IMAGES.image_about_memberships.defaultSrc}
          alt={SITE_IMAGES.image_about_memberships.defaultAlt} fill sizes="(max-width: 1000px) calc(100vw - 48px), 42vw" /></div>}
        tags={memberships.map((m) => m.title)}>
        <dl className="membership-list">
          {memberships.map((b) => (
            <div className="membership-item" key={b.id}>
              <dt><span>{b.title}</span></dt><dd><span>{b.body}</span></dd>
            </div>
          ))}
        </dl>
      </FeatureRow>
      <section aria-label="Institution and association affiliations">
        <p className="eyebrow" style={{ marginBottom: "32px" }}>Institution &amp; association affiliations</p>
        <div className="affiliation-grid">
          {affiliations.map((b) => (
            <article className="affiliation-card" key={b.id}
              style={{ "--aff-accent": isSafeHexColor(b.accent) && b.accent ? b.accent : undefined } as CSSProperties}>
              <div className="affiliation-logo">
                <PortfolioImage src={officialLogos[b.imageUrl] ?? b.imageUrl} alt={`${b.title} logo`} width={200} height={80} placeholderText="No logo" />
              </div>
              <p><span>{b.title}</span></p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
