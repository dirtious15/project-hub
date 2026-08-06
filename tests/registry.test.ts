import { describe, expect, it } from "vitest";

import * as registry from "../src/projects/registry";
import {
  getProjectSummary,
  projectStatuses,
  projectTags,
  projects,
  queryProjects,
} from "../src/projects/registry";

const intendedSlugs = [
  "affiliate-skills",
  "ai-boardroom",
  "ai-management-team",
  "braille-token-gateway",
  "d3rti-hive",
  "d3rti-umbrella-fx",
  "moneyprinter-v2",
  "mora-door-v2",
  "phase6-multi-llm",
  "polar-os",
  "project-hub",
  "tradingview-moonbase",
] as const;

describe("project registry", () => {
  it("contains unique slugs", () => {
    const slugs = projects.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("contains the complete project catalog", () => {
    expect(projects.map(({ slug }) => slug).sort()).toEqual(intendedSlugs);
  });

  it("maps every slug to a unique canonical detail route", () => {
    const routes = projects.map(({ slug }) => `/projects/${slug}`);

    expect(new Set(routes).size).toBe(intendedSlugs.length);
    expect(
      routes.every((route) =>
        /^\/projects\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route),
      ),
    ).toBe(true);
  });

  it("uses alphabetical name ordering by default", () => {
    expect(projects.map(({ name }) => name)).toEqual([
      "3-Way AI Management Team",
      "Affiliate Skills",
      "AI Boardroom",
      "Braille Token Gateway",
      "D3RTI Hive",
      "d3rti Umbrella FX",
      "MoneyPrinter V2",
      "Mora Door v2",
      "Phase 6 — Multi-LLM Orchestration",
      "Polar OS — Stage Planner",
      "Project Hub",
      "TradingView - MoonBase",
    ]);
    expect(queryProjects({}).map(({ name }) => name)).toEqual(
      projects.map(({ name }) => name),
    );
  });

  it.each([
    ["name", "pRoJeCt HuB", ["project-hub"]],
    ["summary", "PrOdUcTiOn WoRkFlOw", ["polar-os"]],
    ["tag", "GoVeRnAnCe", ["ai-boardroom"]],
    ["status", "BuIlDiNg", ["ai-management-team", "d3rti-hive", "d3rti-umbrella-fx", "polar-os", "tradingview-moonbase"]],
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

  it("defines a deterministic featured project order in registry metadata", () => {
    expect(
      projects
        .filter(({ featuredRank }) => featuredRank !== undefined)
        .sort((left, right) => left.featuredRank! - right.featuredRank!)
        .map(({ slug, featuredRank }) => [featuredRank, slug]),
    ).toEqual([
      [1, "project-hub"],
      [2, "polar-os"],
      [3, "ai-boardroom"],
    ]);
  });

  it("rejects duplicate featured ranks", () => {
    const validateProjectSummaries = Reflect.get(
      registry,
      "validateProjectSummaries",
    ) as unknown;

    expect(validateProjectSummaries).toBeTypeOf("function");
    if (typeof validateProjectSummaries !== "function") return;

    expect(() =>
      validateProjectSummaries([
        { ...projects[0], featuredRank: 1 },
        { ...projects[1], featuredRank: 1 },
      ]),
    ).toThrow("Duplicate featured rank: 1");
  });

  it.each([0, -1])("rejects a non-positive featured rank of %s", (featuredRank) => {
    const validateProjectSummaries = Reflect.get(
      registry,
      "validateProjectSummaries",
    ) as unknown;

    expect(validateProjectSummaries).toBeTypeOf("function");
    if (typeof validateProjectSummaries !== "function") return;

    expect(() =>
      validateProjectSummaries([{ ...projects[0], featuredRank }]),
    ).toThrow("invalid featured rank");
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
    expect(projects).toHaveLength(12);
  });
});
