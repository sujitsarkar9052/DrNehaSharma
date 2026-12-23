import { ContactForm } from "@/components/contact-form";
import { isValidEmail, linkedinDisplayLabel, safeHref } from "@/lib/portfolio/validation";
import type { PortfolioData } from "@/lib/portfolio/types";

export function ContactPage({ data }: { data: PortfolioData }) {
  const { profile, texts, blocks } = data;
  return (
    <div className="page-inner">
      <section className="contact-layout">
        <div>
          <p className="eyebrow">Contact & collaboration</p>
          <h1 className="contact-title"><span>{texts.contact_title_a}</span><em>{texts.contact_title_em}</em></h1>
          <p className="contact-copy">{texts.contact_copy}</p>
          <dl className="contact-list">
            {(blocks.contact_detail ?? []).map((b) => (
              <div className="contact-item" key={b.id}>
                <dt><span>{b.title}</span></dt><dd><span>{b.body}</span></dd>
              </div>
            ))}
            <div className="contact-item">
              <dt>Email</dt>
              <dd><a href={isValidEmail(profile.email) ? `mailto:${profile.email}` : "mailto:nvsharma@rediffmail.com"}>
                {profile.email || "nvsharma@rediffmail.com"}
              </a></dd>
            </div>
            {profile.location && <div className="contact-item"><dt>Location</dt><dd><span>{profile.location}</span></dd></div>}
            {profile.linkedinUrl && (
              <div className="contact-item">
                <dt>LinkedIn</dt>
                <dd style={{ overflowWrap: "anywhere" }}>
                  <a href={safeHref(profile.linkedinUrl)} target="_blank" rel="noopener noreferrer">{linkedinDisplayLabel(profile.linkedinUrl) || "LinkedIn"}</a>
                </dd>
              </div>
            )}
            {profile.websiteUrl && (
              <div className="contact-item">
                <dt>Website</dt>
                <dd style={{ overflowWrap: "anywhere" }}>
                  <a href={safeHref(profile.websiteUrl)} target="_blank" rel="noopener noreferrer">{profile.websiteUrl.replace(/^https?:\/\//, "")}</a>
                </dd>
              </div>
            )}
          </dl>
        </div>
        <ContactForm />
      </section>
    </div>
  );
}
