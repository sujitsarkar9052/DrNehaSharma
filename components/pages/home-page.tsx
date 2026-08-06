import Image from "next/image";
import Link from "next/link";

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
            Dr. Neha Sharma is an AI and data-science professional, researcher, educator, editor and community builder whose work connects industry, higher education, sustainability and societally useful technology.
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
