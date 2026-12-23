// Posts stay out of the system prompt; the agent looks them up with this tool
// and readPost when a question needs them.

import { tool } from "ai";

import { getAllPosts } from "@/lib/api";
import { searchPosts } from "@/lib/post-search";
import { postLink, postUrl } from "@/lib/site";
import { ListPostsInput } from "@/lib/site-agent-inputs";

export const listPosts = tool({
  description:
    "Search Lucas's blog by question or keywords, most relevant first. Omit query to list posts newest first. Optionally filter by topic. Each result includes a title, date, summary, topics, URL and Markdown link to copy into answers.",
  inputSchema: ListPostsInput.pick({ query: true, topic: true }),
  execute: ({ query, topic }) =>
    searchPosts(getAllPosts(), { query, topic }).posts.map((post) => ({
      title: post.title,
      date: post.date,
      summary: post.summary,
      topics: post.topics,
      url: postUrl(post.slug),
      link: postLink(post.title, post.slug),
    })),
});
