import type { PostSummary } from "@/interfaces/post";

// A visitor's reading receipt: the posts they read to the end, kept in their
// own browser. Nothing here leaves the device.

export const RECEIPT_STORAGE_KEY = "reading-receipt";

export type ReceiptLine = { slug: string; readAt: string };

// Stored as text, one "slug time" line per post, and read back with a pattern.
// Zod would be the usual parser, but every article loads this file and Zod
// (Mini included) added 23 KB of compressed script there.
const LINE = /^([\w-]+) (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)$/u;

/** The stored receipt as lines. A line that cannot be read is left off instead of failing. */
export function parseReceipt(stored: string): ReceiptLine[] {
  return stored.split("\n").flatMap((line) => {
    const [, slug, readAt] = LINE.exec(line) ?? [];

    return slug === undefined || readAt === undefined || Number.isNaN(Date.parse(readAt))
      ? []
      : [{ slug, readAt }];
  });
}

export function serializeReceipt(lines: ReceiptLine[]) {
  return lines.map(({ slug, readAt }) => `${slug} ${readAt}`).join("\n");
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
