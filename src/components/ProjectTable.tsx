import type { ProjectSummary } from "../projects/types";
import { SmartLink } from "./SmartLink";
import { StatusMark } from "./StatusMark";

interface ProjectTableProps {
  readonly projects: readonly Readonly<ProjectSummary>[];
  readonly onNavigate?: (href: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function ProjectTable({ projects, onNavigate }: ProjectTableProps) {
  if (projects.length === 0) {
    return <p className="empty-state">No projects match these filters.</p>;
  }

  return (
    <div className="projects-table-wrap">
      <table className="projects-table" aria-label="Projects">
        <thead>
          <tr>
            <th scope="col">Project</th>
            <th scope="col">Status</th>
            <th scope="col">Tags</th>
            <th scope="col">Updated</th>
            <th scope="col">Route</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => {
            const href = `/projects/${project.slug}`;
            return (
              <tr key={project.slug}>
                <th scope="row"><SmartLink href={href} onNavigate={onNavigate}>{project.name}</SmartLink></th>
                <td><StatusMark status={project.status} /></td>
                <td>{project.tags.join(" · ")}</td>
                <td><time dateTime={project.updatedAt}>{dateFormatter.format(new Date(project.updatedAt))}</time></td>
                <td><SmartLink href={href} onNavigate={onNavigate} aria-label={`Open ${project.name}`}><code>{href}</code></SmartLink></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
