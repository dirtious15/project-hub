import type { ProjectDetail } from "./types";

type ProjectDetailLoader = () => Promise<{ default: ProjectDetail }>;

const detailLoaders: Readonly<Record<string, ProjectDetailLoader>> = {
  "project-hub": () => import("./details/project-hub"),
  "polar-os": () => import("./details/polar-os"),
  "ai-boardroom": () => import("./details/ai-boardroom"),
};

export async function loadProjectDetail(
  slug: string,
): Promise<ProjectDetail | undefined> {
  const loader = detailLoaders[slug];

  if (loader === undefined) return undefined;

  const module = await loader();
  return module.default;
}
