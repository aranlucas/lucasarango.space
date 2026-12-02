import type { Topic } from "@/lib/topics";

export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  /** Topics the post is filed under; a post outside all of them has none. */
  topics: Topic[];
  draft: boolean;
  readingMinutes: number;
  content: string;
};

/** The fields needed to display a post in a list. */
export type PostSummary = Omit<Post, "content" | "draft">;
