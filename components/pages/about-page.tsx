import Image from "next/image";

import { FeatureRow, StatementBand } from "@/components/portfolio-ui";

const principles = [
  ["Purpose", "Technology should address meaningful problems and create measurable institutional or societal value."],
  ["Participation", "Innovation grows through collaboration among researchers, educators, students, industries and communities."],
  ["Responsibility", "Artificial intelligence must be transparent, accountable, inclusive and mindful of human consequences."],
  ["Impact", "Research should travel from ideas and publications to useful implementation and sustainable outcomes."],
] as const;

const professionalBodies = [
  ["ACM", "Association for Computing Machinery, Membership No. 9900596 since 2015. ACM Distinguished Speaker."],
  ["IEEE", "Institute of Electrical and Electronics Engineers, Membership No. 91280666 since 2011. Senior Member."],
  ["CSI", "Computer Society of India, Membership No. N1045928 since 2009. CSI Life Member: I1504186."],
  ["IWSA", "Life Member of Indian Women Scientists\u2019 Association since 2 July 2024."],
  ["FSASS", "Fellow of Scholars Academic and Scientific Society (FSASS since 27 May 2019). Life Membership No. SAS/FSASS-81."],
  ["S4DS", "Founder Secretary of the Society for Data Science (not-for-profit professional society, founded 2018)."],
] as const;

const institutionAffiliations = [
  ["Bharat Research in AI and NextGen", "/Logos/bharat-research-ai-nextgen.gif", 150, 46],
  ["Duale Hochschule Baden-W\u00fcrttemberg Heidenheim \u2013 Baden-Wuerttemberg Cooperative State University, Germany", "/Logos/dhbw-heidenheim.jpg", 96, 96],
  ["IEEE - Institute of Electrical and Electronics Engineers", "/Logos/ieee.jpg", 134, 75],
  ["ACM - Association for Computing Machinery", "/Logos/acm.jpg", 96, 96],
  ["CSI - Computer Society of India", "/Logos/csi.jpg", 75, 75],
  ["Indian Women Scientists\u2019 Association", "/Logos/indian-women-scientists-association.jpg", 96, 96],
  ["Scholars Academic and Scientific Society", "/Logos/scholars-academic-scientific-society.jpg", 264, 78],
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
          <p>Dr. Neha Sharma is a Pune-based artificial intelligence and data-science professional associated with Tata Consultancy Services as Consultant, and Founder President of BRAIN Foundation.</p>
          <p>Her professional journey spans more than 25 years across industry, academic leadership, research, student mentoring, data science and AI adoption, starting as a Software Engineer at Tata Refractories Ltd. in 1999.</p>
          <p>She holds a PhD in Computer Science from the Indian Institute of Technology (Indian School of Mines), Dhanbad, an MCA from College of Engineering & Technology, Bhubaneswar (79%, 1999), and a B.Sc. from Sambalpur University (78.6%, 1996).</p>
        </div>
        <div className="mono-copy">
          <p>She serves as Founder President of BRAIN Foundation, Founder Secretary of the Society for Data Science, Managing Editor of <em>Transactions in AI &amp; NextGen</em>, ACM Distinguished Speaker and Senior IEEE Member.</p>
          <p>Her work promotes ethical, inclusive, sovereign, frugal and human-centred AI, with attention to education, sustainability, public value and academic\u2013industry collaboration. She is a Visiting Professor at Duale Hochschule Baden-W\u00fcrttemberg Heidenheim, Germany.</p>
          <div className="signature-line" aria-hidden="true" />
        </div>
      </section>

      <StatementBand eyebrow="Personal mission">
        <h2 className="display-title">Advance artificial intelligence as a force for <em>inclusive and sustainable progress.</em></h2>
      </StatementBand>

      <FeatureRow
        eyebrow="Education & academic leadership"
        title="Learning that moves from knowledge to contribution."
        media={
          <div className="portrait-frame">
            <Image
              className="portrait-image"
              src="/Photos/Kiran-Bedi-1-Copy.jpg"
              alt="Dr. Neha Sharma with academic colleagues"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
            />
          </div>
        }
        tags={["PhD \u00b7 Computer Science", "IIT (ISM) Dhanbad", "MCA \u00b7 79%", "B.Sc. \u00b7 78.6%", "Former Director \u00b7 ZIBACAR", "Visiting Professor \u00b7 DHBW Germany", "Student mentoring"]}
      >
        <p>Dr. Sharma previously served as Director of Zeal Education Society\u2019s Zeal Institute of Business Administration, Computer Application and Research (ZIBACAR), Pune. Her work has consistently connected technology education with institutional development and real-world needs. She has been a Visiting Professor at Duale Hochschule Baden-W\u00fcrttemberg Heidenheim, Germany since July 2018.</p>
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

      <FeatureRow
        reverse
        eyebrow="Professional memberships"
        title="Community belongs at the centre of professional life."
        media={
          <div className="portrait-frame">
            <Image
              className="portrait-image"
              src="/Photos/WhatsApp Image 2025-02-10 at 6.10.00 PM (1).jpeg"
              alt="Dr. Neha Sharma at a professional community or conference event"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
            />
          </div>
        }
        tags={professionalBodies.map(([abbr]) => abbr)}
      >
        <dl className="membership-list">
          {professionalBodies.map(([abbr, detail]) => (
            <div className="membership-item" key={abbr}>
              <dt>{abbr}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </FeatureRow>

      <section aria-label="Institution and association affiliations">
        <p className="eyebrow" style={{ marginBottom: "32px" }}>Institution &amp; association affiliations</p>
        <div className="affiliation-grid">
          {institutionAffiliations.map(([name, src, width, height]) => (
            <article className="affiliation-card" key={name}>
              <div className="affiliation-logo">
                <Image src={src} alt={`${name} logo`} width={width} height={height} />
              </div>
              <p>{name}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
