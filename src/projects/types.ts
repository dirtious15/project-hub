export type ProjectStatus = "active" | "building" | "paused" | "archived";

export interface ProjectSummary {
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  readonly status: ProjectStatus;
  readonly tags: readonly string[];
  readonly updatedAt: string;
  readonly featuredRank?: number;
  readonly thumbnail?: string;
}

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
  readonly kind: "launch" | "repository" | "documentation" | "other";
}

export interface ProjectMedia {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

export interface ProjectDetail {
  readonly slug: string;
  readonly description: readonly string[];
  readonly media: readonly ProjectMedia[];
  readonly links: readonly ProjectLink[];
}
