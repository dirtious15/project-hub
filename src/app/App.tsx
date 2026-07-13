import { IndexRoute } from "../routes/IndexRoute";
import { NotFoundRoute } from "../routes/NotFoundRoute";
import { ProjectRoute } from "../routes/ProjectRoute";
import { navigate, useLocation } from "./useLocation";

const projectPath = /^\/projects\/([^/]+)\/?$/;

export function App() {
  const location = useLocation();
  const pathname = new URL(location, window.location.origin).pathname;

  if (pathname === "/") return <IndexRoute onNavigate={navigate} />;

  const projectMatch = projectPath.exec(pathname);
  if (projectMatch !== null) {
    return <ProjectRoute slug={decodeURIComponent(projectMatch[1])} />;
  }

  return <NotFoundRoute />;
}
