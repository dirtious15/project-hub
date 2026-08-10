import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProjectDetailView } from "../src/components/ProjectDetailView";
import { SmartLink } from "../src/components/SmartLink";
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
    const media = screen.getByRole("img", { name: "Project index" });
    expect(media).toHaveAttribute("src", "/project-hub.png");
    expect(media).toHaveAttribute("loading", "lazy");
    expect(media).toHaveAttribute("decoding", "async");
    expect(screen.getByText("Index view")).toBeInTheDocument();
  });

  it("omits the project links navigation when no links are supplied", () => {
    render(
      <ProjectDetailView
        summary={summary}
        detail={{ ...detail, links: [] }}
        onNavigate={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Project links" }),
    ).not.toBeInTheDocument();
  });
});

describe("SmartLink", () => {
  afterEach(cleanup);

  it("intercepts only unmodified primary clicks targeting the current context", () => {
    const onNavigate = vi.fn();
    render(
      <>
        <SmartLink href="#destination" onNavigate={onNavigate}>Current context</SmartLink>
        <SmartLink href="#self" target="_self" onNavigate={onNavigate}>Explicit self</SmartLink>
        <SmartLink href="#new-tab" target="_blank" onNavigate={onNavigate}>New tab</SmartLink>
        <SmartLink href="#download" download="project.txt" onNavigate={onNavigate}>Download</SmartLink>
      </>,
    );

    expect(fireEvent.click(screen.getByRole("link", { name: "Current context" }))).toBe(false);
    expect(fireEvent.click(screen.getByRole("link", { name: "Explicit self" }))).toBe(false);
    expect(onNavigate).toHaveBeenNthCalledWith(1, "#destination");
    expect(onNavigate).toHaveBeenNthCalledWith(2, "#self");
    onNavigate.mockClear();

    const currentContext = screen.getByRole("link", { name: "Current context" });
    expect(fireEvent.click(currentContext, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(currentContext, { metaKey: true })).toBe(true);
    expect(fireEvent.click(currentContext, { shiftKey: true })).toBe(true);
    expect(fireEvent.click(currentContext, { altKey: true })).toBe(true);
    expect(fireEvent.click(currentContext, { button: 1 })).toBe(true);
    expect(fireEvent.click(screen.getByRole("link", { name: "New tab" }))).toBe(true);
    expect(fireEvent.click(screen.getByRole("link", { name: "Download" }))).toBe(true);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not allow consumer props to weaken external-link safety", () => {
    render(
      <SmartLink href="https://example.com" target="_self" rel="opener" onNavigate={vi.fn()}>
        External project
      </SmartLink>,
    );

    const link = screen.getByRole("link", { name: "External project" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("treats protocol-relative URLs as safe external links", () => {
    render(
      <SmartLink href="//example.com/project" target="_self" rel="opener" onNavigate={vi.fn()}>
        Protocol-relative project
      </SmartLink>,
    );

    const link = screen.getByRole("link", { name: "Protocol-relative project" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
  });
});
