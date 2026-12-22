import Link from "next/link";

import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";
import { AddButton, CanvasImage, CanvasText, ItemControls } from "@/components/edit/lazy";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import { isSafeUrl, safeHref } from "@/lib/portfolio/validation";
import type { PageEditProps, PortfolioData, Publication } from "@/lib/portfolio/types";

function publicationValues(pub: Publication) {
  return {
    category: pub.category,
    citation: pub.citation,
    year: pub.year ?? "",
    url: pub.url,
    isFeatured: pub.isFeatured,
    featureKicker: pub.featureKicker,
    featureBlurb: pub.featureBlurb,
  };
}

export function ResearchPage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { texts, publications, featuredPublications } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const totalCount = publications.reduce((sum, s) => sum + s.items.length, 0);

  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Research, publications & editorial work"
        title={<>From raw data to knowledge, decisions and <em>public value.</em></>}
        summary={texts.research_summary}
        summaryEdit={{ editMode, portfolioId, textKey: "research_summary" }}
      />

      {/* Featured publications */}
      <section className="publication-grid" aria-label="Selected publications">
        {featuredPublications.map((pub, index) => (
          <article className={`publication-card${index === 0 ? " featured" : ""}${editMode ? " has-controls" : ""}${editMode && !pub.isVisible ? " is-hidden-record" : ""}`} key={pub.id}>
            <CanvasText editMode={editMode} as="span" className="publication-type" value={pub.featureKicker} label="featured kicker" target={{ kind: "publication", id: pub.id, field: "featureKicker" }} />
            <h2>
              {!editMode && pub.url && isSafeUrl(pub.url) ? (
                <Link href={safeHref(pub.url)} target="_blank" rel="noopener noreferrer" className="pub-title-link">
                  {pub.citation}
                </Link>
              ) : (
                <CanvasText editMode={editMode} as="span" value={pub.citation} multiline label="featured title" target={{ kind: "publication", id: pub.id, field: "citation" }} />
              )}
              {editMode && !pub.isVisible && <span className="is-hidden-badge">Hidden</span>}
            </h2>
            <CanvasText editMode={editMode} as="p" value={pub.featureBlurb} multiline label="featured blurb" target={{ kind: "publication", id: pub.id, field: "featureBlurb" }} />
            {editMode && (
              <ItemControls
                portfolioId={portfolioId!}
                kind="publication"
                recordId={pub.id}
                isVisible={pub.isVisible}
                isFirst={index === 0}
                isLast={index === featuredPublications.length - 1}
                initialValues={publicationValues(pub)}
                modalTitle="Featured publication"
              />
            )}
          </article>
        ))}
      </section>
      {editMode && (
        <AddButton
          portfolioId={portfolioId!}
          kind="publication"
          label="Featured publication"
          preset={{ category: "Featured", isFeatured: true }}
        />
      )}

      <FeatureRow
        className="research-feature-row"
        eyebrow="Research interests"
        title="Technology questions are also human questions."
        media={
          <div className="portrait-frame research-feature-image">
            <CanvasImage
              editMode={editMode}
              className="portrait-image"
              src={texts.image_research_interests || SITE_IMAGES.image_research_interests.defaultSrc}
              alt={SITE_IMAGES.image_research_interests.defaultAlt}
              label={SITE_IMAGES.image_research_interests.label}
              buttonLabel="Change photo"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 56vw"
              target={{
                kind: "site",
                portfolioId: portfolioId!,
                imageKey: "image_research_interests",
                defaultSrc: SITE_IMAGES.image_research_interests.defaultSrc,
              }}
            />
          </div>
        }
        tags={textToTags(texts.tags_interests)}
        tagsEdit={{
          editMode,
          portfolioId,
          textKey: "tags_interests",
          addLabel: "Add interest",
        }}
      >
        <CanvasText editMode={editMode} as="p" value={texts.interests_body} multiline label="research interests" target={{ kind: "text", portfolioId: portfolioId!, textKey: "interests_body" }} />
      </FeatureRow>

      <StatementBand eyebrow="Research philosophy">
        <h2 className="section-title">
          <CanvasText editMode={editMode} as="span" value={texts.philosophy_quote} multiline label="research philosophy" target={{ kind: "text", portfolioId: portfolioId!, textKey: "philosophy_quote" }} />
        </h2>
      </StatementBand>

      {/* Full bibliography */}
      <section className="bib-root" aria-label="Full bibliography">
        <header className="bib-header">
          <p className="eyebrow">Complete bibliography</p>
          <h2 className="section-title">All publications, chapters, conference papers, patents and books.</h2>
          <p className="bib-count">{totalCount} entries across {publications.length} categories.</p>
        </header>

        {publications.map((section) => (
          <details key={section.category} className="bib-section" open={section.category === "Journal papers published" || section.category === "Books & edited volumes"}>
            <summary className="bib-summary">
              <span className="bib-section-label">{section.category}</span>
              <span className="bib-section-count">{section.items.length}</span>
            </summary>
            <ol className="bib-list">
              {section.items.map((entry, i) => (
                <li key={entry.id} className={`bib-entry${editMode ? " has-controls" : ""}${editMode && !entry.isVisible ? " is-hidden-record" : ""}`}>
                  <span className="bib-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="bib-body">
                    <p className="bib-text">
                      <CanvasText editMode={editMode} as="span" value={entry.citation} multiline label="citation" target={{ kind: "publication", id: entry.id, field: "citation" }} />
                      {editMode && !entry.isVisible && <span className="is-hidden-badge">Hidden</span>}
                    </p>
                    {entry.url && isSafeUrl(entry.url) && (
                      <Link
                        href={safeHref(entry.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bib-link"
                        aria-label={`View publication: ${entry.citation.substring(0, 60)}`}
                      >
                        {entry.url.includes("scholar.google.com") ? "Search →" : "View →"}
                      </Link>
                    )}
                  </div>
                  {editMode && (
                    <ItemControls
                      portfolioId={portfolioId!}
                      kind="publication"
                      recordId={entry.id}
                      isVisible={entry.isVisible}
                      isFirst={i === 0}
                      isLast={i === section.items.length - 1}
                      initialValues={publicationValues(entry)}
                      modalTitle="Publication"
                    />
                  )}
                </li>
              ))}
            </ol>
            {editMode && (
              <div style={{ paddingBottom: 20 }}>
                <AddButton
                  portfolioId={portfolioId!}
                  kind="publication"
                  label={`Publication in ${section.category}`}
                  preset={{ category: section.category }}
                />
              </div>
            )}
          </details>
        ))}
      </section>
    </div>
  );
}
