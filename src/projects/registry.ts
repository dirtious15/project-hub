import type { ProjectStatus, ProjectSummary } from "./types";

const statuses: readonly ProjectStatus[] = [
  "active",
  "building",
  "paused",
  "archived",
];

export const projectStatuses = Object.freeze(statuses);

const summaryRecords: readonly ProjectSummary[] = [
  {
    slug: "project-hub",
    name: "Project Hub",
    summary: "A searchable catalog for browsing and launching independent projects.",
    status: "active",
    tags: ["catalog", "navigation", "tools"],
    updatedAt: "2026-07-12T00:00:00.000Z",
  },
  {
    slug: "polar-os",
    name: "Polar OS",
    summary: "Production workflow and planning tools for live event operations.",
    status: "building",
    tags: ["operations", "planning", "production"],
    updatedAt: "2026-07-11T00:00:00.000Z",
  },
  {
    slug: "ai-boardroom",
    name: "AI Boardroom",
    summary: "A collaborative workspace for structured AI team decisions.",
    status: "active",
    tags: ["ai", "collaboration", "governance"],
    updatedAt: "2026-07-10T00:00:00.000Z",
  },
];

function assertNonEmpty(value: string, field: string, slug: string): void {
  if (value.trim().length === 0) {
    throw new Error(`Project ${slug} has an empty ${field}`);
  }
}

function isCanonicalIsoTimestamp(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  const canonicalValue = value.includes(".") ? value : value.replace("Z", ".000Z");

  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString() === canonicalValue;
}

export function validateProjectSummaries(
  records: readonly ProjectSummary[],
): void {
  const slugs = new Set<string>();

  for (const record of records) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.slug)) {
      throw new Error(`Invalid project slug: ${record.slug}`);
    }
    if (slugs.has(record.slug)) {
      throw new Error(`Duplicate project slug: ${record.slug}`);
    }
    slugs.add(record.slug);

    assertNonEmpty(record.name, "name", record.slug);
    assertNonEmpty(record.summary, "summary", record.slug);
    if (!projectStatuses.includes(record.status)) {
      throw new Error(`Project ${record.slug} has an unrecognized status`);
    }
    if (
      record.tags.length === 0 ||
      record.tags.some((tag) => tag.trim().length === 0)
    ) {
      throw new Error(`Project ${record.slug} must have non-empty tags`);
    }
    if (!isCanonicalIsoTimestamp(record.updatedAt)) {
      throw new Error(`Project ${record.slug} has an invalid ISO date`);
    }
  }
}

validateProjectSummaries(summaryRecords);

function freezeSummary(record: ProjectSummary): Readonly<ProjectSummary> {
  return Object.freeze({ ...record, tags: Object.freeze([...record.tags]) });
}

function byName(left: ProjectSummary, right: ProjectSummary): number {
  return left.name.localeCompare(right.name);
}

export const projects: readonly Readonly<ProjectSummary>[] = Object.freeze(
  summaryRecords.map(freezeSummary).sort(byName),
);

export const projectTags: readonly string[] = Object.freeze(
  [...new Set(projects.flatMap(({ tags }) => tags))].sort((left, right) =>
    left.localeCompare(right),
  ),
);

export function getProjectSummary(
  slug: string,
): Readonly<ProjectSummary> | undefined {
  return projects.find((project) => project.slug === slug);
}

export interface ProjectQuery {
  readonly search?: string;
  readonly status?: ProjectStatus;
  readonly tag?: string;
}

export function queryProjects({
  search = "",
  status,
  tag,
}: ProjectQuery): readonly Readonly<ProjectSummary>[] {
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const normalizedTag = tag?.trim().toLocaleLowerCase();

  const matches = projects.filter((project) => {
    const searchable = [project.name, project.summary, ...project.tags]
      .join(" ")
      .toLocaleLowerCase();
    const hasSearch =
      normalizedSearch.length === 0 || searchable.includes(normalizedSearch);
    const hasStatus = status === undefined || project.status === status;
    const hasTag =
      normalizedTag === undefined ||
      normalizedTag.length === 0 ||
      project.tags.some((projectTag) =>
        projectTag.toLocaleLowerCase().includes(normalizedTag),
      );

    return hasSearch && hasStatus && hasTag;
  });

  return Object.freeze(matches.sort(byName));
}
