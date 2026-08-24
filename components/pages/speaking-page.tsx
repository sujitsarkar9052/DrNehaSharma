import Image from "next/image";
import Link from "next/link";

import { FeatureRow, PageHeading } from "@/components/portfolio-ui";

const talks = [
  ["ACM lecture 01", "Demystifying Data Science", "An accessible introduction to the foundations, applications and growing influence of data science."],
  ["ACM lecture 02", "Journey from Data to Data Product", "How raw data becomes useful intelligence, services and products that create organisational value."],
  ["ACM lecture 03", "Network Analytics", "Understanding relationships, structures and influence within complex networks."],
  ["ACM lecture 04", "Unchain the Block Chain", "A practical introduction to blockchain, distributed ledgers, opportunities and limitations."],
  ["ACM lecture 05", "Use of Open Data for Sustainable Community", "How public data can support governance, sustainability and evidence-based community development."],
  ["Sustainability session", "Data Science for Net-Zero Pathways", "Using AI, machine learning and open data for climate mitigation, energy efficiency and long-term sustainability planning."],
] as const;

export function SpeakingPage() {
  return (
    <div className="page-inner">
      <PageHeading
        eyebrow="Speaking & knowledge sharing"
        title={<>Complex ideas, explained with clarity and <em>context.</em></>}
        summary="Dr. Sharma’s sessions combine technical knowledge, practical examples and accessible explanations for students, researchers, educators, professionals and institutional leaders."
      />
      <section className="talks-grid" aria-label="Selected talks">
        {talks.map(([kicker, title, text]) => <article className="talk-card" key={title}><span className="card-kicker">{kicker}</span><h2>{title}</h2><p>{text}</p></article>)}
      </section>
      <FeatureRow
        reverse
        eyebrow="International engagement"
        title="Knowledge travels further when it is shared generously."
        media={
          <div className="portrait-frame">
            <Image
              className="portrait-image"
              src="/Photos/20180121_113507.jpg"
              alt="Dr. Neha Sharma speaking at a keynote, lecture, or international webinar"
              fill
              sizes="(max-width: 1000px) calc(100vw - 48px), 42vw"
            />
          </div>
        }
        tags={["Keynotes", "Academic conferences", "Faculty development", "Research workshops", "Student mentoring", "Panel discussions"]}
      >
        <p>Documented international activity includes a webinar on “Journey from Data to Data Product” for the University of Technology and Applied Sciences, Oman; practice-oriented knowledge sharing connected with DHBW Heidenheim, Germany; and conference leadership for BRAINCON 2026 in Singapore.</p>
        <Link className="pill-outline feature-action" href="/contact">Invite Dr. Sharma</Link>
      </FeatureRow>
    </div>
  );
}
