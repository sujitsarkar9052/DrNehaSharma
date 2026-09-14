import { ContactForm } from "@/components/contact-form";
import { AddButton, CanvasText, ItemControls } from "@/components/edit/lazy";
import type { PageEditProps, PortfolioData } from "@/lib/portfolio/types";

export function ContactPage({ data, editable, portfolioId }: { data: PortfolioData } & PageEditProps) {
  const { profile, texts, blocks } = data;
  const editMode = editable === true && Boolean(portfolioId);
  const contactDetails = blocks.contact_detail ?? [];

  return (
    <div className="page-inner">
      <section className="contact-layout">
        <div>
          <p className="eyebrow">Contact & collaboration</p>
          <h1 className="contact-title">
            <CanvasText editMode={editMode} as="span" value={texts.contact_title_a} label="contact title" target={{ kind: "text", portfolioId: portfolioId!, textKey: "contact_title_a" }} />
            <CanvasText editMode={editMode} as="em" value={texts.contact_title_em} label="contact title ending" target={{ kind: "text", portfolioId: portfolioId!, textKey: "contact_title_em" }} />
          </h1>
          <CanvasText editMode={editMode} as="p" className="contact-copy" value={texts.contact_copy} multiline label="contact copy" target={{ kind: "text", portfolioId: portfolioId!, textKey: "contact_copy" }} />
          <dl className="contact-list">
            {contactDetails.map((b, index) => (
              <div className={`contact-item${editMode ? " has-controls" : ""}${editMode && !b.isVisible ? " is-hidden-record" : ""}`} key={b.id}>
                <dt><CanvasText editMode={editMode} as="span" value={b.title} label="detail label" target={{ kind: "block", id: b.id, section: "contact_detail", field: "title" }} /></dt>
                <dd>
                  <CanvasText editMode={editMode} as="span" value={b.body} label="detail value" target={{ kind: "block", id: b.id, section: "contact_detail", field: "body" }} />
                  {editMode && !b.isVisible && <span className="is-hidden-badge">Hidden</span>}
                </dd>
                {editMode && (
                  <ItemControls
                    portfolioId={portfolioId!}
                    kind="block"
                    section="contact_detail"
                    recordId={b.id}
                    isVisible={b.isVisible}
                    isFirst={index === 0}
                    isLast={index === contactDetails.length - 1}
                    initialValues={{ title: b.title, body: b.body }}
                    modalTitle={`Contact detail — ${b.title}`}
                  />
                )}
              </div>
            ))}
            <div className="contact-item">
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${profile.email || "nvsharma@rediffmail.com"}`}>
                  {profile.email || "nvsharma@rediffmail.com"}
                </a>
              </dd>
            </div>
            {profile.location && (
              <div className="contact-item">
                <dt>Location</dt>
                <dd>{profile.location}</dd>
              </div>
            )}
            <div className="contact-item">
              <dt>LinkedIn</dt>
              <dd>
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  dr-neha-sharma-2127141b
                </a>
              </dd>
            </div>
            {profile.websiteUrl && (
              <div className="contact-item">
                <dt>Website</dt>
                <dd>
                  <a href={profile.websiteUrl} target="_blank" rel="noreferrer">
                    {profile.websiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </dd>
              </div>
            )}
          </dl>
          {editMode && (
            <AddButton portfolioId={portfolioId!} kind="block" section="contact_detail" label="Contact detail" />
          )}
        </div>
        <ContactForm />
      </section>
    </div>
  );
}
