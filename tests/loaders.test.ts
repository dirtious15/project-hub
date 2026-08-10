import { describe, expect, it } from "vitest";

import { loadProjectDetail } from "../src/projects/loaders";
import { projects } from "../src/projects/registry";

describe("project detail loaders", () => {
  it("loads detail matching a known slug", async () => {
    const detail = await loadProjectDetail("project-hub");

    expect(detail?.slug).toBe("project-hub");
  });

  it("returns undefined for an unknown slug", async () => {
    await expect(loadProjectDetail("missing-project")).resolves.toBeUndefined();
  });

  it("provides a detail loader for every project summary", async () => {
    const details = await Promise.all(
      projects.map(({ slug }) => loadProjectDetail(slug)),
    );

    expect(details.map((detail) => detail?.slug)).toEqual(
      projects.map(({ slug }) => slug),
    );
  });

  it("exposes only verified, normalized repository links", async () => {
    const expectedRepositories: Readonly<Record<string, string>> = {
      "affiliate-skills": "https://github.com/dirtious15/affiliate-skills",
      "braille-token-gateway": "https://github.com/dirtious15/braille-token-gateway",
      "d3rti-umbrella-fx": "https://github.com/dirtious15/d3rti-umbrella-fx",
      "mora-door-v2": "https://github.com/dirtious15/mora-door-v2",
      "moneyprinter-v2": "https://github.com/FujiwaraChoki/MoneyPrinterV2",
      "polar-os": "https://github.com/dirtious15/polar-os",
      "project-hub": "https://github.com/dirtious15/project-hub",
    };

    for (const { slug } of projects) {
      const detail = await loadProjectDetail(slug);
      const links = detail?.links ?? [];
      const repositoryLinks = links.filter(({ kind }) => kind === "repository");
      const expectedRepository = expectedRepositories[slug];

      if (expectedRepository === undefined) {
        expect(repositoryLinks, `${slug} should not invent a repository`).toEqual([]);
        continue;
      }

      expect(repositoryLinks, `${slug} should expose its verified origin`).toEqual([
        {
          label: "Repository",
          href: expectedRepository,
          kind: "repository",
        },
      ]);
      expect(expectedRepository).not.toMatch(/\.git$/);
      expect(expectedRepository).not.toMatch(/^file:/);
    }
  });

  it("exposes the verified Project Hub launch URL", async () => {
    const detail = await loadProjectDetail("project-hub");

    expect(detail?.links).toContainEqual({
      label: "Launch",
      href: "https://project-hub-topaz-one.vercel.app",
      kind: "launch",
    });
  });

});
