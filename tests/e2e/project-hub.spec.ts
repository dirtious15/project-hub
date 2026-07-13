import { expect, test } from "@playwright/test";

test("loads the project index", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Project Hub", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Project Hub", exact: true })).toBeVisible();
});

test("filters projects by search text", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("searchbox").fill("Polar");

  await expect(page.getByRole("link", { name: "Polar OS" })).toBeVisible();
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
  await expect(page.getByRole("link", { name: "Repository" })).toBeVisible();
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
