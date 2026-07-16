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
    const explorer = screen.getByRole("navigation", { name: "Project explorer" });
    expect(within(explorer).getByRole("link", { name: /Project Hub/ })).toHaveAttribute(
      "href",
      "/projects/project-hub",
    );
    expect(within(explorer).getByRole("link", { name: /Polar OS — Stage Planner/ })).toHaveAttribute(
      "href",
      "/projects/polar-os",
    );
    expect(within(explorer).getByRole("link", { name: /AI Boardroom/ })).toHaveAttribute(
      "href",
      "/projects/ai-boardroom",
    );
    expect(
      new Set(
        within(explorer)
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
    const explorer = screen.getByRole("navigation", { name: "Project explorer" });
    expect(within(explorer).getByRole("link", { name: /Polar OS — Stage Planner/ })).toBeInTheDocument();
    expect(within(explorer).queryByRole("link", { name: /Project Hub/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Featured projects" })).not.toBeInTheDocument();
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
    const explorer = screen.getByRole("navigation", { name: "Project explorer" });
    expect(within(explorer).getByRole("link", { name: /AI Boardroom/ })).toBeInTheDocument();
    expect(within(explorer).queryByRole("link", { name: /Project Hub/ })).not.toBeInTheDocument();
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

  it("defaults to a split explorer with a selected project preview", () => {
    render(<IndexRoute />);

    const explorerTab = screen.getByRole("tab", { name: "Explorer" });
    expect(explorerTab).toHaveAttribute("aria-selected", "true");

    const explorer = screen.getByRole("navigation", { name: "Project explorer" });
    const projectLinks = within(explorer).getAllByRole("link");
    expect(projectLinks).toHaveLength(11);
    expect(projectLinks[0]).toHaveAttribute("aria-current", "true");

    const preview = screen.getByRole("article", { name: "Project preview" });
    expect(within(preview).getByRole("heading", { level: 2 })).toHaveTextContent("3-Way AI Management Team");
    expect(within(preview).getByRole("link", { name: "Open 3-Way AI Management Team" })).toHaveAttribute(
      "href",
      "/projects/ai-management-team",
    );
  });

  it("switches to a table without losing active filters", () => {
    render(<IndexRoute />);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search projects" }), {
      target: { value: "production" },
    });
    fireEvent.click(screen.getByRole("tab", { name: "Table" }));

    expect(screen.getByRole("tab", { name: "Table" })).toHaveAttribute("aria-selected", "true");
    const table = screen.getByRole("table", { name: "Projects" });
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    expect(within(table).getByRole("link", { name: "Polar OS — Stage Planner" })).toHaveAttribute(
      "href",
      "/projects/polar-os",
    );
    expect(screen.getByRole("searchbox", { name: "Search projects" })).toHaveValue("production");
    expect(window.location.search).toBe("?search=production");
  });

  it("supports roving focus and selection across the view tablist", () => {
    render(<IndexRoute />);

    const explorerTab = screen.getByRole("tab", { name: "Explorer" });
    const tableTab = screen.getByRole("tab", { name: "Table" });
    expect(explorerTab).toHaveAttribute("tabindex", "0");
    expect(tableTab).toHaveAttribute("tabindex", "-1");

    explorerTab.focus();
    fireEvent.keyDown(explorerTab, { key: "ArrowRight" });
    expect(tableTab).toHaveFocus();
    expect(tableTab).toHaveAttribute("aria-selected", "true");
    expect(tableTab).toHaveAttribute("tabindex", "0");
    expect(explorerTab).toHaveAttribute("tabindex", "-1");

    fireEvent.keyDown(tableTab, { key: "ArrowLeft" });
    expect(explorerTab).toHaveFocus();
    expect(explorerTab).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(explorerTab, { key: "End" });
    expect(tableTab).toHaveFocus();
    expect(tableTab).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tableTab, { key: "Home" });
    expect(explorerTab).toHaveFocus();
    expect(explorerTab).toHaveAttribute("aria-selected", "true");
  });

  it("renders featured projects only on the unfiltered index", () => {
    render(<IndexRoute />);

    const featured = screen.getByRole("region", { name: "Featured projects" });
    expect(within(featured).getAllByRole("article")).toHaveLength(3);
    expect(within(featured).getByRole("link", { name: "Open featured project Project Hub" })).toHaveAttribute(
      "href",
      "/projects/project-hub",
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Status" }), {
      target: { value: "active" },
    });

    expect(screen.queryByRole("region", { name: "Featured projects" })).not.toBeInTheDocument();
  });

  it("exposes canonical routes as code without relying on color alone", () => {
    render(<IndexRoute />);

    const commandCenter = screen.getByRole("region", { name: "Project command center" });
    const route = within(commandCenter).getByText("/projects/ai-management-team", {
      selector: "code:not([aria-hidden='true'])",
    });
    expect(route.tagName).toBe("CODE");
    expect(within(screen.getByRole("article", { name: "Project preview" })).getByText("Building"))
      .toBeInTheDocument();
  });
});
