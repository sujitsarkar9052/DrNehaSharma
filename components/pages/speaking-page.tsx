import Link from "next/link";

import { FeatureRow, PageHeading } from "@/components/portfolio-ui";
import { AddButton, CanvasImage, CanvasText, ItemControls } from "@/components/edit/lazy";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import type { PageEditProps, PortfolioData } from "@/lib/portfolio/types";

export function SpeakingPage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { profile, texts, blocks } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const talks = blocks.talk ?? [];

  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Speaking & knowledge sharing"
        title={<>Complex ideas, explained with clarity and <em>context.</em></>}
        summary={texts.speaking_summary}
        summaryEdit={{ editMode, portfolioId, textKey: "speaking_summary" }}
      />
      <section className="talks-grid" aria-label="Selected talks">
        {talks.map((b, index) => (
          <article className={`talk-card${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
            <CanvasText editMode={editMode} as="span" className="card-kicker" value={b.kicker} label="talk kicker" placeholder="Kicker" target={{ kind: "block", id: b.id, section: "talk", field: "kicker" }} />
            <h2>
              <CanvasText editMode={editMode} as="span" value={b.title} label="talk title" target={{ kind: "block", id: b.id, section: "talk", field: "title" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
            </h2>
            <CanvasText editMode={editMode} as="p" value={b.body} multiline label="talk description" target={{ kind: "block", id: b.id, section: "talk", field: "body" }} />
            {editMode && (
              <ItemControls
                portfolioId={portfolioId!}
                kind="block"
                section="talk"
                recordId={b.id}
                isVisible={b.isVisible}
                isFirst={index === 0}
                isLast={index === talks.length - 1}
                initialValues={{ kicker: b.kicker, title: b.title, body: b.body }}
                modalTitle={`Talk — ${b.title}`}
              />
            )}
          </article>
        ))}
      </section>
      {editMode && (
        <AddButton portfolioId={portfolioId!} kind="block" section="talk" label="Talk" />
      )}
      <FeatureRow
        reverse
        eyebrow="International engagement"
        title="Knowledge travels further when it is shared generously."
        media={
          <div className="portrait-frame">
            <CanvasImage
              editMode={editMode}
              className="portrait-image"
              src={texts.image_speaking_engagement || SITE_IMAGES.image_speaking_engagement.defaultSrc}
              alt={`${profile.fullName} speaking at a keynote, lecture, or international webinar`}
              label={SITE_IMAGES.image_speaking_engagement.label}
              buttonLabel="Change photo"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
              target={{
                kind: "site",
                portfolioId: portfolioId!,
                imageKey: "image_speaking_engagement",
                defaultSrc: SITE_IMAGES.image_speaking_engagement.defaultSrc,
              }}
            />
          </div>
        }
        tags={textToTags(texts.tags_engagement)}
        tagsEdit={{
          editMode,
          portfolioId,
          textKey: "tags_engagement",
          addLabel: "Add topic",
        }}
      >
        <CanvasText editMode={editMode} as="p" value={texts.engagement_body} multiline label="engagement copy" target={{ kind: "text", portfolioId: portfolioId!, textKey: "engagement_body" }} />
        <Link className="pill-outline feature-action" href="/contact">Invite {profile.fullName}</Link>
      </FeatureRow>
    </div>
  );
}
