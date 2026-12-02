import { expect, test } from "vitest";

import type { PostSummary } from "@/interfaces/post";

import { itemize, parseReceipt, ringUp, serializeReceipt } from "@/lib/reading-receipt";

const post = (slug: string, readingMinutes: number): PostSummary => ({
  slug,
  title: slug,
  date: "2026-09-01",
  summary: "",
  topics: [],
  readingMinutes,
});

test("a stored receipt reads back as it was written", () => {
  const lines = [
    { slug: "trip", readAt: "2026-12-01T10:00:00.000Z" },
    { slug: "a-grocery_cart2", readAt: "2026-12-02T23:59:59.999Z" },
  ];

  expect(parseReceipt(serializeReceipt(lines))).toEqual(lines);
});

test.each([
  ["nothing", ""],
  ["another app's JSON", '[{"slug":"cart","readAt":"2026-12-02T10:00:00.000Z"}]'],
  ["a slug that is not a post name", "../secrets 2026-12-02T10:00:00.000Z"],
  ["a time that is not a time", "cart yesterday"],
  ["a date that is not on the calendar", "cart 2026-13-45T10:00:00.000Z"],
])("a browser holding %s prints an empty receipt", (_, stored) => {
  expect(parseReceipt(stored)).toEqual([]);
});

test("one unreadable line does not cost the reader the rest of their receipt", () => {
  expect(parseReceipt("cart yesterday\ntrip 2026-12-01T10:00:00.000Z")).toEqual([
    { slug: "trip", readAt: "2026-12-01T10:00:00.000Z" },
  ]);
});

test("a post is rung up once, at the time it was first finished", () => {
  const first = ringUp([], "cart", "2026-12-01T10:00:00.000Z");

  expect(ringUp(first, "cart", "2026-12-02T10:00:00.000Z")).toEqual([
    { slug: "cart", readAt: "2026-12-01T10:00:00.000Z" },
  ]);
});

test("the receipt totals published posts in the order read and shelves the rest", () => {
  const posts = [post("newest", 5), post("cart", 4), post("trip", 3)];

  const lines = [
    { slug: "trip", readAt: "2026-12-01T10:00:00.000Z" },
    // Unpublished since it was read: it has no line and adds no minutes.
    { slug: "withdrawn", readAt: "2026-12-01T11:00:00.000Z" },
    { slug: "cart", readAt: "2026-12-02T10:00:00.000Z" },
  ];

  const receipt = itemize(lines, posts);

  expect(receipt.items.map(({ post: item }) => item.slug)).toEqual(["trip", "cart"]);
  expect(receipt.minutes).toBe(7);
  expect(receipt.unread.map((unread) => unread.slug)).toEqual(["newest"]);
});
