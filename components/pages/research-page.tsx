import Link from "next/link";
import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";
import { PortfolioImage } from "@/components/portfolio-image";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import { isSafeUrl, safeHref } from "@/lib/portfolio/validation";
import type { PortfolioData } from "@/lib/portfolio/types";

export function ResearchPage({ data }: { data: PortfolioData }) {
  const { texts, publications, featuredPublications } = data;
  const totalCount = publications.reduce((sum, section) => sum + section.items.length, 0);
  return (
    <div className="page-inner">
      <PageHeading eyebrow="Research, publications & editorial work"
        title={<>From raw data to knowledge, decisions and <em>public value.</em></>}
        summary={texts.research_summary} />
      <section className="publication-grid" aria-label="Selected publications">
        {featuredPublications.map((pub, index) => (
          <article className={`publication-card${index === 0 ? " featured" : ""}`} key={pub.id}>
            <span className="publication-type">{pub.featureKicker}</span>
            <h2>
              {pub.url && isSafeUrl(pub.url) ? (
                <Link href={safeHref(pub.url)} target="_blank" rel="noopener noreferrer" className="pub-title-link">{pub.citation}</Link>
              ) : <span>{pub.citation}</span>}
            </h2>
            <p>{pub.featureBlurb}</p>
          </article>
        ))}
      </section>
      <FeatureRow className="research-feature-row" eyebrow="Research interests"
        title="Technology questions are also human questions."
        media={<div className="portrait-frame research-feature-image"><PortfolioImage className="portrait-image"
          src={texts.image_research_interests || SITE_IMAGES.image_research_interests.defaultSrc}
          alt={SITE_IMAGES.image_research_interests.defaultAlt} fill sizes="(max-width: 1000px) calc(100vw - 48px), 56vw" /></div>}
        tags={textToTags(texts.tags_interests)}>
        <p>{texts.interests_body}</p>
      </FeatureRow>
      <StatementBand eyebrow="Research philosophy">
        <h2 className="section-title"><span>{texts.philosophy_quote}</span></h2>
      </StatementBand>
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
                <li key={entry.id} className="bib-entry">
                  <span className="bib-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="bib-body">
                    <p className="bib-text"><span>{entry.citation}</span></p>
                    {entry.url && isSafeUrl(entry.url) && (
                      <Link href={safeHref(entry.url)} target="_blank" rel="noopener noreferrer" className="bib-link"
                        aria-label={`View publication: ${entry.citation.substring(0, 60)}`}>
                        {entry.url.includes("scholar.google.com") ? "Search →" : "View →"}
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </section>
    </div>
  );
}
