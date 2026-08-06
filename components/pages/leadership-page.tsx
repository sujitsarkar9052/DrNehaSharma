import { FeatureRow, PageHeading } from "@/components/portfolio-ui";

const stats = [
  ["25+", "Years across industry, academia, research and professional leadership."],
  ["5", "Documented ACM Distinguished Speaker lecture themes."],
  ["2", "Consecutive years as Secretary of IEEE Pune Section."],
  ["Global", "Engagement through conferences, lectures and professional communities."],
] as const;

const leadershipRoles = [
  ["BRAIN Foundation", "As President of BRAIN Foundation, Dr. Sharma is publicly associated with initiatives in responsible, frugal, sovereign, inclusive and societally useful artificial intelligence. She is also listed as General Chair for BRAINCON 2026 and BRAINCON 2027.", "President|General Chair · BRAINCON|AI & NextGen ecosystem"],
  ["Society for Data Science", "As Founder Secretary of the Society for Data Science, she has helped build a professional platform for data-science research, education, innovation and collaboration. The Society is closely associated with the ICDMAI conference series.", "Founder Secretary|Community development|ICDMAI ecosystem"],
  ["IEEE", "Dr. Sharma is a Senior IEEE Member. She served as Secretary of IEEE Pune Section in 2021 and 2022 and was publicly identified as Immediate Past Secretary in 2023. Additional references connect her with IEEE education, joint technical chapter and humanitarian activities.", "Senior Member|Secretary · 2021–2022|Professional service"],
  ["ACM", "As an ACM Distinguished Speaker, she delivers accessible lectures on data science, data products, network analytics, blockchain and open data for sustainable communities.", "Distinguished Speaker|Technical communication|International audiences"],
  ["Transactions in AI & NextGen", "As Managing Editor of BRAIN Foundation’s peer-reviewed journal, she contributes to research quality, editorial development and opportunities for emerging scholars working in artificial intelligence and next-generation technologies.", "Managing Editor|Peer-reviewed research|Emerging technologies"],
] as const;

export function LeadershipPage() {
  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Leadership & institution building"
        title={<>Creating spaces where research, education and industry can <em>meet.</em></>}
        summary="Her leadership work has focused on professional communities, conferences, peer-reviewed publishing, technical education and responsible AI initiatives."
      />

      <section className="stats-grid" aria-label="Leadership highlights">
        {stats.map(([value, label]) => <article className="stat-card" key={value}><strong className="stat-value">{value}</strong><p className="stat-label">{label}</p></article>)}
      </section>

      <section className="story-list">
        {leadershipRoles.map(([title, text, meta]) => (
          <article className="story-row" key={title}>
            <h2>{title}</h2><p>{text}</p><p className="story-meta">{meta.split("|").map((item) => <span key={item}>{item}</span>)}</p>
          </article>
        ))}
      </section>

      <FeatureRow
        reverse
        eyebrow="Conference ecosystems"
        title="A conference should create relationships that continue after the event."
        placeholder="Image placeholder · international conference or panel discussion"
      >
        <p>Dr. Sharma is credited with conceptualising ICDMAI, the flagship conference associated with the Society for Data Science. Her documented roles include Organising Chair for ICDMAI 2018 and Technical Programme Chair for ICDMAI 2023.</p>
        <p>She served in the leadership of BRAINCON 2026, held from 20–22 March 2026 at S P Jain School of Global Management, Singapore, and is listed as General Chair for BRAINCON 2027.</p>
      </FeatureRow>
    </div>
  );
}
