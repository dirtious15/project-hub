import type { ProjectSummary } from "../projects/types";
import { ProjectCard } from "./ProjectCard";

interface ProjectListProps {
  readonly projects: readonly Readonly<ProjectSummary>[];
  readonly onNavigate?: (href: string) => void;
}

export function ProjectList({ projects, onNavigate }: ProjectListProps) {
  if (projects.length === 0) {
    return <p className="empty-state">No projects match these filters.</p>;
  }

  return (
    <ul className="project-list" aria-label="Projects">
      {projects.map((project) => (
        <li key={project.slug}><ProjectCard project={project} onNavigate={onNavigate} /></li>
      ))}
    </ul>
  );
}
