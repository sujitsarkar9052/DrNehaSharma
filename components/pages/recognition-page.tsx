import Image from "next/image";

import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";
import { AddButton, CanvasText, ItemControls } from "@/components/edit/lazy";
import { textToTags } from "@/lib/portfolio/repository";
import type { PageEditProps, PortfolioData } from "@/lib/portfolio/types";

export function RecognitionPage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { profile, texts, blocks } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const awards = blocks.award ?? [];

  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Awards & professional recognition"
        title={<>Recognition shaped by research, service and <em>community.</em></>}
        summary={texts.recognition_summary}
        summaryEdit={{ editMode, portfolioId, textKey: "recognition_summary" }}
      />
      <section className="awards-grid" aria-label="Awards">
        {awards.map((b, index) => (
          <article className={`award-card${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
            <CanvasText editMode={editMode} as="span" className="card-kicker" value={b.kicker} label="year / label" target={{ kind: "block", id: b.id, section: "award", field: "kicker" }} />
            <h2>
              <CanvasText editMode={editMode} as="span" value={b.title} label="award title" target={{ kind: "block", id: b.id, section: "award", field: "title" }} />
              {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
            </h2>
            <CanvasText editMode={editMode} as="p" value={b.body} multiline label="award description" target={{ kind: "block", id: b.id, section: "award", field: "body" }} />
            {editMode && (
              <ItemControls
                portfolioId={portfolioId!}
                kind="block"
                section="award"
                recordId={b.id}
                isVisible={b.isVisible}
                isFirst={index === 0}
                isLast={index === awards.length - 1}
                initialValues={{ kicker: b.kicker, title: b.title, body: b.body }}
                modalTitle={`Award — ${b.title}`}
              />
            )}
          </article>
        ))}
      </section>
      {editMode && (
        <AddButton portfolioId={portfolioId!} kind="block" section="award" label="Award" />
      )}
      <FeatureRow
        eyebrow={
          <CanvasText
            editMode={editMode}
            as="p"
            className="eyebrow"
            value={texts.designations_eyebrow || "Professional designations"}
            label="designations eyebrow"
            target={{ kind: "text", portfolioId: portfolioId!, textKey: "designations_eyebrow" }}
          />
        }
        title={
          <CanvasText
            editMode={editMode}
            as="span"
            value={texts.designations_title || "Service is an essential part of professional excellence."}
            label="designations title"
            target={{ kind: "text", portfolioId: portfolioId!, textKey: "designations_title" }}
          />
        }
        media={
          <div className="portrait-frame">
            <Image
              className="portrait-image"
              src="/Photos/IMG_4061.JPG"
              alt={`${profile.fullName} at a professional recognition event`}
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
            />
          </div>
        }
        tags={textToTags(texts.tags_designations)}
        tagsEdit={{
          editMode,
          portfolioId,
          textKey: "tags_designations",
          addLabel: "Add designation",
        }}
      />
      <StatementBand eyebrow="A perspective on leadership">
        <h2 className="section-title">
          <CanvasText editMode={editMode} as="span" value={texts.perspective_quote} multiline label="perspective quote" target={{ kind: "text", portfolioId: portfolioId!, textKey: "perspective_quote" }} />
        </h2>
      </StatementBand>
    </div>
  );
}
