import type { ProjectSummary } from "../projects/types";
import { SmartLink } from "./SmartLink";
import { StatusMark } from "./StatusMark";

interface FeaturedProjectsProps {
  readonly projects: readonly Readonly<ProjectSummary>[];
  readonly onNavigate?: (href: string) => void;
}

export function FeaturedProjects({ projects, onNavigate }: FeaturedProjectsProps) {
  const featured = projects
    .filter((project) => project.featuredRank !== undefined)
    .sort((left, right) => left.featuredRank! - right.featuredRank!);

  return (
    <section className="featured-section" aria-label="Featured projects">
      <div className="featured-section__heading">
        <h2>Featured</h2>
        <p>Quick access to current work.</p>
      </div>
      <div className="featured-grid">
        {featured.map((project, index) => {
          const href = `/projects/${project.slug}`;
          return (
            <article key={project.slug} className={`featured-card featured-card--${index + 1}`}>
              <StatusMark status={project.status} />
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
              <SmartLink href={href} onNavigate={onNavigate} aria-label={`Open featured project ${project.name}`}>
                <code>{href}</code> <span aria-hidden="true">↗</span>
              </SmartLink>
            </article>
          );
        })}
      </div>
    </section>
  );
}
