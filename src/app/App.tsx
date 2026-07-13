import { IndexRoute } from "../routes/IndexRoute";
import { NotFoundRoute } from "../routes/NotFoundRoute";
import { ProjectRoute } from "../routes/ProjectRoute";
import { navigate, useLocation } from "./useLocation";

const projectPath = /^\/projects\/([^/]+)\/?$/;

function decodeSlug(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

export function App() {
  const location = useLocation();
  const pathname = new URL(location, window.location.origin).pathname;

  if (pathname === "/") return <IndexRoute onNavigate={navigate} />;

  const projectMatch = projectPath.exec(pathname);
  if (projectMatch !== null) {
    const slug = decodeSlug(projectMatch[1]);
    return slug === undefined ? <NotFoundRoute /> : <ProjectRoute slug={slug} />;
  }

  return <NotFoundRoute />;
}
