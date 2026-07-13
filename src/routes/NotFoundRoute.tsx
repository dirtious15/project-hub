import { navigate } from "../app/useLocation";

export function NotFoundRoute() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>The project or page you requested does not exist.</p>
      <a
        href="/"
        onClick={(event) => {
          event.preventDefault();
          navigate("/");
        }}
      >
        Back to projects
      </a>
    </main>
  );
}
