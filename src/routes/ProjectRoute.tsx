import { useEffect, useState } from "react";

import { navigate } from "../app/useLocation";
import { ProjectDetailView } from "../components/ProjectDetailView";
import { loadProjectDetail } from "../projects/loaders";
import { getProjectSummary } from "../projects/registry";
import type { ProjectDetail } from "../projects/types";
import { NotFoundRoute } from "./NotFoundRoute";

interface ProjectRouteProps {
  readonly slug: string;
}

type DetailState =
  | { readonly status: "loading" }
  | { readonly status: "loaded"; readonly detail: ProjectDetail | undefined };

export function ProjectRoute({ slug }: ProjectRouteProps) {
  const summary = getProjectSummary(slug);
  const [state, setState] = useState<DetailState>({ status: "loading" });

  useEffect(() => {
    let current = true;
    setState({ status: "loading" });

    void loadProjectDetail(slug).then((detail) => {
      if (current) setState({ status: "loaded", detail });
    });

    return () => {
      current = false;
    };
  }, [slug]);

  if (summary === undefined) return <NotFoundRoute />;
  if (state.status === "loading") return <p role="status">Loading project…</p>;
  if (state.detail === undefined) return <NotFoundRoute />;

  return (
    <ProjectDetailView
      summary={summary}
      detail={state.detail}
      onNavigate={navigate}
    />
  );
}
