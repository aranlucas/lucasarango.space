import { expect, test } from "vitest";

import type { PostSummary } from "@/interfaces/post";
import type { Topic } from "@/lib/topics";

import { relatedPosts } from "@/lib/related-posts";

const post = (slug: string, topics: Topic[] = [], date = "2026-09-01"): PostSummary => ({
  slug,
  title: slug,
  date,
  summary: "",
  topics,
  readingMinutes: 1,
});

const slugs = (posts: PostSummary[]) => posts.map(({ slug }) => slug);

test("continues with the project's next part, then wraps to its first", () => {
  const parts = [post("one"), post("two"), post("three")];

  expect(slugs(relatedPosts(post("two"), parts, parts))).toEqual(["three", "one"]);
});

test("puts the same project ahead of a post that shares more topics", () => {
  const current = post("current", ["mcp", "agents"]);
  const sibling = post("sibling");
  const twin = post("twin", ["mcp", "agents"]);

  expect(slugs(relatedPosts(current, [current, twin, sibling], [current, sibling]))).toEqual([
    "sibling",
    "twin",
  ]);
});

test("ranks by shared topics, then newer, then slug, whatever order the posts arrive in", () => {
  const current = post("current", ["mcp", "agents"]);
  const both = post("both", ["agents", "mcp"], "2026-01-01");
  const newer = post("newer", ["mcp"], "2026-09-09");
  const alpha = post("alpha", ["mcp"], "2026-09-08");
  const beta = post("beta", ["mcp"], "2026-09-08");

  expect(slugs(relatedPosts(current, [beta, alpha, newer, both, current]))).toEqual([
    "both",
    "newer",
  ]);
  expect(slugs(relatedPosts(current, [beta, current, alpha]))).toEqual(["alpha", "beta"]);
});

test("suggests fewer posts rather than an unrelated one", () => {
  const travel = post("travel", ["travel"]);
  const groceries = post("groceries", ["groceries"]);
  const cart = post("cart", ["groceries"]);

  expect(slugs(relatedPosts(cart, [travel, groceries, cart]))).toEqual(["groceries"]);
  expect(relatedPosts(post("untagged"), [travel, groceries])).toEqual([]);
});
