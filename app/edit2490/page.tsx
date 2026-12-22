// Visual editor shell. Server-gated: unauthenticated visitors get the login
// form, non-owners get a 403 — never the editor. Authenticated owners see
// their live portfolio with edit affordances (?page= switches preview).
import type { Metadata } from "next";
import Link from "next/link";
import { AboutPage } from "@/components/pages/about-page";
import { ContactPage } from "@/components/pages/contact-page";
import { HomePage } from "@/components/pages/home-page";
import { LeadershipPage } from "@/components/pages/leadership-page";
import { RecognitionPage } from "@/components/pages/recognition-page";
import { ResearchPage } from "@/components/pages/research-page";
import { SpeakingPage } from "@/components/pages/speaking-page";
import { LoginForm } from "@/components/edit/LoginForm";
import { ProfileEditButton } from "@/components/edit/controls";
import { CanvasImage, CanvasText } from "@/components/edit/lazy";
import { signOutAction } from "@/lib/portfolio/actions";
import { DEFAULT_PROFILE_IMAGE } from "@/lib/portfolio/edit-schema";
import { getOwnerPortfolioData } from "@/lib/portfolio/repository";
import { currentPortfolioSlug } from "@/lib/portfolio/subdomain";
import { authConfigured, getSessionPayload } from "@/lib/auth/session";
import type { Profile } from "@/lib/portfolio/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio Editor",
  robots: { index: false, follow: false, nocache: true },
};

const EDIT_PAGES = [
  { key: "home", label: "Home" },
  { key: "about", label: "About" },
  { key: "leadership", label: "Leadership" },
  { key: "research", label: "Research" },
  { key: "speaking", label: "Speaking" },
  { key: "recognition", label: "Recognition" },
  { key: "contact", label: "Contact" },
  { key: "profile", label: "Profile" },
] as const;

function profileToValues(profile: Profile): Record<string, unknown> {
  return {
    id: profile.id,
    fullName: profile.fullName,
    headline: profile.headline,
    biography: profile.biography,
    profileImageUrl: profile.profileImageUrl,
    email: profile.email,
    location: profile.location,
    websiteUrl: profile.websiteUrl,
    linkedinUrl: profile.linkedinUrl,
    orcidId: profile.orcidId,
    orcidUrl: profile.orcidUrl,
    acmSpeakerUrl: profile.acmSpeakerUrl,
    icdmaiUrl: profile.icdmaiUrl,
    brainUrl: profile.brainUrl,
  };
}

