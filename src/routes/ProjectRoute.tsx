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
  | { readonly status: "loading"; readonly slug: string }
  | {
      readonly status: "loaded";
      readonly slug: string;
      readonly detail: ProjectDetail | undefined;
    }
  | { readonly status: "error"; readonly slug: string };

export function ProjectRoute({ slug }: ProjectRouteProps) {
  const summary = getProjectSummary(slug);
  const [state, setState] = useState<DetailState>({ status: "loading", slug });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState({ status: "loading", slug });

    void loadProjectDetail(slug).then(
      (detail) => {
        if (current) setState({ status: "loaded", slug, detail });
      },
      () => {
        if (current) setState({ status: "error", slug });
      },
    );

    return () => {
      current = false;
    };
  }, [attempt, slug]);

  if (summary === undefined) return <NotFoundRoute />;
  if (state.slug !== slug || state.status === "loading") {
    return <p role="status">Loading project…</p>;
  }
  if (state.status === "error") {
    return (
      <main role="alert">
        <h1>Unable to load project</h1>
        <p>The project details could not be loaded. Please try again.</p>
        <button type="button" onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </button>
      </main>
    );
  }
  if (state.detail === undefined) return <NotFoundRoute />;

  return (
    <ProjectDetailView
      summary={summary}
      detail={state.detail}
      onNavigate={navigate}
    />
  );
}
