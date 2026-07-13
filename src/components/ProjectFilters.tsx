import type { ProjectStatus } from "../projects/types";

export interface ProjectFilterValues {
  readonly search: string;
  readonly status: ProjectStatus | "";
  readonly tag: string;
}

interface ProjectFiltersProps extends ProjectFilterValues {
  readonly statuses: readonly ProjectStatus[];
  readonly tags: readonly string[];
  readonly onChange: (filters: ProjectFilterValues) => void;
  readonly onClear: () => void;
}

function labelStatus(status: ProjectStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function ProjectFilters({
  search,
  status,
  tag,
  statuses,
  tags,
  onChange,
  onClear,
}: ProjectFiltersProps) {
  const hasFilters = search !== "" || status !== "" || tag !== "";

  return (
    <section className="filters" aria-label="Project filters">
      <label className="search-control">
        <span className="sr-only">Search projects</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m16.25 16.25 4 4" />
        </svg>
        <input
          type="search"
          value={search}
          placeholder="Search projects"
          onChange={(event) => onChange({ search: event.target.value, status, tag })}
        />
      </label>

      <div className="filter-row">
        <label className="select-control">
          <span>Status</span>
          <select
            aria-label="Status"
            value={status}
            onChange={(event) =>
              onChange({ search, status: event.target.value as ProjectStatus | "", tag })
            }
          >
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>{labelStatus(item)}</option>
            ))}
          </select>
        </label>

        <label className="select-control">
          <span>Tags</span>
          <select
            aria-label="Tag"
            value={tag}
            onChange={(event) => onChange({ search, status, tag: event.target.value })}
          >
            <option value="">All tags</option>
            {tags.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>

        <button className="clear-button" type="button" onClick={onClear} disabled={!hasFilters}>
          Clear filters
        </button>
      </div>
    </section>
  );
}
