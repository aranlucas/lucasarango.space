import { expect, test } from "@playwright/test";

test("a reader searches, reads an article, and recovers from an empty search", async ({ page }) => {
  await page.goto("/blog");
  const search = page.getByLabel("Search writing");
  await search.fill("adventure");
  await expect(page.getByRole("heading", { name: "Search results" })).toBeVisible();
  const article = page.locator('a[href="/blog/a-website-for-every-adventure"]');
  await expect(article).toContainText("A website for every adventure");
  await article.click();
  await expect(page).toHaveURL("/blog/a-website-for-every-adventure");
  await expect(page.getByRole("heading", { name: "A website for every adventure" })).toBeVisible();
  await expect(page.locator("main")).toContainText("I now make a website for every adventure");
  await page.getByRole("link", { name: "Writing", exact: true }).click();
  await expect(page).toHaveURL("/blog");
  await search.fill("zzzxqnomatch");
  await expect(page.getByText("No posts matched", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "browse all writing" }).click();
  await expect(search).toHaveValue("");
  await expect(article).toBeVisible();
});

test("a reader narrows the writing to one topic and back", async ({ page }) => {
  await page.goto("/blog");
  const travel = page.getByRole("button", { name: "Travel", exact: true });
  const adventure = page.locator('a[href="/blog/a-website-for-every-adventure"]');
  const plugins = page.locator('a[href="/blog/one-plugin-repo-for-all-my-mcp-servers"]');
  await travel.click();
  await expect(travel).toHaveAttribute("aria-pressed", "true");
  await expect(adventure).toBeVisible();
  await expect(plugins).toHaveCount(0);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(plugins).toBeVisible();
});
