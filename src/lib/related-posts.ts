import type { PostSummary } from "@/interfaces/post";

const LIMIT = 2;

/**
 * What to read after `post`: the rest of its project in reading order, starting
 * from the next part, then the posts that share the most topics with it. Ties go
 * to the newer post, then the slug. A post with neither link gets no suggestion.
 */
export function relatedPosts<T extends PostSummary>(
  post: PostSummary,
  posts: readonly T[],
  projectPosts: readonly T[] = [],
): T[] {
  const place = projectPosts.findIndex(({ slug }) => slug === post.slug);

  const sameProject = [
    ...projectPosts.slice(place + 1),
    ...projectPosts.slice(0, Math.max(place, 0)),
  ];

  const taken = new Set([post.slug, ...sameProject.map(({ slug }) => slug)]);

  const shared = (other: PostSummary) =>
    other.topics.filter((topic) => post.topics.includes(topic)).length;

  const sharedTopics = posts
    .filter((other) => !taken.has(other.slug) && shared(other) > 0)
    .toSorted(
      (a, b) =>
        shared(b) - shared(a) || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
    );

  return [...sameProject, ...sharedTopics].slice(0, LIMIT);
}
