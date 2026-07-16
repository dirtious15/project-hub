import { useEffect, useState } from "react";

import type { ProjectSummary } from "../projects/types";
import { SmartLink } from "./SmartLink";
import { StatusMark } from "./StatusMark";

interface ProjectExplorerProps {
  readonly projects: readonly Readonly<ProjectSummary>[];
  readonly onNavigate?: (href: string) => void;
}

export function ProjectExplorer({ projects, onNavigate }: ProjectExplorerProps) {
  const [selectedSlug, setSelectedSlug] = useState(() => projects[0]?.slug ?? "");
  const selected = projects.find(({ slug }) => slug === selectedSlug) ?? projects[0];

  useEffect(() => {
    if (selected !== undefined && selected.slug !== selectedSlug) {
      setSelectedSlug(selected.slug);
    }
  }, [selected, selectedSlug]);

  if (selected === undefined) {
    return <p className="empty-state">No projects match these filters.</p>;
  }

  return (
    <section className="explorer-layout" aria-label="Project command center">
      <nav className="explorer-list" aria-label="Project explorer">
        <ul aria-label="Projects">
          {projects.map((project) => {
            const href = `/projects/${project.slug}`;
            const isSelected = project.slug === selected.slug;

            return (
              <li key={project.slug} className={isSelected ? "explorer-item is-selected" : "explorer-item"}>
                <SmartLink
                  href={href}
                  onNavigate={onNavigate}
                  aria-current={isSelected ? "true" : undefined}
                  onFocus={() => setSelectedSlug(project.slug)}
                  onMouseEnter={() => setSelectedSlug(project.slug)}
                >
                  <span>{project.name}</span>
                  <code aria-hidden="true">{href}</code>
                </SmartLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <article className="explorer-preview" aria-label="Project preview">
        <div className="explorer-preview__heading">
          <p className="eyebrow">Selected project</p>
          <StatusMark status={selected.status} />
        </div>
        <h2>{selected.name}</h2>
        <p>{selected.summary}</p>
        <div className="tag-list" aria-label={`${selected.name} tags`}>
          {selected.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        <SmartLink
          className="canonical-link explorer-preview__link"
          href={`/projects/${selected.slug}`}
          onNavigate={onNavigate}
          aria-label={`Open ${selected.name}`}
        >
          Open project <span aria-hidden="true">↗</span>
          <code>/projects/{selected.slug}</code>
        </SmartLink>
      </article>
    </section>
  );
}
