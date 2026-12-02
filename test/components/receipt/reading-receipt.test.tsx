import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";

import { ReadingReceipt } from "@/components/receipt/reading-receipt";
import type { PostSummary } from "@/interfaces/post";
import { RECEIPT_STORAGE_KEY, serializeReceipt } from "@/lib/reading-receipt";

const post = (slug: string, title: string, readingMinutes: number): PostSummary => ({
  slug,
  title,
  date: "2026-09-01",
  summary: "",
  topics: [],
  readingMinutes,
});

const posts = [post("cart", "Shopping", 4), post("trip", "Adventures", 3)];

afterEach(() => {
  localStorage.clear();
});

test("prints the posts this browser finished with their total, and clears on request", () => {
  localStorage.setItem(
    RECEIPT_STORAGE_KEY,
    serializeReceipt([{ slug: "trip", readAt: "2026-12-02T10:00:00.000Z" }]),
  );
  render(<ReadingReceipt posts={posts} />);

  const rungUp = screen.getByRole("region", { name: "Read to the end" });
  expect(rungUp.textContent).toContain("Adventures");
  expect(rungUp.textContent).not.toContain("Shopping");
  expect(screen.getByText("Total reading").parentElement?.textContent).toContain("3 min");
  // The unread post waits on the shelf.
  expect(screen.getByRole("region", { name: "Still on the shelf" }).textContent).toContain(
    "Shopping",
  );

  fireEvent.click(screen.getByRole("button", { name: "Clear receipt" }));
  expect(screen.getByText("Nothing rung up yet")).toBeDefined();
  expect(localStorage.getItem(RECEIPT_STORAGE_KEY)).toBeNull();
});
