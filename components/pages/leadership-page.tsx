import { FeatureRow, PageHeading } from "@/components/portfolio-ui";
import { AddButton, CanvasImage, CanvasText, ItemControls } from "@/components/edit/lazy";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import type { PageEditProps, PortfolioData } from "@/lib/portfolio/types";

export function LeadershipPage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { texts, blocks } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const stats = blocks.stat ?? [];
  const leadershipRoles = blocks.leadership_role ?? [];
  const advisoryRoles = blocks.advisory_role ?? [];

  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Leadership & institution building"
        title={<>Creating spaces where research, education and industry can <em>meet.</em></>}
        summary={texts.leadership_summary}
        summaryEdit={{ editMode, portfolioId, textKey: "leadership_summary" }}
      />

      <section className="stats-grid" aria-label="Leadership highlights">
        {stats.map((b, index) => (
          <article className={`stat-card${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
            <strong className="stat-value">
              <CanvasText editMode={editMode} as="span" value={b.title} label="highlight value" target={{ kind: "block", id: b.id, section: "stat", field: "title" }} />
            </strong>
            <p className="stat-label">
              <CanvasText editMode={editMode} as="span" value={b.body} label="highlight label" target={{ kind: "block", id: b.id, section: "stat", field: "body" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
            </p>
            {editMode && (
              <ItemControls
                portfolioId={portfolioId!}
                kind="block"
                section="stat"
                recordId={b.id}
                isVisible={b.isVisible}
                isFirst={index === 0}
                isLast={index === stats.length - 1}
                initialValues={{ title: b.title, body: b.body }}
                modalTitle="Highlight"
              />
            )}
          </article>
        ))}
      </section>
      {editMode && (
        <AddButton portfolioId={portfolioId!} kind="block" section="stat" label="Highlight" />
      )}

      <section className="story-list">
        {leadershipRoles.map((b, index) => (
          <article className={`story-row${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
            <h2>
              <CanvasText editMode={editMode} as="span" value={b.title} label="role title" target={{ kind: "block", id: b.id, section: "leadership_role", field: "title" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
            </h2>
            <CanvasText editMode={editMode} as="p" value={b.body} multiline label="role description" target={{ kind: "block", id: b.id, section: "leadership_role", field: "body" }} />
            <p className="story-meta">
              {b.tags.map((item) => <span key={item}>{item}</span>)}
            </p>
            {editMode && (
              <ItemControls
                portfolioId={portfolioId!}
                kind="block"
                section="leadership_role"
                recordId={b.id}
                isVisible={b.isVisible}
                isFirst={index === 0}
                isLast={index === leadershipRoles.length - 1}
                initialValues={{ title: b.title, body: b.body, tags: b.tags }}
                modalTitle={`Leadership role — ${b.title}`}
              />
            )}
          </article>
        ))}
      </section>
      {editMode && (
        <AddButton portfolioId={portfolioId!} kind="block" section="leadership_role" label="Leadership role" />
      )}

      <FeatureRow
        reverse
        eyebrow="Conference ecosystems"
        title="A conference should create relationships that continue after the event."
        media={
          <div className="portrait-frame">
            <CanvasImage
              editMode={editMode}
              className="portrait-image"
              src={texts.image_leadership_conference || SITE_IMAGES.image_leadership_conference.defaultSrc}
              alt={SITE_IMAGES.image_leadership_conference.defaultAlt}
              label={SITE_IMAGES.image_leadership_conference.label}
              buttonLabel="Change photo"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
              target={{
                kind: "site",
                portfolioId: portfolioId!,
                imageKey: "image_leadership_conference",
                defaultSrc: SITE_IMAGES.image_leadership_conference.defaultSrc,
              }}
            />
          </div>
        }
      >
        <CanvasText editMode={editMode} as="p" value={texts.conference_body_a} multiline label="conference copy" target={{ kind: "text", portfolioId: portfolioId!, textKey: "conference_body_a" }} />
        <CanvasText editMode={editMode} as="p" value={texts.conference_body_b} multiline label="conference copy" target={{ kind: "text", portfolioId: portfolioId!, textKey: "conference_body_b" }} />
      </FeatureRow>

      <section aria-label="Advisory and board roles">
        <p className="eyebrow" style={{ marginBottom: "32px" }}>Advisory & board roles</p>
        <div className="story-list">
          {advisoryRoles.map((b, index) => (
            <article className={`story-row${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id} style={{ gridTemplateColumns: "1fr 1fr" }}>
              <h2 style={{ fontSize: "clamp(15px, 1.4vw, 18px)", fontFamily: "var(--sans)", fontWeight: 600 }}>
                <CanvasText editMode={editMode} as="span" value={b.title} label="institution" target={{ kind: "block", id: b.id, section: "advisory_role", field: "title" }} />
                {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
              </h2>
              <CanvasText editMode={editMode} as="p" style={{ color: "var(--muted)", fontSize: "14px" }} value={b.body} label="role" target={{ kind: "block", id: b.id, section: "advisory_role", field: "body" }} />
              {editMode && (
                <ItemControls
                  portfolioId={portfolioId!}
                  kind="block"
                  section="advisory_role"
                  recordId={b.id}
                  isVisible={b.isVisible}
                  isFirst={index === 0}
                  isLast={index === advisoryRoles.length - 1}
                  initialValues={{ title: b.title, body: b.body }}
                  modalTitle={`Advisory role — ${b.title}`}
                />
              )}
            </article>
          ))}
        </div>
        {editMode && (
          <AddButton portfolioId={portfolioId!} kind="block" section="advisory_role" label="Advisory role" />
        )}
      </section>
    </div>
  );
}
