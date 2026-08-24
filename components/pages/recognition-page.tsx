import Image from "next/image";

import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";

const awards = [
  ["2023", "Women Scientist of the Year 2023", "Felicitation by Shri Mahalakshmi Mandir Trust, Pune, recognising outstanding contribution to science and technology."],
  ["2023", "Golden Book Awards", "Recognised for the book “Towards Net-Zero Targets: Usage of Data Science for Long-Term Sustainability Pathways” by Wings Publication International."],
  ["2022", "IEEE R10 Outstanding Volunteer Award", "Awarded by IEEE Region 10 for exceptional volunteer contributions to the professional community."],
  ["2021–2022", "GHR Award for Volunteering & Special Efforts", "Recognised for volunteering and special efforts at the IEEE Pune Section."],
  ["2021", "Research Excellence in Industry Category", "IEI BLC-FCRIT Excellence Award by Fr. C. Rodrigues Institute of Technology, Vashi, during ICNTE 2021."],
  ["2019", "SAS Best Women Entrepreneurship Award", "Awarded by Scholar Academic and Scientific Society on 9th June 2019."],
  ["2018", "Indo Global Excellence Award", "For contribution in the field of Data Mining and Analytics by Indo Global Chamber of Commerce, Industries and Agriculture (IGCCIA), 22nd February 2018."],
  ["2017–2018", "Best Paper Presenter Award", "At the Annual National Convention of the Computer Society of India: CSI-2017, held in Kolkata, January 2018."],
  ["2016–2017", "Best PhD Thesis Award", "At the 51st Annual Convention of the Computer Society of India: CSI-2016, Coimbatore, January 2017."],
  ["2014–2015", "Best Paper Presenter Award", "At the 50th Golden Jubilee Annual Convention of the Computer Society of India: CSI-2015, Delhi, December 2015."],
  ["2013–2014", "Best Accredited CSI Student Branch Award", "Awarded by the Computer Society of India for the year 2013–2014."],
  ["2013–2014", "Longest Continuous Student Branch Counselor Award", "Awarded by the Computer Society of India for continuous service as student branch counselor."],
  ["2014", "Best College Award", "Awarded by the University of Pune in 2014."],
  ["2013", "Most Promising Institute for Computer Application", "With Excellent Industry Interface & Infrastructure in Central India, awarded by TIME RESEARCH in 2013."],
  ["Certification", "Dell Certification – Associate", "Data Science and Big Data Analytics v2 Exam."],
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
        {awards.map(([kicker, title, text], index) => (
          <article className="award-card" key={`${kicker}-${title}-${index}`}>
            <span className="card-kicker">{kicker}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
      <FeatureRow
        eyebrow="Professional designations"
        title="Service is an essential part of professional excellence."
        media={
          <div className="portrait-frame">
            <Image
              className="portrait-image"
              src="/Photos/IMG_4061.JPG"
              alt="Dr. Neha Sharma at a professional recognition event"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
            />
          </div>
        }
        tags={["ACM Distinguished Speaker", "Senior IEEE Member", "Fellow · FSASS", "President · BRAIN Foundation", "Founder Secretary · S4DS", "Managing Editor · Transactions in AI & NextGen", "General Chair · BRAINCON 2026 & 2027", "Secretary · IEEE Pune Section 2021–2022", "Life Member · IWSA", "Life Member · CSI"]}
      />
      <StatementBand eyebrow="A perspective on leadership">
        <h2 className="section-title">Leadership is measured by the people, institutions and opportunities we help build.</h2>
      </StatementBand>
    </div>
  );
}
