import type { Post } from "@/interfaces/post";
import { searchPosts } from "@/lib/post-search";
import { PROJECTS } from "@/lib/projects";
import type { ListPostsArgs } from "@/lib/site-agent-inputs";
import { markdownPath, projectMarkdownPath, SITE } from "@/lib/site";
import { TOPIC_LABELS, topicsIn } from "@/lib/topics";

export const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  // The same URL serves HTML to browsers, so caches must key on Accept.
  Vary: "Accept",
};

/** A post as agents receive it: frontmatter, then the body the page renders. */
export function postToMarkdown(post: Post) {
  const path = `/blog/${post.slug}`;

  // JSON strings are valid YAML scalars, so titles with colons or quotes stay intact.
  const frontmatter = [
    `title: ${JSON.stringify(post.title)}`,
    `author: ${JSON.stringify(SITE.name)}`,
    `date: ${post.date}`,
    `url: ${path}`,
    `canonical_url: ${SITE.url}${path}`,
    `summary: ${JSON.stringify(post.summary)}`,
    ...(post.topics.length > 0 ? [`topics: ${JSON.stringify(post.topics)}`] : []),
  ].join("\n");

  return `---\n${frontmatter}\n---\n\n# ${post.title}\n\n${post.content.trim()}\n`;
}

/**
 * The blog index as a Markdown sitemap. Each post links its page, which agents
 * cite to people, and its Markdown version, which they read.
 */
export function blogIndexMarkdown(
  posts: Post[],
  query = "",
  options: Omit<ListPostsArgs, "query"> = {},
) {
  const { posts: matches, total, sort, terms } = searchPosts(posts, { query, ...options });
  const searching = query.trim().length > 0;
  const filed = options.topic === undefined ? "" : ` filed under ${TOPIC_LABELS[options.topic]}`;
  const topics = topicsIn(posts);

  const items = matches
    .map(
      (post) =>
        `- [${post.title}](${SITE.url}/blog/${post.slug}) (${post.date}, [Markdown](${SITE.url}${markdownPath(post.slug)})): ${post.summary}${searching ? `\n  Excerpt: ${postExcerpt(post.content, terms)}` : ""}`,
    )
    .join("\n");

  const introduction = searching
    ? `Search results for ${JSON.stringify(query.trim())}${filed === "" ? "" : ` in posts${filed}`}. Matches relevant words in titles, summaries, or post bodies; ${sort === "relevance" ? "most relevant first" : `${sort} first`}.\n\n${matches.length > 0 ? "Read the linked post for full context." : "No matching posts. Try a topic or call list_posts without a query."}`
    : "Notes on building agents, AI products, and the tools I make along the way.";

  // Agents learn the valid topics from the index itself, including after a rejected one.
  const topicGuide =
    topics.length > 0
      ? `\n\nTopics: ${topics.join(", ")}. Pass one as \`topic\` to list only its posts.`
      : "";

  const count = `Showing ${matches.length} of ${total} ${searching ? "matching " : ""}posts${filed}.`;

  const continuation =
    matches.length < total ? " Increase limit or omit it to read all matches." : "";

  return `# Writing by ${SITE.name}\n\n${introduction}${topicGuide}\n\n${count}${continuation}\n\n${items}\n`;
}

function postExcerpt(content: string, terms: string[]) {
  const body = content.trim().replaceAll(/\s+/gu, " ");

  const firstMatch = terms
    .values()
    .map((term) => body.toLowerCase().indexOf(term))
    .filter((index) => index >= 0)
    .toArray();

  const start = Math.max(0, (firstMatch.length > 0 ? Math.min(...firstMatch) : 0) - 80);
  const excerpt = body.slice(start, start + 240);

  return `${start ? "…" : ""}${excerpt}${start + 240 < body.length ? "…" : ""}`;
}

/** The site-wide index described at https://llmstxt.org. */
export function llmsTxt(posts: Post[]) {
  const items = posts
    .map((post) => `- [${post.title}](${SITE.url}${markdownPath(post.slug)}): ${post.summary}`)
    .join("\n");

  const projects = PROJECTS.map(
    ({ name, slug, description }) =>
      `- [${name}](${SITE.url}${projectMarkdownPath(slug)}): ${description}`,
  ).join("\n");

  return `# ${SITE.name}

> ${SITE.description}

The home page, blog pages, project pages, and résumé return Markdown when requested with \`Accept: text/markdown\`. Each post and project is also available as Markdown by appending \`.md\` to its URL.

## Projects

${projects}

## Writing

${items}

## Elsewhere

- [Blog index](${SITE.url}/blog/sitemap.md): every post with its summary
- [Project index](${SITE.url}/projects.md): every project with its status, source, and posts
- [Resume](${SITE.url}/resume.md): work history and skills
- [RSS feed](${SITE.url}/feed.xml)
- [GitHub](${SITE.github})
`;
}
