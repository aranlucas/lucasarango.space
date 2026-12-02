/**
 * The topics a post can be filed under, in the order the writing page prints
 * them. `.pages.yml` offers the same list to the CMS. No schema lives here:
 * the writing page imports this file, and Zod would ride along to the browser.
 */
export const TOPICS = ["agents", "mcp", "groceries", "travel", "interview-practice"] as const;

export type Topic = (typeof TOPICS)[number];

export const TOPIC_LABELS: Record<Topic, string> = {
  agents: "Agents",
  mcp: "MCP",
  groceries: "Groceries",
  travel: "Travel",
  "interview-practice": "Interview practice",
};

type Filed = { topics: readonly Topic[] };

/** The topics with at least one of `posts` filed under them, so an empty topic never prints. */
export function topicsIn(posts: readonly Filed[]) {
  return TOPICS.filter((topic) => posts.some((post) => post.topics.includes(topic)));
}
