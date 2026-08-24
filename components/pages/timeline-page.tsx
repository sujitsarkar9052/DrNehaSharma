import { PageHeading } from "@/components/portfolio-ui";

const milestones = [
  ["1999\u20132003", "Software Engineer · Tata Refractories", "Began professional career as a Software Engineer at Tata Refractories Ltd., Belpahar, Jharsuguda, Orissa.", "Industry start|Software development|Early career"],
  ["2003\u20132004", "Computer Trainer · Kendriya Vidyalaya", "Served as Computer Trainer at Kendriya Vidyalaya, INS Kalinga, Visakhapatnam, A.P.", "Education sector|Computer training|Naval community"],
  ["2004\u20132015", "Academic leadership · D.Y. Patil Institute", "Joined D.Y. Patil Institute of Master of Computer Application, Akurdi, Pune. Rose from Lecturer (2004) to HoD, Asst. Professor, Dy. Director and Associate Professor. Led NBA accreditation, started IEEE, ACM and CSI student chapters, and initiated the International Journal IJACM.", "Academic leadership|Institution building|Student mentoring"],
  ["2013", "PhD research project", "Awarded BCUD-sponsored research project \u201cUsing Data Mining Techniques for Early Detection and Prevention of Oral Cancer\u201d (Research Proposal Number 13MGM001123) by Savitribai Phule Pune University.", "Doctoral research|Data mining|Oral cancer"],
  ["2015", "PhD · IIT (ISM) Dhanbad", "Awarded PhD in Computer Science from the Indian Institute of Technology (Indian School of Mines), Dhanbad. Thesis: \u201cUsage of Data Mining Techniques for Early Detection and Prevention of Oral Cancer.\u201d", "Doctoral degree|IIT ISM Dhanbad|Data mining"],
  ["2015\u20132017", "Director · ZIBACAR", "Served as Director and Professor at Zeal Institute of Business Administration, Computer Application and Research (ZIBACAR), Pune.", "Institutional leadership|Higher education|Director role"],
  ["2017\u20132018", "Professor · IICMR", "Served as Professor at Adhyogik Tantra Shikshan Sanstha\u2019s Institute of Industrial and Computer Management and Research (IICMR), Pune.", "Academic faculty|Research|Management education"],
  ["2018", "Society for Data Science founded", "Established the Society for Data Science (S4DS) as Founder Secretary. Conceptualised and organised the first International Conference on Data Management, Analytics and Innovation (ICDMAI 2018), which attracted participants from 14 countries.", "S4DS founding|ICDMAI ecosystem|Community building"],
  ["2018", "Visiting Professor · DHBW Germany", "Appointed Visiting Professor at Duale Hochschule Baden-W\u00fcrttemberg Heidenheim (Baden-Wuerttemberg Cooperative State University), Germany \u2014 a role maintained continuously.", "International faculty|Germany|Data science teaching"],
  ["2019", "TCS Consultant", "Joined Tata Consultancy Services as Consultant. Contributed to Global Analyst Ranking studies (Everest, IDC, HFS) where TCS was ranked Market Leader in Data, Analytics and AI.", "TCS|Industry AI|Analytics consulting"],
  ["2019", "ICDMAI goes international", "Organised 3rd ICDMAI at Lincoln University College, Kuala Lumpur, Malaysia. Conference attracted participants from 20 countries, 12 industries and 31 international universities.", "ICDMAI Malaysia|International reach|Conference leadership"],
  ["2021", "ACM and IEEE leadership", "Featured through the ACM Distinguished Speaker programme. Served as Secretary of IEEE Pune Section (2021\u20132022). Organised 5th ICDMAI virtually with IIT-Guwahati and NIT-Durgapur as academic partners.", "ACM Distinguished Speaker|IEEE Pune Secretary|Conference"],
  ["2022", "Sustainability pathways & recognition", "Continued as Secretary of IEEE Pune Section. Profiled for work connecting data science with net-zero and sustainability pathways. Received IEEE R10 Outstanding Volunteer Award. Organised 6th ICDMAI with a paper from Naval Chief Admiral Hari Kumar.", "IEEE R10 Award|Sustainability|Net-zero pathways"],
  ["2023", "Conference leadership & awards", "Served as Technical Programme Chair for ICDMAI 2023 (held at DIAT, Pune, with DRDO and IBM as partners). Received Golden Book Awards and Women Scientist of the Year 2023 felicitation. Identified as Immediate Past Secretary of IEEE Pune Section.", "ICDMAI|Golden Book Awards|Women Scientist 2023"],
  ["2024", "ICDMAI 2024 & ecosystem growth", "Organised 8th ICDMAI at Vellore Institute of Technology, Vellore, with Springer and DRDO as partners. Continued community leadership through S4DS and the ICDMAI ecosystem.", "ICDMAI VIT|Community building|Springer partnership"],
  ["2025", "Research on AI and academic integrity", "Co-authored verified research on generative AI in Indian higher education (Delphi Study, SN Computer Science) and on the role of academic libraries in research integrity (Science & Technology Libraries, Taylor and Francis). Organised 9th ICDMAI at St. Xavier\u2019s College, Kolkata.", "Generative AI research|Research integrity|ICDMAI Kolkata"],
  ["2025", "BRAIN Foundation · Founder President", "Established BRAIN Foundation \u2014 Bharat Research in AI and NextGen Foundations \u2014 as Founder President. Launched the peer-reviewed journal Transactions in AI & NextGen as Managing Editor.", "BRAIN Foundation|Responsible AI|Publishing"],
  ["2026", "BRAINCON 2026 & Frugal AI volume", "Led BRAINCON 2026 at S P Jain School of Global Management, Singapore (20\u201322 March 2026), themed \u201cFrugal, Sovereign, Societal Scale AI and Agentic AI.\u201d Editing forthcoming Springer volume on Frugal, Strategic, Societal Scale and Agentic AI. Listed as General Chair for BRAINCON 2027.", "BRAINCON Singapore|Frugal AI|Springer volume"],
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
          <article className="timeline-row" key={year + title}>
            <strong className="timeline-year">{year}</strong>
            <div className="timeline-content">
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
              <p className="timeline-note">
                {notes.split("|").map((note) => <span key={note}>{note}</span>)}
              </p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
