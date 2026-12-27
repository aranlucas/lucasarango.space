import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { PostNav } from "@/components/post-nav-link";
import { WritingArchive } from "@/components/writing-archive";
import type { Post } from "@/interfaces/post";
import { indexPosts } from "@/lib/post-search";

const posts: Post[] = [
  {
    slug: "groceries",
    title: "Shopping",
    summary: "A weekly task",
    topics: ["groceries", "mcp"],
    content: "Kroger cart",
    date: "2026-10-01",
    readingMinutes: 2,
    draft: false,
  },
  {
    slug: "canvas",
    title: "Whiteboard",
    summary: "Shared design",
    topics: ["interview-practice"],
    content: "Systems and a Kroger aside",
    date: "2026-09-01",
    readingMinutes: 3,
    draft: false,
  },
  {
    slug: "resume",
    title: "Presenting work",
    summary: "One source",
    topics: [],
    content: "Documents",
    date: "2026-08-01",
    readingMinutes: 3,
    draft: false,
  },
];

const topic = (name: string) => screen.getByRole("button", { name });

test("searches post bodies and can restore the full archive after no results", () => {
  render(<WritingArchive posts={indexPosts(posts)} />);

  fireEvent.change(screen.getByRole("searchbox", { name: "Search writing" }), {
    target: { value: "cart" },
  });
  expect(screen.getByRole("link", { name: /Shopping/u })).toBeDefined();
  expect(screen.queryByRole("link", { name: /Whiteboard/u })).toBeNull();

  fireEvent.change(screen.getByRole("searchbox", { name: "Search writing" }), {
    target: { value: "nothingmatches" },
  });
  expect(screen.getByRole("status").textContent).toBe("0 matching posts");
  expect(screen.getByText(/No posts matched/u)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "browse all writing" }));
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  expect(screen.getByRole("link", { name: /Whiteboard/u })).toBeDefined();
});

test("a topic narrows the archive, and pressing it again or All brings every post back", () => {
  render(<WritingArchive posts={indexPosts(posts)} />);

  // Only topics with a post print, in the site's order.
  expect(
    screen
      .getAllByRole("button")
      .map((button) => button.textContent)
      .filter((label) => label !== "Clear"),
  ).toEqual(["All", "MCP", "Groceries", "Interview practice"]);

  fireEvent.click(topic("Interview practice"));
  expect(topic("Interview practice").getAttribute("aria-pressed")).toBe("true");
  expect(topic("All").getAttribute("aria-pressed")).toBe("false");
  expect(screen.getByRole("link", { name: /Whiteboard/u })).toBeDefined();
  expect(screen.queryByRole("link", { name: /Shopping/u })).toBeNull();
  expect(screen.queryByRole("link", { name: /Presenting work/u })).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("1 post filed under Interview practice");

  fireEvent.click(topic("Interview practice"));
  expect(topic("All").getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("link", { name: /Presenting work/u })).toBeDefined();
});

test("a search stays inside the chosen topic until the reader browses all writing", () => {
  render(<WritingArchive posts={indexPosts(posts)} />);

  fireEvent.click(topic("Groceries"));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Kroger" } });
  // The whiteboard post mentions Kroger too, but is filed elsewhere.
  expect(screen.getByRole("link", { name: /Shopping/u })).toBeDefined();
  expect(screen.queryByRole("link", { name: /Whiteboard/u })).toBeNull();

  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Documents" } });
  expect(screen.getByText(/No posts matched “Documents” in Groceries/u)).toBeDefined();

  fireEvent.click(screen.getByRole("button", { name: "browse all writing" }));
  expect(topic("All").getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("link", { name: /Presenting work/u })).toBeDefined();
});

test("the archive never links to an unrelated article when the current post is absent", () => {
  const { rerender } = render(<PostNav post={posts[0]} posts={posts.slice(1)} />);

  expect(screen.queryByRole("navigation", { name: "More writing" })).toBeNull();
  rerender(<PostNav post={posts[0]} posts={[posts[0]]} />);
  expect(screen.queryByRole("navigation", { name: "More writing" })).toBeNull();
  rerender(<PostNav post={posts[1]} posts={posts} />);
  expect(screen.getByRole("link", { name: /Older/u }).getAttribute("href")).toBe("/blog/resume");
  expect(screen.getByRole("link", { name: /Newer/u }).getAttribute("href")).toBe("/blog/groceries");
});
