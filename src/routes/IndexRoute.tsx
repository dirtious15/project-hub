import { useEffect, useState, type KeyboardEvent } from "react";

import { AppHeader } from "../components/AppHeader";
import { CommandPalette } from "../components/CommandPalette";
import { FeaturedProjects } from "../components/FeaturedProjects";
import { ProjectExplorer } from "../components/ProjectExplorer";
import { ProjectFilters, type ProjectFilterValues } from "../components/ProjectFilters";
import { ProjectTable } from "../components/ProjectTable";
import { projects as allProjects, projectStatuses, projectTags, queryProjects } from "../projects/registry";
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
  const [view, setView] = useState<"explorer" | "table">("explorer");
  const projects = queryProjects({
    search: filters.search,
    status: filters.status || undefined,
    tag: filters.tag || undefined,
  });
  const hasFilters = filters.search.trim() !== "" || filters.status !== "" || filters.tag !== "";

  function selectView(nextView: "explorer" | "table"): void {
    setView(nextView);
    document.getElementById(`${nextView}-tab`)?.focus();
  }

  function handleViewKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    let nextView: "explorer" | "table" | undefined;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      nextView = view === "explorer" ? "table" : "explorer";
    }
    if (event.key === "Home") nextView = "explorer";
    if (event.key === "End") nextView = "table";
    if (nextView === undefined) return;

    event.preventDefault();
    selectView(nextView);
  }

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
          <div>
            <h1>Project Hub</h1>
            <p>All projects, one place.</p>
          </div>
          <CommandPalette onNavigate={onNavigate} />
        </header>
        <ProjectFilters
          {...filters}
          statuses={projectStatuses}
          tags={projectTags}
          onChange={setFilters}
          onClear={() => setFilters({ search: "", status: "", tag: "" })}
        />
        {!hasFilters ? <FeaturedProjects projects={allProjects} onNavigate={onNavigate} /> : null}
        <div className="index-toolbar">
          <div className="results-heading" aria-live="polite">
            <span>{projects.length} {projects.length === 1 ? "project" : "projects"}</span>
          </div>
          <div className="view-tabs" role="tablist" aria-label="Project views">
            <button
              className="view-tab"
              type="button"
              role="tab"
              aria-selected={view === "explorer"}
              tabIndex={view === "explorer" ? 0 : -1}
              aria-controls="explorer-panel"
              id="explorer-tab"
              onClick={() => setView("explorer")}
              onKeyDown={handleViewKeyDown}
            >
              Explorer
            </button>
            <button
              className="view-tab"
              type="button"
              role="tab"
              aria-selected={view === "table"}
              tabIndex={view === "table" ? 0 : -1}
              aria-controls="table-panel"
              id="table-tab"
              onClick={() => setView("table")}
              onKeyDown={handleViewKeyDown}
            >
              Table
            </button>
          </div>
        </div>
        {view === "explorer" ? (
          <div id="explorer-panel" role="tabpanel" aria-labelledby="explorer-tab">
            <ProjectExplorer projects={projects} onNavigate={onNavigate} />
          </div>
        ) : (
          <div id="table-panel" role="tabpanel" aria-labelledby="table-tab">
            <ProjectTable projects={projects} onNavigate={onNavigate} />
          </div>
        )}
      </main>
    </>
  );
}
