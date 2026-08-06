import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";

const awards = [
  ["2023", "Golden Book Awards", "Recognised for “Towards Net-Zero Targets: Usage of Data Science for Long-Term Sustainability Pathways.”"],
  ["Research recognition", "Best PhD Thesis Award", "Public biographies credit Dr. Sharma with recognition for excellence in doctoral research."],
  ["Conference recognition", "Best Paper Presenter", "Credited in public biographies as Best Paper Presenter at a national-level international conference."],
] as const;

export function RecognitionPage() {
  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Awards & professional recognition"
        title={<>Recognition shaped by research, service and <em>community.</em></>}
        summary="Selected publicly documented honours and professional designations from ACM, IEEE, Springer biographies and conference materials."
      />
      <section className="awards-grid" aria-label="Awards">
        {awards.map(([kicker, title, text]) => <article className="award-card" key={title}><span className="card-kicker">{kicker}</span><h2>{title}</h2><p>{text}</p></article>)}
      </section>
      <FeatureRow
        eyebrow="Professional designations"
        title="Service is an essential part of professional excellence."
        placeholder="Image placeholder · award ceremony, certificate or professional portrait"
        tags={["ACM Distinguished Speaker", "Senior IEEE Member", "President · BRAIN Foundation", "Founder Secretary · S4DS", "Managing Editor", "General Chair · BRAINCON", "Former IEEE Pune Secretary"]}
      />
      <StatementBand eyebrow="A perspective on leadership">
        <h2 className="section-title">Leadership is measured by the people, institutions and opportunities we help build.</h2>
      </StatementBand>
    </div>
  );
}
