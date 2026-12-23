import { FeatureRow, PageHeading } from "@/components/portfolio-ui";
import { PortfolioImage } from "@/components/portfolio-image";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { ieeePositions } from "@/lib/portfolio/ieee-positions";
import type { PortfolioData } from "@/lib/portfolio/types";

export function LeadershipPage({ data }: { data: PortfolioData }) {
  const { texts, blocks } = data;
  return (
    <div className="page-inner">
      <PageHeading eyebrow="Leadership & institution building"
        title={<>Creating spaces where research, education and industry can <em>meet.</em></>}
        summary={texts.leadership_summary} />
      <section className="stats-grid" aria-label="Leadership highlights">
        {(blocks.stat ?? []).map((b) => (
          <article className="stat-card" key={b.id}>
            <strong className="stat-value"><span>{b.title}</span></strong>
            <p className="stat-label"><span>{b.body}</span></p>
          </article>
        ))}
      </section>
      <section className="story-list">
        {(blocks.leadership_role ?? []).map((b) => (
          <article className="story-row" key={b.id}>
            <h2><span>{b.title}</span></h2>
            <p>{b.body}</p>
            <p className="story-meta">{b.tags.map((item) => <span key={item}>{item}</span>)}</p>
          </article>
        ))}
      </section>
      <section className="ieee-positions" aria-labelledby="ieee-positions-title">
        <header className="ieee-positions-heading">
          <div>
            <p className="eyebrow">Professional service</p>
            <h2 id="ieee-positions-title">IEEE leadership <em>&amp; service.</em></h2>
          </div>
          <p>Positions held across IEEE organizational units, chapters and initiatives, presented in reverse chronological order.</p>
        </header>
        <div className="ieee-positions-list">
          {ieeePositions.map(({ years, leadership, memberships }) => (
            <article className="ieee-position" key={years}>
              <h3 className="ieee-position-year">{years}</h3>
              <div className="ieee-position-detail">
                {leadership.length > 0 && (
                  <ul>{leadership.map((role) => <li key={role}>{role}</li>)}</ul>
                )}
                {memberships && <p><strong>Member:</strong> {memberships}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
      <FeatureRow reverse eyebrow="Conference ecosystems"
        title="A conference should create relationships that continue after the event."
        media={<div className="portrait-frame"><PortfolioImage className="portrait-image"
          src={texts.image_leadership_conference || SITE_IMAGES.image_leadership_conference.defaultSrc}
          alt={SITE_IMAGES.image_leadership_conference.defaultAlt} fill sizes="(max-width: 1000px) calc(100vw - 48px), 42vw" /></div>}>
        <p>{texts.conference_body_a}</p><p>{texts.conference_body_b}</p>
      </FeatureRow>
      <section aria-label="Advisory and board roles">
        <p className="eyebrow" style={{ marginBottom: "32px" }}>Advisory &amp; board roles</p>
        <div className="story-list">
          {(blocks.advisory_role ?? []).map((b) => (
            <article className="story-row" key={b.id} style={{ gridTemplateColumns: "1fr 1fr" }}>
              <h2 style={{ fontSize: "clamp(15px, 1.4vw, 18px)", fontFamily: "var(--sans)", fontWeight: 600 }}><span>{b.title}</span></h2>
              <p style={{ color: "var(--muted)", fontSize: "14px" }}>{b.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
