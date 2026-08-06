import { FeatureRow, StatementBand } from "@/components/portfolio-ui";

const principles = [
  ["Purpose", "Technology should address meaningful problems and create measurable institutional or societal value."],
  ["Participation", "Innovation grows through collaboration among researchers, educators, students, industries and communities."],
  ["Responsibility", "Artificial intelligence must be transparent, accountable, inclusive and mindful of human consequences."],
  ["Impact", "Research should travel from ideas and publications to useful implementation and sustainable outcomes."],
] as const;

export function AboutPage() {
  return (
    <div className="page-inner">
      <section className="about-grid">
        <div>
          <p className="eyebrow">About Dr. Neha Sharma</p>
          <h1 className="section-title">A career at the intersection of people, data and institutions.</h1>
        </div>
        <div className="mono-copy">
          <p>Dr. Neha Sharma is a Pune-based artificial intelligence and data-science professional associated with Tata Consultancy Services.</p>
          <p>Her professional journey spans more than 25 years across industry, academic leadership, research, student mentoring, data science and AI adoption.</p>
          <p>She holds a PhD in Computer Science from the Indian Institute of Technology (Indian School of Mines), Dhanbad.</p>
        </div>
        <div className="mono-copy">
          <p>She serves as President of BRAIN Foundation, Founder Secretary of the Society for Data Science, Managing Editor of <em>Transactions in AI & NextGen</em>, ACM Distinguished Speaker and Senior IEEE Member.</p>
          <p>Her work promotes ethical, inclusive, sovereign, frugal and human-centred AI, with attention to education, sustainability, public value and academic–industry collaboration.</p>
          <div className="signature-line" aria-hidden="true" />
        </div>
      </section>

      <StatementBand eyebrow="Personal mission">
        <h2 className="display-title">Advance artificial intelligence as a force for <em>inclusive and sustainable progress.</em></h2>
      </StatementBand>

      <FeatureRow
        eyebrow="Education & academic leadership"
        title="Learning that moves from knowledge to contribution."
        placeholder="Image placeholder · educator with students or research team"
        tags={["PhD · Computer Science", "IIT (ISM) Dhanbad", "Former Director · ZIBACAR", "Student mentoring"]}
      >
        <p>Dr. Sharma previously served as Director of Zeal Education Society’s Zeal Institute of Business Administration, Computer Application and Research, Pune. Her work has consistently connected technology education with institutional development and real-world needs.</p>
      </FeatureRow>

      <section className="principles-grid" aria-label="Guiding principles">
        {principles.map(([title, text], index) => (
          <article className="principle" key={title}>
            <span className="number">{String(index + 1).padStart(2, "0")}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
