import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";

import { App } from "../src/app/App";
import { navigate } from "../src/app/useLocation";
import * as detailViews from "../src/components/ProjectDetailView";
import * as loaders from "../src/projects/loaders";
import type { ProjectDetail } from "../src/projects/types";
import { ProjectRoute } from "../src/routes/ProjectRoute";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

function detail(slug: string, description: string): ProjectDetail {
  return { slug, description: [description], media: [], links: [] };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("application routing", () => {
  it("renders verified Project Hub media and links", async () => {
    window.history.replaceState(null, "", "/projects/project-hub");

    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(/loading/i);
    expect(await screen.findByRole("heading", { name: "Project Hub" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Launch" })).toHaveAttribute(
      "href",
      "https://project-hub-topaz-one.vercel.app",
    );
    expect(screen.getByRole("link", { name: "Repository" })).toHaveAttribute(
      "href",
      "https://github.com/dirtious15/project-hub",
    );
    expect(
      screen.getByRole("img", {
        name: /Project Hub catalog showing featured projects/i,
      }),
    ).toHaveAttribute("src", "/media/project-hub/catalog.png");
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

  it("renders not found for a malformed encoded slug", () => {
    window.history.replaceState(null, "", "/projects/%E0%A4%A");

    render(<App />);

    expect(screen.getByRole("heading", { name: /not found/i })).toBeVisible();
  });
});

describe("project route loading", () => {
  it("never renders a prior or stale detail under a newer slug", async () => {
    const projectHub = deferred<ProjectDetail | undefined>();
    const polarOs = deferred<ProjectDetail | undefined>();
    const aiBoardroom = deferred<ProjectDetail | undefined>();
    const promises = {
      "project-hub": projectHub,
      "polar-os": polarOs,
      "ai-boardroom": aiBoardroom,
    };
    vi.spyOn(loaders, "loadProjectDetail").mockImplementation(
      (slug) => promises[slug as keyof typeof promises].promise,
    );
    const viewSpy = vi.spyOn(detailViews, "ProjectDetailView");
    const { rerender } = render(<ProjectRoute slug="project-hub" />);

    await act(async () => {
      projectHub.resolve(detail("project-hub", "Project Hub detail"));
    });
    expect(screen.getByText("Project Hub detail")).toBeVisible();
    viewSpy.mockClear();

    rerender(<ProjectRoute slug="polar-os" />);

    expect(
      viewSpy.mock.calls.some(
        ([props]) => props.summary.slug !== props.detail.slug,
      ),
    ).toBe(false);
    expect(screen.getByRole("status")).toHaveTextContent(/loading/i);

    rerender(<ProjectRoute slug="ai-boardroom" />);
    await act(async () => {
      polarOs.resolve(detail("polar-os", "Stale Polar OS detail"));
    });
    expect(screen.queryByText("Stale Polar OS detail")).not.toBeInTheDocument();

    await act(async () => {
      aiBoardroom.resolve(detail("ai-boardroom", "AI Boardroom detail"));
    });
    expect(screen.getByText("AI Boardroom detail")).toBeVisible();
  });

  it("renders an error state and retries after a detail import rejects", async () => {
    const projectDetail = detail("project-hub", "Recovered project detail");
    vi.spyOn(loaders, "loadProjectDetail")
      .mockRejectedValueOnce(new Error("chunk failed"))
      .mockResolvedValueOnce(projectDetail);

    render(<ProjectRoute slug="project-hub" />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /unable to load project/i,
    );
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));

    expect(await screen.findByText("Recovered project detail")).toBeVisible();
  });
});
