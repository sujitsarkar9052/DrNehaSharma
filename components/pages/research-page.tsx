import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";

const publications = [
  ["Forthcoming edited volume · Springer · 2026", "Frugal, Strategic, Societal Scale and Agentic AI, Volume 1", "Edited with Seema Purohit, Mrityunjoy Panday and Rachna Sable. The volume explores artificial intelligence that is affordable, strategic, scalable and socially relevant, including the growing role of agentic systems.", true],
  ["Peer-reviewed research · 2025", "Impact of Generative Artificial Intelligence Systems on Higher Education in India: A Delphi Study", "A study examining expert perspectives on the opportunities, challenges and institutional implications of generative AI in Indian higher education."],
  ["Peer-reviewed research · 2025", "Enhancing Research Integrity Through Academic Libraries", "Research examining how academic libraries can strengthen responsible scholarly practices, credible knowledge access and institutional research integrity."],
  ["Edited proceedings", "Data Management, Analytics and Innovation", "Proceedings associated with ICDMAI, including the 2018 volume and publicly indexed editorial associations across later conference editions."],
  ["Co-edited book", "World of Business with Data and Analytics", "Co-edited with Mandar Bhatavdekar, the book explores how data and analytics influence strategy, operations, decision-making and innovation."],
] as const;

export function ResearchPage() {
  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Research, publications & editorial work"
        title={<>From raw data to knowledge, decisions and <em>public value.</em></>}
        summary="Selected verified work includes research on generative AI in Indian higher education, research integrity, sustainability and edited volumes in analytics and emerging AI."
      />
      <section className="publication-grid" aria-label="Selected publications">
        {publications.map(([type, title, text, featured]) => (
          <article className={`publication-card${featured ? " featured" : ""}`} key={title}>
            <span className="publication-type">{type}</span><h2>{title}</h2><p>{text}</p>
          </article>
        ))}
      </section>
      <FeatureRow
        eyebrow="Research interests"
        title="Technology questions are also human questions."
        placeholder="Image placeholder · manuscripts, data visualisation or editorial review"
        tags={["Responsible AI", "Generative AI", "Higher education", "Research integrity", "Open data", "Data products", "Network analytics", "Blockchain", "Sustainability", "Net-zero pathways"]}
      >
        <p>Her areas of work include artificial intelligence, machine learning, data science, analytics, open data, data products, network analytics, blockchain, sustainability, climate action, research integrity and academic–industry integration.</p>
      </FeatureRow>
      <StatementBand eyebrow="Research philosophy">
        <h2 className="section-title">Research should ask not only “Can this be built?” but also “Who benefits, what changes and how responsibly can it be used?”</h2>
      </StatementBand>
    </div>
  );
}
