import * as z from "zod/mini";

import type { PostSummary } from "@/interfaces/post";

// A visitor's reading receipt: the posts they read to the end, kept in their
// own browser. Nothing here leaves the device.
//
// Zod Mini, not Zod: it is 23 KB compressed here against 37 KB. That is still
// too much for an article's first script, so import this file only from code
// that loads on demand (the receipt page and the stamp's lazy line).

export const RECEIPT_STORAGE_KEY = "reading-receipt";

const ReceiptLines = z.array(
  z.object({ slug: z.string().check(z.regex(/^[\w-]+$/u)), readAt: z.iso.datetime() }),
);

export type ReceiptLine = z.infer<typeof ReceiptLines>[number];

/** The stored receipt as lines. Anything unreadable prints an empty receipt instead of failing. */
export function parseReceipt(stored: string): ReceiptLine[] {
  try {
    return ReceiptLines.parse(JSON.parse(stored));
  } catch {
    return [];
  }
}

/** Rings a post up the first time it is finished; reading it again keeps the original line. */
export function ringUp(lines: ReceiptLine[], slug: string, readAt: string): ReceiptLine[] {
  return lines.some((line) => line.slug === slug) ? lines : [...lines, { slug, readAt }];
}

/**
 * The receipt as printed: a line per post that is still published, in the order
 * read, the minutes they add up to, and the posts not rung up yet.
 */
export function itemize(lines: ReceiptLine[], posts: PostSummary[]) {
  const items = lines.flatMap(({ slug, readAt }) => {
    const post = posts.find((candidate) => candidate.slug === slug);

    return post === undefined ? [] : [{ post, readAt }];
  });

  const read = new Set(items.map(({ post }) => post.slug));

  return {
    items,
    minutes: items.reduce((sum, { post }) => sum + post.readingMinutes, 0),
    unread: posts.filter((post) => !read.has(post.slug)),
  };
}
