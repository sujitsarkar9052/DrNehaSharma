import Link from "next/link";
import { FeatureRow, PageHeading } from "@/components/portfolio-ui";
import { PortfolioImage } from "@/components/portfolio-image";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import type { PortfolioData } from "@/lib/portfolio/types";

export function SpeakingPage({ data }: { data: PortfolioData }) {
  const { profile, texts, blocks } = data;
  return (
    <div className="page-inner">
      <PageHeading eyebrow="Speaking & knowledge sharing"
        title={<>Complex ideas, explained with clarity and <em>context.</em></>}
        summary={texts.speaking_summary} />
      <section className="talks-grid" aria-label="Selected talks">
        {(blocks.talk ?? []).map((b) => (
          <article className="talk-card" key={b.id}>
            <span className="card-kicker">{b.kicker}</span>
            <h2><span>{b.title}</span></h2>
            <p>{b.body}</p>
          </article>
        ))}
      </section>
      <FeatureRow reverse eyebrow="International engagement" title="Knowledge travels further when it is shared generously."
        media={<div className="portrait-frame"><PortfolioImage className="portrait-image"
          src={texts.image_speaking_engagement || SITE_IMAGES.image_speaking_engagement.defaultSrc}
          alt={`${profile.fullName} speaking at a keynote, lecture, or international webinar`}
          fill sizes="(max-width: 1000px) calc(100vw - 48px), 42vw" /></div>}
        tags={textToTags(texts.tags_engagement)}>
        <p>{texts.engagement_body}</p>
        <Link className="pill-outline feature-action" href="/contact">Invite {profile.fullName}</Link>
      </FeatureRow>
    </div>
  );
}