export default async function EditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  if (!authConfigured()) {
    return (
      <div className="page-inner">
        <p className="eyebrow">Editor unavailable</p>
        <h1 className="section-title">Set the owner credentials first.</h1>
        <p className="contact-copy">
          Add <code>CMS_ADMIN_EMAIL</code>, <code>CMS_ADMIN_PASSWORD</code> (prefer a salted{" "}
          <code>scrypt$</code> hash via <code>npm run cms:hash-password</code>), and a{" "}
          <code>CMS_SESSION_SECRET</code> of at least 32 characters to <code>.env.local</code>,
          restart the server, and return here.
        </p>
      </div>
    );
  }

  const session = await getSessionPayload();
  if (!session) return <LoginForm />;

  const slug = await currentPortfolioSlug();
  const data = await getOwnerPortfolioData(slug);
  if (!data) {
    return (
      <div className="page-inner">
        <p className="eyebrow">403 · Restricted</p>
        <h1 className="section-title">Portfolio not found.</h1>
        <p className="contact-copy">
          Check the hostname — it does not match any portfolio. Run{" "}
          <code>npm run cms:seed</code> to create the content file.
        </p>
        <form action={signOutAction}>
          <button className="pill-outline" type="submit">Sign out</button>
        </form>
      </div>
    );
  }

  const { page } = await searchParams;
  const active = EDIT_PAGES.some((p) => p.key === page) ? page! : "home";
  const editProps = {
    data,
    editable: true as const,
    portfolioId: data.portfolio.id,
  };

  return (
    <div className="editable">
      <div className="edit-toolbar" role="navigation" aria-label="Editor">
        <span className="edit-brand">✎ Edit mode</span>
        {EDIT_PAGES.map((p) => (
          <Link
            key={p.key}
            className={`edit-page-link${active === p.key ? " is-current" : ""}`}
            href={p.key === "home" ? "/edit2490" : `/edit2490?page=${p.key}`}
          >
            {p.label}
          </Link>
        ))}
        <span className="edit-spacer" />
        <Link className="edit-view" href="/" target="_blank" rel="noopener noreferrer">
          View site ↗
        </Link>
        <span className="edit-owner" title="Signed-in owner">{session.email}</span>
        <form action={signOutAction}>
          <button className="edit-signout" type="submit">Sign out</button>
        </form>
      </div>

      {active === "home" && <HomePage {...editProps} />}
      {active === "about" && <AboutPage {...editProps} />}
      {active === "leadership" && <LeadershipPage {...editProps} />}
      {active === "research" && <ResearchPage {...editProps} />}
      {active === "speaking" && <SpeakingPage {...editProps} />}
      {active === "recognition" && <RecognitionPage {...editProps} />}
      {active === "contact" && <ContactPage {...editProps} />}

      {active === "profile" && (
        <div className="page-inner">
          <p className="eyebrow">Editor · profile</p>
          <h1 className="section-title">
            <CanvasText
              editMode
              as="span"
              value={data.profile.fullName}
              label="full name"
              target={{ kind: "profile", portfolioId: data.portfolio.id, field: "fullName" }}
            />
          </h1>
          <CanvasText
            editMode
            as="p"
            className="contact-copy"
            value={data.profile.biography}
            multiline
            label="biography"
            target={{ kind: "profile", portfolioId: data.portfolio.id, field: "biography" }}
          />
          <div className="edit-profile-portrait">
            <div className="edit-profile-portrait-frame">
              <CanvasImage
                editMode
                className="portrait-image"
                src={data.profile.profileImageUrl || DEFAULT_PROFILE_IMAGE}
                alt={`${data.profile.fullName} portrait`}
                label="portrait photo"
                buttonLabel="Change portrait"
                fill
                sizes="220px"
                target={{
                  kind: "profile",
                  portfolioId: data.portfolio.id,
                  defaultSrc: DEFAULT_PROFILE_IMAGE,
                }}
              />
            </div>
          </div>
          <dl className="contact-list">
            {(
              [
                ["Headline", "headline", data.profile.headline],
                ["Email", "email", data.profile.email],
                ["Location", "location", data.profile.location],
                ["Website", "websiteUrl", data.profile.websiteUrl],
                ["LinkedIn", "linkedinUrl", data.profile.linkedinUrl],
                ["ORCID", "orcidUrl", data.profile.orcidUrl],
                ["ORCID iD", "orcidId", data.profile.orcidId],
                ["ACM Speaker", "acmSpeakerUrl", data.profile.acmSpeakerUrl],
                ["ICDMAI", "icdmaiUrl", data.profile.icdmaiUrl],
                ["BRAIN", "brainUrl", data.profile.brainUrl],
              ] as const
            ).map(([label, field, value]) => (
              <div className="contact-item has-controls" key={label}>
                <dt>{label}</dt>
                <dd style={{ overflowWrap: "anywhere" }}>
                  <CanvasText
                    editMode
                    as="span"
                    value={value || ""}
                    label={label.toLowerCase()}
                    placeholder="Empty — click to add"
                    target={{ kind: "profile", portfolioId: data.portfolio.id, field }}
                  />
                </dd>
              </div>
            ))}
          </dl>
          <div style={{ marginTop: 24 }}>
            <ProfileEditButton portfolioId={data.portfolio.id} profile={profileToValues(data.profile)} />
          </div>
        </div>
      )}
    </div>
  );
}
