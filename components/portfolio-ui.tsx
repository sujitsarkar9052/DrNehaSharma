import type { ReactNode } from "react";

type PageHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  summary: string;
};

export function PageHeading({ eyebrow, title, summary }: PageHeadingProps) {
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-title">{title}</h1>
      </div>
      <p><span>{summary}</span></p>
    </header>
  );
}

export function Placeholder({ label, portrait = false }: { label: string; portrait?: boolean }) {
  return (
    <div
      className={portrait ? "portrait-placeholder" : "image-placeholder"}
      role="img"
      aria-label={label}
    >
      <span className="placeholder-label">{label}</span>
    </div>
  );
}

export function TagList({ tags }: { tags: readonly string[] }) {
  return (
    <div className="tag-list">
      {tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
    </div>
  );
}

type FeatureRowProps = {
  eyebrow: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  tags?: readonly string[];
  placeholder?: string;
  media?: ReactNode;
  className?: string;
  reverse?: boolean;
};

export function FeatureRow({
  eyebrow, title, children, tags, placeholder, media, className, reverse,
}: FeatureRowProps) {
  return (
    <section className={`feature-row${className ? ` ${className}` : ""}${reverse ? " reverse" : ""}`}>
      <div className="feature-copy">
        {typeof eyebrow === "string" ? <p className="eyebrow">{eyebrow}</p> : eyebrow}
        <h2 className="feature-title">{title}</h2>
        {children}
        {tags && <TagList tags={tags} />}
      </div>
      {media ?? (placeholder && <Placeholder label={placeholder} />)}
    </section>
  );
}

export function StatementBand({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <section className="statement-band">
      <p className="eyebrow">{eyebrow}</p>
      {children}
    </section>
  );
}
