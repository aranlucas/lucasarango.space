import { expect, test } from "@playwright/test";

test("a visitor goes from a project on the home page to its story and the next post", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Source for Grocery shopping MCP" })).toHaveAttribute(
    "href",
    "https://github.com/aranlucas/grocery-shopping-mcp",
  );
  await page.getByRole("link", { name: "Grocery shopping MCP Page" }).click();
  await expect(page).toHaveURL("/projects/grocery-shopping-mcp");
  await expect(page.getByRole("heading", { level: 1, name: "Grocery shopping MCP" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Source code" })).toHaveAttribute(
    "href",
    "https://github.com/aranlucas/grocery-shopping-mcp",
  );

  await page
    .getByRole("region", { name: "Read about it" })
    .getByRole("link", { name: "The grocery MCP server behind my Ask DoorDash pitch" })
    .click();
  await expect(page).toHaveURL("/blog/the-first-ask-doordash-prototype-was-an-mcp-server");

  const readNext = page.getByRole("region", { name: "Read next" });
  await expect(readNext.getByRole("link", { name: "Grocery shopping MCP" })).toHaveAttribute(
    "href",
    "/projects/grocery-shopping-mcp",
  );
  await readNext.getByRole("link", { name: "From meal ideas to a grocery cart" }).click();
  await expect(page).toHaveURL("/blog/from-meal-ideas-to-a-grocery-cart");
  await expect(
    page.getByRole("heading", { level: 1, name: "From meal ideas to a grocery cart" }),
  ).toBeVisible();
});

test("one project URL serves people HTML and agents Markdown", async ({ request }) => {
  const url = "/projects/roomform";
  const html = await request.get(url);
  const negotiated = await request.get(url, { headers: { accept: "text/markdown" } });
  const markdown = await request.get(`${url}.md`);

  expect(html.headers()["content-type"]).toContain("text/html");
  expect(negotiated.headers()["content-type"]).toContain("text/markdown");
  expect(await markdown.text()).toContain(
    "canonical_url: https://lucasarango.space/projects/roomform\n",
  );
  expect(await negotiated.text()).toBe(await markdown.text());
});

test("an unknown project is a 404 for people and agents", async ({ page, request }) => {
  const response = await page.goto("/projects/no-such-project");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Nothing at this address" })).toBeVisible();
  expect((await request.get("/projects/no-such-project.md")).status()).toBe(404);
});

test("crawlers and agents can discover every project page", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const llms = await (await request.get("/llms.txt")).text();

  for (const slug of [
    "grocery-shopping-mcp",
    "system-design-companion",
    "lucas-plugins",
    "roomform",
  ]) {
    expect(sitemap).toContain(`<loc>https://lucasarango.space/projects/${slug}</loc>`);
    expect(llms).toContain(`(https://lucasarango.space/projects/${slug}.md)`);
  }
});
