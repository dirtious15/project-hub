import type { ProjectSummary } from "../projects/types";
import { SmartLink } from "./SmartLink";
import { StatusMark } from "./StatusMark";

interface ProjectCardProps {
  readonly project: Readonly<ProjectSummary>;
  readonly onNavigate?: (href: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function ProjectCard({ project, onNavigate }: ProjectCardProps) {
  const href = `/projects/${project.slug}`;

  return (
    <article className="project-card">
      <div className="project-card__mark" aria-hidden="true">
        <span>&lt;/&gt;</span>
      </div>
      <div className="project-card__body">
        <div className="project-card__heading">
          <h2><SmartLink href={href} onNavigate={onNavigate}>{project.name}</SmartLink></h2>
          <StatusMark status={project.status} />
        </div>
        <p className="project-card__summary">{project.summary}</p>
        <div className="project-card__meta">
          <div className="tag-list" aria-label={`${project.name} tags`}>
            {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
          </div>
          <time dateTime={project.updatedAt}>Updated {dateFormatter.format(new Date(project.updatedAt))}</time>
        </div>
        <SmartLink className="canonical-link" href={href} onNavigate={onNavigate}>
          <span aria-hidden="true">↗</span> {href}
        </SmartLink>
      </div>
    </article>
  );
}
