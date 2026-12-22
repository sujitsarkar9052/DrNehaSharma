import type { CSSProperties } from "react";

import { FeatureRow, StatementBand } from "@/components/portfolio-ui";
import { AddButton, CanvasImage, CanvasText, ItemControls } from "@/components/edit/lazy";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import { isSafeHexColor } from "@/lib/portfolio/validation";
import type { PageEditProps, PortfolioData } from "@/lib/portfolio/types";

export function AboutPage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { profile, texts, blocks } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const principles = blocks.principle ?? [];
  const memberships = blocks.membership ?? [];
  const affiliations = blocks.affiliation ?? [];
  const aboutCopy = blocks.about_copy ?? [];
  const educationTags = textToTags(texts.tags_education);

  return (
    <div className="page-inner">
      <section className="about-grid">
        <div>
          <p className="eyebrow">About {profile.fullName}</p>
          <h1 className="section-title">A career at the intersection of people, data and institutions.</h1>
        </div>
        <div className="mono-copy">
          {aboutCopy.slice(0, 3).map((b, idx) => (
            <p key={b.id} className={editMode ? "has-controls" : undefined}>
              <CanvasText editMode={editMode} as="span" value={b.body} multiline label="biography paragraph" target={{ kind: "block", id: b.id, section: "about_copy", field: "body" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
              {editMode && (
                <ItemControls
                  portfolioId={portfolioId!}
                  kind="block"
                  section="about_copy"
                  recordId={b.id}
                  isVisible={b.isVisible}
                  isFirst={idx === 0}
                  isLast={idx === aboutCopy.length - 1}
                  initialValues={{ body: b.body }}
                  modalTitle="Biography paragraph"
                />
              )}
            </p>
          ))}
          {editMode && (
            <AddButton portfolioId={portfolioId!} kind="block" section="about_copy" label="Biography paragraph" />
          )}
        </div>
        <div className="mono-copy">
          {aboutCopy.slice(3).map((b, idx) => {
            const fullIndex = idx + 3;
            return (
            <p key={b.id} className={editMode ? "has-controls" : undefined}>
              <CanvasText editMode={editMode} as="span" value={b.body} multiline label="biography paragraph" target={{ kind: "block", id: b.id, section: "about_copy", field: "body" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
              {editMode && (
                <ItemControls
                  portfolioId={portfolioId!}
                  kind="block"
                  section="about_copy"
                  recordId={b.id}
                  isVisible={b.isVisible}
                  isFirst={fullIndex === 0}
                  isLast={fullIndex === aboutCopy.length - 1}
                  initialValues={{ body: b.body }}
                  modalTitle="Biography paragraph"
                />
              )}
            </p>
            );
          })}
          <div className="signature-line" aria-hidden="true" />
        </div>
      </section>

      <StatementBand eyebrow="Personal mission">
        <h2 className="display-title">
          <CanvasText editMode={editMode} as="span" value={texts.mission_a} multiline label="mission statement" target={{ kind: "text", portfolioId: portfolioId!, textKey: "mission_a" }} />
          <CanvasText editMode={editMode} as="em" value={texts.mission_em} label="mission ending" target={{ kind: "text", portfolioId: portfolioId!, textKey: "mission_em" }} />
        </h2>
      </StatementBand>

      <FeatureRow
        eyebrow="Education & academic leadership"
        title="Learning that moves from knowledge to contribution."
        media={
          <div className="portrait-frame">
            <CanvasImage
              editMode={editMode}
              className="portrait-image"
              src={texts.image_about_education || SITE_IMAGES.image_about_education.defaultSrc}
              alt={SITE_IMAGES.image_about_education.defaultAlt}
              label={SITE_IMAGES.image_about_education.label}
              buttonLabel="Change photo"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
              target={{
                kind: "site",
                portfolioId: portfolioId!,
                imageKey: "image_about_education",
                defaultSrc: SITE_IMAGES.image_about_education.defaultSrc,
              }}
            />
          </div>
        }
        tags={educationTags}
        tagsEdit={{
          editMode,
          portfolioId,
          textKey: "tags_education",
          addLabel: "Add credential",
        }}
      >
        <CanvasText editMode={editMode} as="p" value={texts.education_body} multiline label="education copy" target={{ kind: "text", portfolioId: portfolioId!, textKey: "education_body" }} />
      </FeatureRow>

      <section className="principles-grid" aria-label="Guiding principles">
        {principles.map((b, index) => (
          <article className={`principle${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
            <span className="number">{String(index + 1).padStart(2, "0")}</span>
            <h2>
              <CanvasText editMode={editMode} as="span" value={b.title} label="principle title" target={{ kind: "block", id: b.id, section: "principle", field: "title" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
            </h2>
            <CanvasText editMode={editMode} as="p" value={b.body} multiline label="principle text" target={{ kind: "block", id: b.id, section: "principle", field: "body" }} />
            {editMode && (
              <ItemControls
                portfolioId={portfolioId!}
                kind="block"
                section="principle"
                recordId={b.id}
                isVisible={b.isVisible}
                isFirst={index === 0}
                isLast={index === principles.length - 1}
                initialValues={{ title: b.title, body: b.body }}
                modalTitle={`Principle — ${b.title}`}
              />
            )}
          </article>
        ))}
      </section>
      {editMode && (
        <AddButton portfolioId={portfolioId!} kind="block" section="principle" label="Principle" />
      )}

      <FeatureRow
        reverse
        eyebrow="Professional memberships"
        title="Community belongs at the centre of professional life."
        media={
          <div className="portrait-frame">
            <CanvasImage
              editMode={editMode}
              className="portrait-image"
              src={texts.image_about_memberships || SITE_IMAGES.image_about_memberships.defaultSrc}
              alt={SITE_IMAGES.image_about_memberships.defaultAlt}
              label={SITE_IMAGES.image_about_memberships.label}
              buttonLabel="Change photo"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
              target={{
                kind: "site",
                portfolioId: portfolioId!,
                imageKey: "image_about_memberships",
                defaultSrc: SITE_IMAGES.image_about_memberships.defaultSrc,
              }}
            />
          </div>
        }
        tags={memberships.map((m) => m.title)}
      >
        <dl className="membership-list">
          {memberships.map((b, index) => (
            <div className={`membership-item${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
              <dt><CanvasText editMode={editMode} as="span" value={b.title} label="abbreviation" target={{ kind: "block", id: b.id, section: "membership", field: "title" }} /></dt>
              <dd>
                <CanvasText editMode={editMode} as="span" value={b.body} multiline label="membership detail" target={{ kind: "block", id: b.id, section: "membership", field: "body" }} />
                {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
              </dd>
              {editMode && (
                <ItemControls
                  portfolioId={portfolioId!}
                  kind="block"
                  section="membership"
                  recordId={b.id}
                  isVisible={b.isVisible}
                  isFirst={index === 0}
                  isLast={index === memberships.length - 1}
                  initialValues={{ title: b.title, body: b.body }}
                  modalTitle={`Membership — ${b.title}`}
                />
              )}
            </div>
          ))}
        </dl>
        {editMode && (
          <AddButton portfolioId={portfolioId!} kind="block" section="membership" label="Membership" />
        )}
      </FeatureRow>

      <section aria-label="Institution and association affiliations">
        <p className="eyebrow" style={{ marginBottom: "32px" }}>Institution &amp; association affiliations</p>
        <div className="affiliation-grid">
          {affiliations.map((b, index) => (
            <article
              className={`affiliation-card${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`}
              key={b.id}
              style={{ "--aff-accent": isSafeHexColor(b.accent) && b.accent ? b.accent : undefined } as CSSProperties}
            >
              <div className="affiliation-logo">
                <CanvasImage
                  editMode={editMode}
                  src={b.imageUrl}
                  alt={`${b.title} logo`}
                  label={`${b.title} logo`}
                  buttonLabel="Change logo"
                  width={200}
                  height={80}
                  placeholderText="Add logo"
                  target={{ kind: "block", portfolioId: portfolioId!, id: b.id }}
                />
              </div>
              <p>
                <CanvasText editMode={editMode} as="span" value={b.title} label="affiliation name" target={{ kind: "block", id: b.id, section: "affiliation", field: "title" }} />
                {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
              </p>
              {editMode && (
                <ItemControls
                  portfolioId={portfolioId!}
                  kind="block"
                  section="affiliation"
                  recordId={b.id}
                  isVisible={b.isVisible}
                  isFirst={index === 0}
                  isLast={index === affiliations.length - 1}
                  initialValues={{ title: b.title, imageUrl: b.imageUrl, accent: b.accent }}
                  modalTitle={`Affiliation — ${b.title}`}
                />
              )}
            </article>
          ))}
        </div>
        {editMode && (
          <AddButton portfolioId={portfolioId!} kind="block" section="affiliation" label="Affiliation" />
        )}
      </section>
    </div>
  );
}
