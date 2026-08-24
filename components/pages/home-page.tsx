import Image from "next/image";
import Link from "next/link";
import { AboutReveal } from "@/components/about-reveal";
import { acmSpeakerUrl, icdmaiUrl, linkedinUrl, orcidUrl, s4dsUrl } from "@/components/portfolio-data";

const aboutParagraphs = [
  "Dr. Neha Sharma is a distinguished AI and Data Science crusader, passionately driving its application to achieve sustainable goals, address societal, governmental and business challenges, and promote the adoption of open data ecosystems.",
  "With over 26 years of rich experience across academia and industry, she currently works with Tata Consultancy Services and is the Founder President of Bharat Research in AI and NextGen (BRAIN). She also serves as AI Advisor to SatyaBodhi.AI.",
  "Earlier, she held leadership roles in academia, including serving as Director of a premier institute in Pune offering postgraduate programs such as MCA and MBA, where she successfully bridged the gap between education and industry. An alumna of the College of Engineering and Technology, Bhubaneswar, she earned her PhD in Data Mining for Oral Cancer Detection and Prevention from the Indian Institute of Technology (ISM) Dhanbad.",
  "Dr. Sharma is a Senior IEEE Member, ACM Distinguished Speaker, and has contributed as Secretary of IEEE Pune Section (2021–2022). Her work has been recognised with honours including the Best PhD Thesis Award, Best Paper Presenter Award at the national level, and the Golden Book Award 2023 for her book \u201cTowards Net-Zero Targets: Usage of Data Science for Long-Term Sustainability Pathways.\u201d",
  "Widely respected in IT and academic circles, she is known for her strategic vision, professional expertise and thought leadership \u2014 aligning education with industry needs and steering countless students toward successful careers.",
] as const;

const aboutLinks = [
  { label: "ICDMAI", href: icdmaiUrl },
  { label: "Society for Data Science", href: s4dsUrl },
  { label: "ACM Speaker Profile", href: acmSpeakerUrl },
  { label: "ORCID", href: orcidUrl },
  { label: "LinkedIn", href: linkedinUrl },
] as const;

const contributions = [
  {
    href: "/leadership",
    tone: "dark wide",
    kicker: "Institution building",
    title: "Building research communities that connect ideas with action.",
    text: "Leadership across BRAIN Foundation, the Society for Data Science, IEEE, ACM, ICDMAI and BRAINCON.",
  },
  {
    href: "/research",
    tone: "yellow narrow",
    kicker: "Research & editorial work",
    title: "From data to meaningful knowledge.",
    text: "Work spanning generative AI, higher education, research integrity, data products and sustainability.",
  },
  {
    href: "/speaking",
    tone: "blue narrow",
    kicker: "Knowledge sharing",
    title: "Making complex technology understandable.",
    text: "ACM Distinguished Speaker lectures, international webinars, workshops and invited sessions.",
  },
  {
    href: "/recognition",
    tone: "wide",
    kicker: "Professional journey",
    title: "More than 25 years across industry, academia and research leadership.",
    text: "A career shaped by education, mentoring, analytics, community development and responsible AI adoption.",
  },
] as const;

export function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Artificial intelligence · Data science · Research leadership</p>
          <h1 className="hero-title">
            Building <span className="highlight">responsible intelligence</span> with wisdom, purpose and{" "}
            <em>human impact.</em>
          </h1>
          <p className="hero-intro">
            Dr. Neha Sharma is an AI and data-science professional, researcher, educator, editor and community builder whose work connects industry, higher education, sustainability and societally useful technology. She currently works as a Consultant at Tata Consultancy Services.
          </p>
          <div className="hero-actions">
            <Link className="pill-outline" href="/leadership">Explore her work</Link>
            <Link className="pill-outline" href="/speaking">Invite her to speak</Link>
          </div>
        </div>

        <div className="hero-bottom">
          <div className="portrait-frame">
            <span className="portrait-tag">Portrait · Research leadership</span>
            <Image
              className="portrait-image"
              src="/Images/Main.png"
              alt="Dr. Neha Sharma speaking at a conference"
              fill
              priority
              sizes="(max-width: 1000px) calc(100vw - 48px), 34vw"
            />
          </div>
          <div className="feature-placeholder">
            <div>
              <p className="eyebrow">Professional vision</p>
              <h2>Technology should not only be intelligent. It should be accessible, responsible and useful to society.</h2>
            </div>
          </div>
        </div>
      </section>

      <AboutReveal
        eyebrow="About Dr. Neha Sharma"
        paragraphs={aboutParagraphs}
        linksLabel="Verified profiles"
        links={aboutLinks}
      />

      <section className="home-work">
        <span className="section-label">Selected contributions</span>
        <div className="work-grid">
          {contributions.map(({ href, tone, kicker, title, text }) => (
            <Link className={`work-card ${tone}`} href={href} key={href}>
              <span className="card-arrow" aria-hidden="true">↗</span>
              <span className="card-kicker">{kicker}</span>
              <h2>{title}</h2>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mantra">
        <p className="eyebrow">A guiding thought</p>
        <h2 className="quote-title">Research becomes meaningful when it moves beyond publication and creates <em>practical value.</em></h2>
      </section>
    </>
  );
}
