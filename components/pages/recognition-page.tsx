import { FeatureRow, PageHeading, StatementBand } from "@/components/portfolio-ui";
import { PortfolioImage } from "@/components/portfolio-image";
import { SITE_IMAGES } from "@/lib/portfolio/edit-schema";
import { textToTags } from "@/lib/portfolio/repository";
import type { PortfolioData } from "@/lib/portfolio/types";

export function RecognitionPage({ data }: { data: PortfolioData }) {
  const { profile, texts, blocks } = data;
  return (
    <div className="page-inner">
      <PageHeading eyebrow="Awards & professional recognition"
        title={<>Recognition shaped by research, service and <em>community.</em></>}
        summary={texts.recognition_summary} />
      <section className="awards-grid" aria-label="Awards">
        {(blocks.award ?? []).map((b) => (
          <article className="award-card" key={b.id}>
            <span className="card-kicker">{b.kicker}</span>
            <h2><span>{b.title}</span></h2>
            <p>{b.body}</p>
          </article>
        ))}
      </section>
      <FeatureRow
        eyebrow={<p className="eyebrow">{texts.designations_eyebrow || "Professional designations"}</p>}
        title={<span>{texts.designations_title || "Service is an essential part of professional excellence."}</span>}
        media={<div className="portrait-frame"><PortfolioImage className="portrait-image"
          src={texts.image_recognition_designations || SITE_IMAGES.image_recognition_designations.defaultSrc}
          alt={`${profile.fullName} at a professional recognition event`} fill sizes="(max-width: 1000px) calc(100vw - 48px), 42vw" /></div>}
        tags={textToTags(texts.tags_designations)} />
      <StatementBand eyebrow="A perspective on leadership">
        <h2 className="section-title"><span>{texts.perspective_quote}</span></h2>
      </StatementBand>
    </div>
  );
}
