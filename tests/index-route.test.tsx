import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { IndexRoute } from "../src/routes/IndexRoute";

describe("IndexRoute", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  afterEach(cleanup);

  it("renders every project with a canonical detail link", () => {
    render(<IndexRoute />);

    expect(screen.getByRole("heading", { name: "Project Hub", level: 1 })).toBeInTheDocument();
    expect(screen.queryByText(/your work, clearly organized/i)).not.toBeInTheDocument();
    expect(screen.getByText("11 projects")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Project Hub" })).toHaveAttribute(
      "href",
      "/projects/project-hub",
    );
    expect(screen.getByRole("link", { name: "Polar OS — Stage Planner" })).toHaveAttribute(
      "href",
      "/projects/polar-os",
    );
    expect(screen.getByRole("link", { name: "AI Boardroom" })).toHaveAttribute(
      "href",
      "/projects/ai-boardroom",
    );
    expect(
      new Set(
        screen
          .getAllByRole("link")
          .map((link) => link.getAttribute("href"))
          .filter((href) => href?.startsWith("/projects/")),
      ).size,
    ).toBe(11);
  });

  it("narrows projects by search and restores them when cleared", () => {
    render(<IndexRoute />);

    const search = screen.getByRole("searchbox", { name: "Search projects" });
    fireEvent.change(search, { target: { value: "production" } });

    expect(screen.getByText("1 project")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Polar OS — Stage Planner" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Project Hub" })).not.toBeInTheDocument();
    expect(window.location.search).toBe("?search=production");

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getByText("11 projects")).toBeInTheDocument();
    expect(search).toHaveValue("");
    expect(window.location.search).toBe("");
  });

  it("combines status and tag filters", () => {
    render(<IndexRoute />);

    fireEvent.change(screen.getByRole("combobox", { name: "Status" }), {
      target: { value: "active" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Tag" }), {
      target: { value: "governance" },
    });

    expect(screen.getByText("1 project")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "AI Boardroom" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Project Hub" })).not.toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("status")).toBe("active");
    expect(new URLSearchParams(window.location.search).get("tag")).toBe("governance");
  });

  it("initializes controls from valid query parameters", () => {
    window.history.replaceState(null, "", "/?search=ai&status=active&tag=governance");

    render(<IndexRoute />);

    expect(screen.getByRole("searchbox", { name: "Search projects" })).toHaveValue("ai");
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveValue("active");
    expect(screen.getByRole("combobox", { name: "Tag" })).toHaveValue("governance");
    const list = screen.getByRole("list", { name: "Projects" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
  });
});
