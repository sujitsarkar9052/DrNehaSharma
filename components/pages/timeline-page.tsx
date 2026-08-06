import { PageHeading } from "@/components/portfolio-ui";

const milestones = [
  ["2017", "Academic leadership", "Documented as Director of ZIBACAR, Zeal Education Society, Pune.", "Postgraduate education|Institutional development|Technology & management programmes"],
  ["2018", "ICDMAI and S4DS", "Served as Organising Chair of ICDMAI 2018. Public metadata dates the Society for Data Science Founder Secretary role from this period.", "Conference design|Data-science community|Research collaboration"],
  ["2021", "ACM and IEEE leadership", "Featured through the ACM Distinguished Speaker programme and served as Secretary of IEEE Pune Section.", "Technical speaking|Professional service|Community leadership"],
  ["2022", "Sustainability pathways", "Continued as Secretary of IEEE Pune Section and was profiled for work connecting data science with net-zero and sustainability pathways.", "AI for sustainability|Open data|Net-zero pathways"],
  ["2023", "Conference and professional recognition", "Served as Technical Programme Chair for ICDMAI 2023, received Golden Book Awards recognition, and was identified as Immediate Past Secretary of IEEE Pune Section.", "ICDMAI|Golden Book Awards|IEEE Pune Section"],
  ["2024", "Continued ecosystem leadership", "Continued professional-community leadership through the Society for Data Science and ICDMAI.", "Community building|Conference ecosystem|Professional collaboration"],
  ["2025", "Research on AI and academic integrity", "Co-authored verified research on generative AI in Indian higher education and on the role of academic libraries in research integrity.", "Generative AI|Higher education|Research integrity"],
  ["2026", "BRAIN Foundation and global conference leadership", "Documented as President of BRAIN Foundation, Managing Editor of Transactions in AI & NextGen, General Chair for BRAINCON 2026 and 2027, and editor of a forthcoming Springer volume on frugal, strategic, societal-scale and agentic AI.", "BRAIN Foundation|BRAINCON|AI & NextGen publishing"],
] as const;

export function TimelinePage() {
  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Selected professional timeline"
        title={<>A journey of learning, service and <em>institution building.</em></>}
        summary="This timeline presents selected publicly documented milestones rather than a complete employment or publication chronology."
      />
      <section className="timeline" aria-label="Professional timeline">
        {milestones.map(([year, title, text, notes]) => (
          <article className="timeline-row" key={year}>
            <strong className="timeline-year">{year}</strong>
            <div className="timeline-content"><div><h2>{title}</h2><p>{text}</p></div><p className="timeline-note">{notes.split("|").map((note) => <span key={note}>{note}</span>)}</p></div>
          </article>
        ))}
      </section>
    </div>
  );
}
