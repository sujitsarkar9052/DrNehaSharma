import Image from "next/image";

import { FeatureRow, PageHeading } from "@/components/portfolio-ui";

const stats = [
  ["25+", "Years across industry, academia, research and professional leadership."],
  ["9", "ICDMAI editions organised since 2017, growing from 8 countries to 20+."],
  ["2", "Consecutive years as Secretary of IEEE Pune Section (2021\u20132022)."],
  ["Global", "Engagement through conferences, lectures and professional communities across India, Germany, Malaysia, Czech Republic, Singapore and Oman."],
] as const;

const leadershipRoles = [
  [
    "BRAIN Foundation",
    "As Founder President of BRAIN Foundation (Bharat Research in AI and NextGen Foundations), Dr. Sharma leads initiatives in responsible, frugal, sovereign, inclusive and societally useful artificial intelligence. She is Managing Editor of the Foundation\u2019s peer-reviewed journal Transactions in AI & NextGen, and served as General Chair for BRAINCON 2026 (Singapore) and is listed as General Chair for BRAINCON 2027.",
    "Founder President|Managing Editor · Transactions in AI & NextGen|BRAINCON 2026 & 2027",
  ],
  [
    "Society for Data Science",
    "As Founder Secretary of the Society for Data Science (S4DS), she built a professional platform for data-science research, education, innovation and collaboration. The Society is the organising body behind the ICDMAI conference series, which has grown from a national event to one attracting participants from more than 20 countries and partnerships with IBM, Springer, IITs, NITs and defence institutions.",
    "Founder Secretary|ICDMAI ecosystem|Community development",
  ],
  [
    "IEEE",
    "Dr. Sharma is a Senior IEEE Member. She served as Secretary of IEEE Pune Section in 2021 and 2022, and was identified as Immediate Past Secretary in 2023. She has been active in the IEEE education, joint technical chapter and humanitarian activities, and received the IEEE R10 Outstanding Volunteer Award in 2022.",
    "Senior Member|Secretary 2021\u20132022|IEEE R10 Outstanding Volunteer 2022",
  ],
  [
    "ACM",
    "As an ACM Distinguished Speaker, she delivers accessible lectures on data science, data products, network analytics, blockchain and open data for sustainable communities. Her profile is publicly listed on the ACM Speaker Directory.",
    "Distinguished Speaker|Technical communication|International audiences",
  ],
  [
    "Transactions in AI & NextGen",
    "As Managing Editor of BRAIN Foundation\u2019s peer-reviewed journal, she contributes to research quality, editorial development and opportunities for emerging scholars working in artificial intelligence and next-generation technologies.",
    "Managing Editor|Peer-reviewed research|Emerging technologies",
  ],
  [
    "Bureau of Indian Standards (BIS)",
    "Member of the Data Panel for Software and Systems Engineering under LITD 14 (Bureau of Indian Standards), contributing to Indian Standard IS 18838:2024 \u2014 Information Technology: Adequacy of Organizational Data Governance and Management Practices.",
    "BIS LITD 14|IS 18838:2024|Data governance standards",
  ],
  [
    "IEEE SA P3493.1",
    "Member of the IEEE SA P3493.1 Working Group on Secure, Compliant, Coordinated, and Inclusive Healthcare Data Recycling.",
    "IEEE Standards Association|Healthcare data|Working group",
  ],
  [
    "NASSCOM",
    "Member of the NASSCOM team that evaluated Open Data at data.gov.in.",
    "NASSCOM|Open data|Government data initiative",
  ],
] as const;

const advisoryRoles = [
  ["Pimpri Chinchwad University, Pune", "Member of Advisory Board"],
  ["Symbiosis Skills and Professional University, Pune", "Member of Board of Studies \u2014 School of Data Science"],
  ["Nirma University, Ahmedabad", "Member of Research Advisory Committee"],
  ["Pimpri Chinchwad College of Engineering, Pune", "Industry Mentor \u2014 AI-ML Special Interest Group"],
  ["Delhi Entrepreneurship Skills University (DESU)", "Advisory Member"],
  ["MIT-World Peace University, Pune", "Academic Mentor \u2014 RISE Initiative, PG Program in Data Science"],
  ["Noida Institute of Engineering and Technology, Greater Noida", "Board of Studies Member \u2014 Information Technology"],
  ["Vishwakarma Institute of Information Technology, Pune", "Board of Studies Member \u2014 Data Science"],
  ["Sharnbasva University, Gulbarga, Karnataka", "Board of Studies Member \u2014 Artificial Intelligence and Machine Learning"],
  ["RubiVersity (Rubiscape / Inteliment Technologies)", "Advisory Board Member \u2014 EdTech product division"],
  ["Vidyavardhaka College of Engineering, Mysuru", "External Advisor \u2014 Blockchain Community, Dept. of CSE"],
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
        {stats.map(([value, label]) => (
          <article className="stat-card" key={value}>
            <strong className="stat-value">{value}</strong>
            <p className="stat-label">{label}</p>
          </article>
        ))}
      </section>

      <section className="story-list">
        {leadershipRoles.map(([title, text, meta]) => (
          <article className="story-row" key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            <p className="story-meta">
              {meta.split("|").map((item) => <span key={item}>{item}</span>)}
            </p>
          </article>
        ))}
      </section>

      <FeatureRow
        reverse
        eyebrow="Conference ecosystems"
        title="A conference should create relationships that continue after the event."
        media={
          <div className="portrait-frame">
            <Image
              className="portrait-image"
              src="/Photos/DIL00824.JPG"
              alt="Dr. Neha Sharma at an international conference or panel discussion"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
            />
          </div>
        }
      >
        <p>Dr. Sharma is credited with conceptualising ICDMAI, the flagship conference of the Society for Data Science. She served as Organising Chair for ICDMAI 2018 and Technical Programme Chair for ICDMAI 2023. The series has hosted participants from more than 20 countries and features collaborations with IBM, Springer, IIT-Guwahati, NIT-Durgapur, DIAT-Pune, IISER-Kolkata, NIELIT, the University of Arad (Romania), and the Naval Chief of India.</p>
        <p>She led BRAINCON 2026 at S P Jain School of Global Management, Singapore, themed \u201cFrugal, Sovereign, Societal Scale AI and Agentic AI\u201d, and is listed as General Chair for BRAINCON 2027.</p>
      </FeatureRow>

      <section aria-label="Advisory and board roles">
        <p className="eyebrow" style={{ marginBottom: "32px" }}>Advisory & board roles</p>
        <div className="story-list">
          {advisoryRoles.map(([institution, role]) => (
            <article className="story-row" key={institution} style={{ gridTemplateColumns: "1fr 1fr" }}>
              <h2 style={{ fontSize: "clamp(15px, 1.4vw, 18px)", fontFamily: "var(--sans)", fontWeight: 600 }}>{institution}</h2>
              <p style={{ color: "var(--muted)", fontSize: "14px" }}>{role}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
