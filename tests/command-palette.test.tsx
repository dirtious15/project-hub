import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CommandPalette } from "../src/components/CommandPalette";

describe("CommandPalette", () => {
  afterEach(cleanup);

  it("opens from its trigger and filters canonical project links", () => {
    render(<CommandPalette />);

    fireEvent.click(screen.getByRole("button", { name: "Open command palette" }));

    const dialog = screen.getByRole("dialog", { name: "Find a project" });
    const search = within(dialog).getByRole("searchbox", { name: "Search all projects" });
    expect(search).toHaveFocus();

    fireEvent.change(search, { target: { value: "governance" } });

    const results = within(dialog).getByRole("list", { name: "Command results" });
    expect(within(results).getAllByRole("listitem")).toHaveLength(1);
    expect(within(results).getByRole("link", { name: /AI Boardroom/ })).toHaveAttribute(
      "href",
      "/projects/ai-boardroom",
    );
    expect(within(results).queryByRole("link", { name: /Project Hub/ })).not.toBeInTheDocument();
  });

  it("opens with the keyboard shortcut and closes with Escape", () => {
    render(<CommandPalette />);

    const trigger = screen.getByRole("button", { name: "Open command palette" });
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Find a project" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog", { name: "Find a project" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("wraps focus forward and backward inside the modal", () => {
    render(<CommandPalette />);

    fireEvent.click(screen.getByRole("button", { name: "Open command palette" }));
    const dialog = screen.getByRole("dialog", { name: "Find a project" });
    const search = within(dialog).getByRole("searchbox", { name: "Search all projects" });
    const projectLinks = within(dialog).getAllByRole("link");
    const lastProjectLink = projectLinks[projectLinks.length - 1];

    lastProjectLink.focus();
    fireEvent.keyDown(lastProjectLink, { key: "Tab" });
    expect(search).toHaveFocus();

    search.focus();
    fireEvent.keyDown(search, { key: "Tab", shiftKey: true });
    expect(lastProjectLink).toHaveFocus();
  });

  it("shows an explicit empty state", () => {
    render(<CommandPalette />);

    fireEvent.click(screen.getByRole("button", { name: "Open command palette" }));
    const dialog = screen.getByRole("dialog", { name: "Find a project" });
    fireEvent.change(within(dialog).getByRole("searchbox", { name: "Search all projects" }), {
      target: { value: "no-such-project-value" },
    });

    expect(within(dialog).getByText("No matching projects.")).toBeInTheDocument();
    expect(within(dialog).queryByRole("link")).not.toBeInTheDocument();
  });

  it("navigates through a result and closes the dialog", () => {
    const onNavigate = vi.fn();
    render(<CommandPalette onNavigate={onNavigate} />);

    fireEvent.click(screen.getByRole("button", { name: "Open command palette" }));
    const dialog = screen.getByRole("dialog", { name: "Find a project" });
    fireEvent.change(within(dialog).getByRole("searchbox", { name: "Search all projects" }), {
      target: { value: "Braille" },
    });
    fireEvent.click(within(dialog).getByRole("link", { name: /Braille Token Gateway/ }));

    expect(onNavigate).toHaveBeenCalledWith("/projects/braille-token-gateway");
    expect(screen.queryByRole("dialog", { name: "Find a project" })).not.toBeInTheDocument();
  });
});
