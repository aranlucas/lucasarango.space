import { expect, test } from "vitest";

import { GET } from "@/app/projects/md/[slug]/route";

const get = (slug: string) =>
  GET(new Request(`https://lucasarango.space/projects/${slug}.md`), {
    params: Promise.resolve({ slug }),
  });

test("serves a project as Markdown with its links, status and posts in reading order", async () => {
  const response = await get("grocery-shopping-mcp");
  const body = await response.text();

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/markdown");
  expect(body).toMatch(/^---\ntitle: "Grocery shopping MCP"\n/u);
  expect(body).toContain("source: https://github.com/aranlucas/grocery-shopping-mcp\n");
  expect(body).toContain("## Where it stands");
  expect(body).toMatch(
    /## Posts, in reading order\n\n- .+\/blog\/the-first-ask-doordash-prototype-was-an-mcp-server\).+\n- .+\/blog\/from-meal-ideas-to-a-grocery-cart\)/u,
  );
});

test("answers an unknown project with a Markdown 404", async () => {
  const response = await get("no-such-project");

  expect(response.status).toBe(404);
  expect(response.headers.get("content-type")).toContain("text/markdown");
});
