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
});
