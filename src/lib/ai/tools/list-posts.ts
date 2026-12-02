// Posts stay out of the system prompt; the agent looks them up with this tool
// and readPost when a question needs them.

import { tool } from "ai";

import { getAllPosts } from "@/lib/api";
import { searchPosts } from "@/lib/post-search";
import { postLink, postUrl } from "@/lib/site";
import { ListPostsInput } from "@/lib/site-agent-inputs";

export const listPosts = tool({
  description:
    "List every post on Lucas's blog, newest first, with its title, date, one-sentence summary, topics, url, and a Markdown link to copy into answers. Pass a topic to list only the posts filed under it. Call this before discussing or linking any of his writing.",
  // The same topic the writing page, WebMCP list_posts and /blog/sitemap.md accept.
  inputSchema: ListPostsInput.pick({ topic: true }),
  execute: ({ topic }) =>
    searchPosts(getAllPosts(), { topic }).posts.map((post) => ({
      title: post.title,
      date: post.date,
      summary: post.summary,
      topics: post.topics,
      url: postUrl(post.slug),
      link: postLink(post.title, post.slug),
    })),
});
