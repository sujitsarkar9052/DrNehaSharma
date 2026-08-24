import Image from "next/image";
import Link from "next/link";

import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";
import { bibliography } from "@/components/research-data";

const featuredPublications = [
  ["Forthcoming edited volume · Springer · 2026", "Frugal, Strategic, Societal Scale and Agentic AI, Volume 1", "Edited with Seema Purohit, Mrityunjoy Panday and Rachna Sable. The volume explores artificial intelligence that is affordable, strategic, scalable and socially relevant, including the growing role of agentic systems.", true],
  ["Peer-reviewed research · 2025", "Impact of Generative Artificial Intelligence Systems on Higher Education in India: A Delphi Study", "A study examining expert perspectives on the opportunities, challenges and institutional implications of generative AI in Indian higher education. SN Computer Science 6, 910.", false, "https://doi.org/10.1007/s42979-025-04449-5"],
  ["Peer-reviewed research · 2025", "Enhancing Research Integrity Through Academic Libraries", "Research examining how academic libraries can strengthen responsible scholarly practices, credible knowledge access and institutional research integrity. Science & Technology Libraries, Taylor and Francis.", false, "https://doi.org/10.1080/0194262X.2025.2502407"],
  ["Edited proceedings", "Data Management, Analytics and Innovation", "Proceedings associated with ICDMAI, including the 2018 volume and publicly indexed editorial associations across later conference editions.", false, "https://doi.org/10.1007/978-981-97-3242-5"],
  ["Co-edited book", "World of Business with Data and Analytics", "Co-edited with Mandar Bhatavdekar, the book explores how data and analytics influence strategy, operations, decision-making and innovation.", false, "https://doi.org/10.1007/978-981-19-5689-8"],
] as const;

export function ResearchPage() {
  const totalCount = bibliography.reduce((sum, s) => sum + s.items.length, 0);

  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Research, publications & editorial work"
        title={<>From raw data to knowledge, decisions and <em>public value.</em></>}
        summary="Selected verified work includes research on generative AI in Indian higher education, research integrity, sustainability and edited volumes in analytics and emerging AI."
      />

      {/* Featured publications */}
      <section className="publication-grid" aria-label="Selected publications">
        {featuredPublications.map(([type, title, text, featured, url]) => (
          <article className={`publication-card${featured ? " featured" : ""}`} key={title as string}>
            <span className="publication-type">{type}</span>
            <h2>
              {url ? (
                <Link href={url as string} target="_blank" rel="noopener noreferrer" className="pub-title-link">
                  {title as string}
                </Link>
              ) : (
                title as string
              )}
            </h2>
            <p>{text as string}</p>
          </article>
        ))}
      </section>

      <FeatureRow
        className="research-feature-row"
        eyebrow="Research interests"
        title="Technology questions are also human questions."
        media={
          <div className="portrait-frame research-feature-image">
            <Image
              className="portrait-image"
              src="/Photos/4.JPG"
              alt="Research manuscripts and editorial work"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 56vw"
            />
          </div>
        }
        tags={["Responsible AI", "Generative AI", "Higher education", "Research integrity", "Open data", "Data products", "Network analytics", "Blockchain", "Sustainability", "Net-zero pathways"]}
      >
        <p>Her areas of work include artificial intelligence, machine learning, data science, analytics, open data, data products, network analytics, blockchain, sustainability, climate action, research integrity and academic–industry integration.</p>
      </FeatureRow>

      <StatementBand eyebrow="Research philosophy">
        <h2 className="section-title">Research should ask not only &ldquo;Can this be built?&rdquo; but also &ldquo;Who benefits, what changes and how responsibly can it be used?&rdquo;</h2>
      </StatementBand>

      {/* Full bibliography */}
      <section className="bib-root" aria-label="Full bibliography">
        <header className="bib-header">
          <p className="eyebrow">Complete bibliography</p>
          <h2 className="section-title">All publications, chapters, conference papers, patents and books.</h2>
          <p className="bib-count">{totalCount} entries across {bibliography.length} categories.</p>
        </header>

        {bibliography.map((section) => (
          <details key={section.label} className="bib-section" open={section.label === "Journal papers published" || section.label === "Books & edited volumes"}>
            <summary className="bib-summary">
              <span className="bib-section-label">{section.label}</span>
              <span className="bib-section-count">{section.items.length}</span>
            </summary>
            <ol className="bib-list">
              {section.items.map((entry, i) => (
                <li key={i} className="bib-entry">
                  <span className="bib-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="bib-body">
                    <p className="bib-text">{entry.text}</p>
                    <Link
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bib-link"
                      aria-label={`View publication: ${entry.text.substring(0, 60)}`}
                    >
                      {entry.url.includes("scholar.google.com") ? "Search →" : "View →"}
                    </Link>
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
