import { cleanup, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";

import { App } from "../src/app/App";
import { navigate } from "../src/app/useLocation";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("application routing", () => {
  it("renders a project name and its links after loading", async () => {
    window.history.replaceState(null, "", "/projects/project-hub");

    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(/loading/i);
    expect(await screen.findByRole("heading", { name: "Project Hub" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Repository" })).toHaveAttribute(
      "href",
      "https://github.com/",
    );
  });

  it("renders the not-found view for unknown routes", () => {
    window.history.replaceState(null, "", "/somewhere-else");

    render(<App />);

    expect(screen.getByRole("heading", { name: /not found/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /back to projects/i })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("updates the route and emits one navigation event", async () => {
    window.history.replaceState(null, "", "/somewhere-else");
    render(<App />);
    let navigationEvents = 0;
    const countNavigation = () => navigationEvents += 1;
    window.addEventListener("projecthub:navigate", countNavigation);

    navigate("/projects/project-hub");

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Project Hub" })).toBeVisible(),
    );
    expect(window.location.pathname).toBe("/projects/project-hub");
    expect(navigationEvents).toBe(1);
    window.removeEventListener("projecthub:navigate", countNavigation);
  });

  it("renders not found for an unknown project slug", async () => {
    window.history.replaceState(null, "", "/projects/missing-project");

    render(<App />);

    expect(await screen.findByRole("heading", { name: /not found/i })).toBeVisible();
  });
});
