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
    summary: "A searchable catalog for browsing independent projects by URL.",
    status: "active",
    tags: ["react", "typescript", "vite", "catalog"],
    updatedAt: "2026-07-13T05:37:58.000Z",
    featuredRank: 1,
  },
  {
    slug: "polar-os",
    name: "Polar OS — Stage Planner",
    summary: "A production workflow for venue layout and cable planning.",
    status: "building",
    tags: ["react", "typescript", "three.js", "operations", "planning", "production"],
    updatedAt: "2026-07-10T04:41:32.000Z",
    featuredRank: 2,
  },
  {
    slug: "ai-boardroom",
    name: "AI Boardroom",
    summary: "A multi-model council room for structured discussions and code review.",
    status: "active",
    tags: ["react", "typescript", "vite", "ai", "governance"],
    updatedAt: "2026-06-18T03:07:48.963Z",
    featuredRank: 3,
  },
  {
    slug: "ai-management-team",
    name: "3-Way AI Management Team",
    summary: "A file-centered workspace for coordinating human and AI contributors.",
    status: "building",
    tags: ["powershell", "markdown", "json", "ai", "collaboration"],
    updatedAt: "2026-06-16T11:15:23.574Z",
  },
  {
    slug: "braille-token-gateway",
    name: "Braille Token Gateway",
    summary: "A lossless phrase codec for reducing repeated AI-session language.",
    status: "active",
    tags: ["node.js", "typescript", "pnpm", "vitest", "ai"],
    updatedAt: "2026-07-13T23:19:10.000Z",
  },
  {
    slug: "d3rti-umbrella-fx",
    name: "d3rti Umbrella FX",
    summary: "Cross-platform control for networked LED umbrellas and wearable props.",
    status: "building",
    tags: ["flutter", "dart", "ble", "wi-fi", "lighting"],
    updatedAt: "2026-06-04T02:46:29.000Z",
  },
  {
    slug: "mora-door-v2",
    name: "Mora Door v2",
    summary: "A showroom and quote website for door hardware and installation services.",
    status: "active",
    tags: ["html", "css", "javascript", "netlify"],
    updatedAt: "2026-07-06T22:23:31.000Z",
  },
  {
    slug: "moneyprinter-v2",
    name: "MoneyPrinter V2",
    summary:
      "A local automation toolkit for YouTube Shorts, Twitter, affiliate campaigns, and outreach.",
    status: "active",
    tags: ["python", "automation", "youtube", "twitter", "ollama"],
    updatedAt: "2026-06-14T08:36:15.000Z",
  },
  {
    slug: "tradingview-moonbase",
    name: "TradingView - MoonBase",
    summary: "A desktop market widget and cloud-worker monorepo with shared services.",
    status: "building",
    tags: ["typescript", "react", "electron", "cloudflare", "turborepo"],
    updatedAt: "2026-07-11T17:15:55.000Z",
  },
  {
    slug: "affiliate-skills",
    name: "Affiliate Skills",
    summary: "Scheduled Claude skills for affiliate research, writing, and grading.",
    status: "active",
    tags: ["claude", "markdown", "automation", "affiliate"],
    updatedAt: "2026-07-05T10:13:43.000Z",
  },
  {
    slug: "d3rti-hive",
    name: "D3RTI Hive",
    summary: "A local-first Obsidian knowledge and coordination vault.",
    status: "building",
    tags: ["python", "obsidian", "knowledge", "local-first"],
    updatedAt: "2026-07-13T07:16:47.000Z",
  },
  {
    slug: "phase6-multi-llm",
    name: "Phase 6 — Multi-LLM Orchestration",
    summary: "Cost-aware task routing across Claude and multiple worker models.",
    status: "active",
    tags: ["node.js", "typescript", "ai", "orchestration"],
    updatedAt: "2026-06-16T20:10:08.811Z",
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
  const featuredRanks = new Set<number>();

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
    if (record.featuredRank !== undefined) {
      if (!Number.isInteger(record.featuredRank) || record.featuredRank <= 0) {
        throw new Error(`Project ${record.slug} has an invalid featured rank`);
      }
      if (featuredRanks.has(record.featuredRank)) {
        throw new Error(`Duplicate featured rank: ${record.featuredRank}`);
      }
      featuredRanks.add(record.featuredRank);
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
    const searchable = [project.name, project.summary, project.status, ...project.tags]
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
