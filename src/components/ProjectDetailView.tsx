import type { ProjectDetail, ProjectSummary } from "../projects/types";
import { AppHeader } from "./AppHeader";
import { SmartLink } from "./SmartLink";
import { StatusMark } from "./StatusMark";

interface ProjectDetailViewProps {
  readonly summary: Readonly<ProjectSummary>;
  readonly detail: Readonly<ProjectDetail>;
  readonly onNavigate?: (href: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function ProjectDetailView({ summary, detail, onNavigate }: ProjectDetailViewProps) {
  return (
    <>
      <AppHeader onNavigate={onNavigate} />
      <main className="page-shell detail-page">
        <SmartLink className="back-link" href="/" onNavigate={onNavigate} aria-label="All projects">
          <span aria-hidden="true">←</span> All projects
        </SmartLink>

        <header className="detail-hero">
          <div className="detail-identity">
            <div className="detail-identity__mark" aria-hidden="true">&lt;/&gt;</div>
            <div>
              <h1>{summary.name}</h1>
              <div className="detail-identity__tags">
                <StatusMark status={summary.status} />
                <ul className="tag-list" aria-label={`${summary.name} tags`}>
                  {summary.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </div>
            </div>
          </div>
          {detail.links.length > 0 && (
            <nav className="detail-actions" aria-label="Project links">
              {detail.links.map((link) => (
                <SmartLink key={`${link.kind}-${link.href}`} className={`action-link action-link--${link.kind}`} href={link.href}>
                  {link.label} <span aria-hidden="true">↗</span>
                </SmartLink>
              ))}
            </nav>
          )}
          <p className="detail-summary">{summary.summary}</p>
        </header>

        <div className="detail-layout">
          <article className="detail-copy">
            <h2>About</h2>
            {detail.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </article>
          <aside className="detail-meta" aria-label="Project details">
            <h2>Details</h2>
            <dl>
              <div><dt>Canonical URL</dt><dd><SmartLink href={`/projects/${summary.slug}`} onNavigate={onNavigate}>/projects/{summary.slug}</SmartLink></dd></div>
              <div><dt>Last updated</dt><dd><time dateTime={summary.updatedAt}>{dateFormatter.format(new Date(summary.updatedAt))}</time></dd></div>
              <div><dt>Tags</dt><dd>{summary.tags.join(", ")}</dd></div>
            </dl>
          </aside>
        </div>

        {detail.media.length > 0 && (
          <section className="media-region" aria-label="Project media">
            <h2>Media</h2>
            <div className="media-grid">
              {detail.media.map((item) => (
                <figure key={item.src}>
                  <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                  {item.caption && <figcaption>{item.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
