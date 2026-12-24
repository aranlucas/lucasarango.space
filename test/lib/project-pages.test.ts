import { expect, test } from "vitest";

import { getPostProject, getProjects, parseProjectPages } from "@/lib/project-pages";

const page = { about: "What it is.", now: "What works.", checked: "2026-12-23", posts: ["first"] };

const PROJECTS = ["cart", "board"];

const POSTS = ["first", "second"];

test("accepts pages whose projects and posts all exist, keeping the reading order", () => {
  const pages = parseProjectPages(
    { cart: { ...page, posts: ["second", "first"] }, board: { ...page, posts: [] } },
    PROJECTS,
    POSTS,
  );

  expect(pages.get("cart")?.posts).toEqual(["second", "first"]);
});

test.each([
  [
    "a renamed post",
    { cart: { ...page, posts: ["frist"] }, board: { ...page, posts: [] } },
    /cart.*frist/u,
  ],
  ["an unknown project", { cart: page, board: { ...page, posts: [] }, bored: page }, /bored/u],
  ["a project without a page", { cart: page }, /board/u],
  ["a post claimed by two projects", { cart: page, board: page }, /board.*first.*already listed/u],
  [
    "an impossible date",
    { cart: { ...page, checked: "2026-02-30" }, board: page },
    /cart\.checked/u,
  ],
])("fails the build on %s, naming it", (_, pages, message) => {
  expect(() => parseProjectPages(pages, PROJECTS, POSTS)).toThrow(message);
});

test("a published post leads back to its project, and an unfiled one to none", () => {
  expect(getPostProject({ slug: "from-meal-ideas-to-a-grocery-cart" })?.slug).toBe(
    "grocery-shopping-mcp",
  );
  expect(getPostProject({ slug: "a-website-for-every-adventure" })).toBeUndefined();
});

test("project pages never show a draft", () => {
  const posts = getProjects().flatMap((project) => project.posts);

  expect(posts.length).toBeGreaterThan(0);
  expect(posts.filter((post) => post.draft)).toEqual([]);
});
