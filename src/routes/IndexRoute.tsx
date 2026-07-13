import { useEffect, useState } from "react";

import { AppHeader } from "../components/AppHeader";
import { ProjectFilters, type ProjectFilterValues } from "../components/ProjectFilters";
import { ProjectList } from "../components/ProjectList";
import { projectStatuses, projectTags, queryProjects } from "../projects/registry";
import type { ProjectStatus } from "../projects/types";

export interface IndexRouteProps {
  readonly onNavigate?: (href: string) => void;
}

function filtersFromLocation(): ProjectFilterValues {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status") ?? "";
  const tag = params.get("tag") ?? "";

  return {
    search: params.get("search") ?? "",
    status: projectStatuses.includes(status as ProjectStatus) ? status as ProjectStatus : "",
    tag: projectTags.includes(tag) ? tag : "",
  };
}

export function IndexRoute({ onNavigate }: IndexRouteProps) {
  const [filters, setFilters] = useState<ProjectFilterValues>(filtersFromLocation);
  const projects = queryProjects({
    search: filters.search,
    status: filters.status || undefined,
    tag: filters.tag || undefined,
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.status) params.set("status", filters.status);
    if (filters.tag) params.set("tag", filters.tag);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }, [filters]);

  return (
    <>
      <AppHeader onNavigate={onNavigate} />
      <main className="page-shell index-page">
        <header className="index-intro">
          <p className="eyebrow">Your work, clearly organized</p>
          <h1>Project Hub</h1>
          <p>All projects, one place.</p>
        </header>
        <ProjectFilters
          {...filters}
          statuses={projectStatuses}
          tags={projectTags}
          onChange={setFilters}
          onClear={() => setFilters({ search: "", status: "", tag: "" })}
        />
        <div className="results-heading" aria-live="polite">
          <span>{projects.length} {projects.length === 1 ? "project" : "projects"}</span>
        </div>
        <ProjectList projects={projects} onNavigate={onNavigate} />
      </main>
    </>
  );
}
