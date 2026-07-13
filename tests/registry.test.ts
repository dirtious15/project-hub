import { describe, expect, it } from "vitest";

import * as registry from "../src/projects/registry";
import {
  getProjectSummary,
  projectStatuses,
  projectTags,
  projects,
  queryProjects,
} from "../src/projects/registry";

describe("project registry", () => {
  it("contains unique slugs", () => {
    const slugs = projects.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("uses alphabetical name ordering by default", () => {
    expect(projects.map(({ name }) => name)).toEqual([
      "AI Boardroom",
      "Polar OS",
      "Project Hub",
    ]);
    expect(queryProjects({}).map(({ name }) => name)).toEqual([
      "AI Boardroom",
      "Polar OS",
      "Project Hub",
    ]);
  });

  it.each([
    ["name", "pRoJeCt HuB", ["project-hub"]],
    ["summary", "PrOdUcTiOn WoRkFlOw", ["polar-os"]],
    ["tag", "GoVeRnAnCe", ["ai-boardroom"]],
  ])("searches case-insensitively by %s", (_field, search, expected) => {
    expect(queryProjects({ search }).map(({ slug }) => slug)).toEqual(expected);
  });

  it("combines status and tag filters", () => {
    expect(
      queryProjects({ status: "building", tag: "operations" }).map(
        ({ slug }) => slug,
      ),
    ).toEqual(["polar-os"]);
    expect(
      queryProjects({ status: "building", tag: "governance" }).map(
        ({ slug }) => slug,
      ),
    ).toEqual([]);
  });

  it("returns the matching summary by slug", () => {
    expect(getProjectSummary("project-hub")?.name).toBe("Project Hub");
    expect(getProjectSummary("missing-project")).toBeUndefined();
  });

  it("rejects calendar-impossible ISO timestamps", () => {
    const validateProjectSummaries = Reflect.get(
      registry,
      "validateProjectSummaries",
    ) as unknown;

    expect(validateProjectSummaries).toBeTypeOf("function");
    if (typeof validateProjectSummaries !== "function") return;

    expect(() =>
      validateProjectSummaries([
        {
          ...projects[0],
          updatedAt: "2026-02-31T00:00:00.000Z",
        },
      ]),
    ).toThrow("invalid ISO date");
  });

  it("exposes frozen records and arrays without sharing query result arrays", () => {
    const first = queryProjects({});
    const second = queryProjects({});

    expect(first).not.toBe(second);
    expect(first).not.toBe(projects);
    expect(Object.isFrozen(projects)).toBe(true);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(projects[0])).toBe(true);
    expect(Object.isFrozen(projects[0].tags)).toBe(true);
    expect(Object.isFrozen(projectStatuses)).toBe(true);
    expect(Object.isFrozen(projectTags)).toBe(true);
    expect(() => (first as unknown[]).pop()).toThrow(TypeError);
    expect(projects).toHaveLength(3);
  });
});
