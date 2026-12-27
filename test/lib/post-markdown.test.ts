import { describe, expect, it } from "vitest";

import type { Post } from "@/interfaces/post";

import { blogIndexMarkdown, llmsTxt, postToMarkdown } from "@/lib/post-markdown";

const post: Post = {
  slug: "hello-world",
  title: 'Hello: a "first" post',
  date: "2026-09-25",
  summary: "Where it starts.",
  topics: [],
  draft: false,
  readingMinutes: 1,
  content: "\nSome **markdown**.\n\n",
};

describe("postToMarkdown", () => {
  it("leads with frontmatter an agent can parse, then the post body", () => {
    expect(postToMarkdown(post)).toBe(`---
title: "Hello: a \\"first\\" post"
author: "Lucas Arango"
date: 2026-09-25
url: /blog/hello-world
canonical_url: https://lucasarango.space/blog/hello-world
summary: "Where it starts."
---

# Hello: a "first" post

Some **markdown**.
`);
  });

  it("names a filed post's topics in the frontmatter", () => {
    expect(postToMarkdown({ ...post, topics: ["mcp", "groceries"] })).toContain(
      'summary: "Where it starts."\ntopics: ["mcp","groceries"]\n---',
    );
  });
});

describe("llms.txt", () => {
  it("lists posts with absolute Markdown URLs in llms.txt", () => {
    const index = llmsTxt([post]);

    expect(index).toMatch(/^# Lucas Arango\n\n> /u);
    expect(index).toContain("(https://lucasarango.space/blog/hello-world.md): Where it starts.");
  });
});

describe("post search", () => {
  it("treats blank queries as the full index and bounds body excerpts", () => {
    expect(blogIndexMarkdown([post], "  ")).toBe(blogIndexMarkdown([post]));

    const result = blogIndexMarkdown(
      [{ ...post, content: `${"prefix ".repeat(100)}needle ${"tail ".repeat(100)}` }],
      "needle",
    );

    const excerpt = result.split("Excerpt: ")[1]?.trim();
    expect(excerpt).toContain("needle");
    expect(excerpt?.length).toBeLessThanOrEqual(242);
  });

  it("centres the excerpt on the matching word, including its inflected form and whole words only", () => {
    const filler = "padding ".repeat(60);

    const plural = blogIndexMarkdown(
      [{ ...post, content: `${filler}my groceries list ${filler}` }],
      "grocery",
    );

    expect(plural.split("Excerpt: ")[1]).toContain("groceries");

    // "AI" must not match inside "maintain", which comes first in the body.
    const short = blogIndexMarkdown(
      [{ ...post, content: `maintain ${filler}${filler}AI agents ${filler}` }],
      "AI",
    );

    expect(short.split("Excerpt: ")[1]).toContain("AI agents");
  });

  it("lists one topic's posts, counts only those, and names the topics an agent can ask for", () => {
    const index = blogIndexMarkdown(
      [
        { ...post, slug: "cart", title: "Cart", topics: ["groceries", "mcp"] },
        { ...post, slug: "trip", title: "Trip", topics: ["travel"] },
        post,
      ],
      "",
      { topic: "travel" },
    );

    expect(index.match(/^- \[.+$/gmu)).toEqual([expect.stringContaining("/blog/trip)")]);
    expect(index).toContain("Showing 1 of 1 posts filed under Travel.");
    expect(index).toContain("Topics: mcp, groceries, travel.");
  });
});
