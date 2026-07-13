import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProjectDetailView } from "../src/components/ProjectDetailView";
import type { ProjectDetail, ProjectSummary } from "../src/projects/types";

const summary: ProjectSummary = {
  slug: "project-hub",
  name: "Project Hub",
  summary: "A searchable catalog for independent projects.",
  status: "active",
  tags: ["catalog", "tools"],
  updatedAt: "2026-07-12T00:00:00.000Z",
};

const detail: ProjectDetail = {
  slug: "project-hub",
  description: ["Browse every project from one calm, focused index."],
  media: [],
  links: [
    { label: "Launch", href: "https://example.com", kind: "launch" },
    { label: "Repository", href: "https://github.com/example/project-hub", kind: "repository" },
  ],
};

describe("ProjectDetailView", () => {
  afterEach(cleanup);

  it("renders project identity, description, metadata, and safe external links", () => {
    render(<ProjectDetailView summary={summary} detail={detail} onNavigate={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Project Hub", level: 1 })).toBeInTheDocument();
    expect(screen.getByText(detail.description[0])).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("catalog")).toBeInTheDocument();

    for (const link of screen.getAllByRole("link", { name: /Launch|Repository/ })) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer noopener");
    }
  });

  it("uses client navigation for the index and omits an empty media region", () => {
    const onNavigate = vi.fn();
    render(<ProjectDetailView summary={summary} detail={detail} onNavigate={onNavigate} />);

    screen.getByRole("link", { name: "All projects" }).click();

    expect(onNavigate).toHaveBeenCalledWith("/");
    expect(screen.queryByRole("region", { name: "Project media" })).not.toBeInTheDocument();
  });

  it("renders supplied media with accessible captions", () => {
    render(
      <ProjectDetailView
        summary={summary}
        detail={{
          ...detail,
          media: [{ src: "/project-hub.png", alt: "Project index", caption: "Index view" }],
        }}
        onNavigate={vi.fn()}
      />,
    );

    expect(screen.getByRole("region", { name: "Project media" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Project index" })).toHaveAttribute(
      "src",
      "/project-hub.png",
    );
    expect(screen.getByText("Index view")).toBeInTheDocument();
  });
});
