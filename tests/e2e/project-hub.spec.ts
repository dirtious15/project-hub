import { expect, test } from "@playwright/test";

test("loads the project index", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Project Hub", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Project Hub", exact: true })).toBeVisible();
});

test("filters projects by search text", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("searchbox").fill("Polar");

  await expect(page.getByRole("link", { name: "Polar OS — Stage Planner" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Project Hub", exact: true })).toBeHidden();
});

test("opens a project detail and navigates back", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Project Hub", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/project-hub$/);
  await expect(page.getByRole("heading", { name: "Project Hub", level: 1 })).toBeVisible();

  await page.getByRole("link", { name: /(?:all|back to) projects/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("searchbox")).toBeVisible();
});

test("direct-loads a project detail URL", async ({ page }) => {
  await page.goto("/projects/project-hub");

  await expect(page.getByRole("heading", { name: "Project Hub", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Repository" })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Project links" })).toHaveCount(0);
});

test("recovers from an unknown project slug", async ({ page }) => {
  await page.goto("/projects/missing-project");

  await expect(page.getByRole("heading", { name: /not found/i })).toBeVisible();
  await page.getByRole("link", { name: /back to projects/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("searchbox")).toBeVisible();
});

test("fits a 375 by 812 mobile viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Project Hub", level: 1 })).toBeVisible();
  const layout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
});

test("combines status and tag filters", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("combobox", { name: "Status" }).selectOption("active");
  await page.getByRole("combobox", { name: "Tag" }).selectOption("governance");

  await expect(page.getByRole("link", { name: "AI Boardroom" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Project Hub", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Polar OS — Stage Planner" })).toHaveCount(0);
  await expect(page).toHaveURL(/status=active/);
  await expect(page).toHaveURL(/tag=governance/);
});

test("supports browser back and forward navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Project Hub", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/project-hub$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("searchbox")).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/projects\/project-hub$/);
  await expect(page.getByRole("heading", { name: "Project Hub", level: 1 })).toBeVisible();
});

test("shows a visible keyboard focus indicator", async ({ page }) => {
  await page.goto("/");

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");

  const search = page.getByRole("searchbox", { name: "Search projects" });
  await expect(search).toBeFocused();
  const focusStyle = await search.evaluate((element) => {
    const style = window.getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focusStyle.outlineStyle).not.toBe("none");
  expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThanOrEqual(2);
});

test("serves the project favicon without a failed request", async ({ page }) => {
  const consoleErrors: string[] = [];
  const failedResponses: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("response", (response) => {
    if (!response.ok()) failedResponses.push(`${response.status()} ${response.url()}`);
  });

  await page.goto("/");

  const favicon = page.locator('link[rel="icon"]');
  await expect(favicon).toHaveAttribute("href", "/favicon.svg");
  const href = await favicon.getAttribute("href");
  expect(href).not.toBeNull();
  const response = await page.evaluate(async (faviconHref) => {
    const result = await fetch(faviconHref);
    return {
      ok: result.ok,
      contentType: result.headers.get("content-type"),
    };
  }, href!);
  expect(response.ok).toBe(true);
  expect(response.contentType).toContain("image/svg+xml");
  expect(consoleErrors).toEqual([]);
  expect(failedResponses).toEqual([]);
});
