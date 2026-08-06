import type { ProjectDetail } from "./types";

type ProjectDetailLoader = () => Promise<{ default: ProjectDetail }>;

const detailLoaders: Readonly<Record<string, ProjectDetailLoader>> = {
  "affiliate-skills": () => import("./details/affiliate-skills"),
  "ai-boardroom": () => import("./details/ai-boardroom"),
  "ai-management-team": () => import("./details/ai-management-team"),
  "braille-token-gateway": () => import("./details/braille-token-gateway"),
  "d3rti-hive": () => import("./details/d3rti-hive"),
  "d3rti-umbrella-fx": () => import("./details/d3rti-umbrella-fx"),
  "mora-door-v2": () => import("./details/mora-door-v2"),
  "moneyprinter-v2": () => import("./details/moneyprinter-v2"),
  "phase6-multi-llm": () => import("./details/phase6-multi-llm"),
  "polar-os": () => import("./details/polar-os"),
  "project-hub": () => import("./details/project-hub"),
  "tradingview-moonbase": () => import("./details/tradingview-moonbase"),
};

export async function loadProjectDetail(
  slug: string,
): Promise<ProjectDetail | undefined> {
  const loader = detailLoaders[slug];

  if (loader === undefined) return undefined;

  const module = await loader();
  return module.default;
}
