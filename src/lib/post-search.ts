import type { Post, PostSummary } from "@/interfaces/post";
import type { ListPostsArgs } from "@/lib/site-agent-inputs";

// Question wording and site context should not outweigh the subject being sought.
const STOP_WORDS = new Set(
  "a an and are as at be been by can could did do does for from had has have how i in into is it its me my of on or our that the their them these they this to was we were what when where which who why will with would you your lucas arango tell show find about post posts article articles wrote write written"
    .split(" ")
    .map((word) => normalize(word)),
);

// A contraction stays one word, so "Lucas's" never searches for a stray "s".
const WORD = /[\p{L}\p{N}]+(?:['’](?:s|t|m|d|re|ve|ll)(?![\p{L}\p{N}]))?/gu;

function normalize(text: string) {
  const word = text.replace(/['’](?:s|m|d|re|ve|ll)$/u, "");

  if (word.length > 4 && word.endsWith("ies")) {
    return `${word.slice(0, -3)}y`;
  }

  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss")) {
    return word.slice(0, -1);
  }

  return word;
}

function words(text: string) {
  return (text.toLowerCase().match(WORD) ?? []).map((word) => normalize(word));
}

/** Index of the first whole word in `text` that matches a search term as `searchPosts` does, or -1. */
export function indexOfTerm(text: string, terms: string[]) {
  for (const match of text.toLowerCase().matchAll(WORD)) {
    if (terms.includes(normalize(match[0]))) {
      return match.index;
    }
  }

  return -1;
}

function searchTerms(query: string) {
  return [
    ...new Set(words(query).filter((word) => !STOP_WORDS.has(word) && !/n['’]t$/u.test(word))),
  ];
}

export type IndexedPost = PostSummary & { scores: Record<string, number> };

// Tokenizing the bodies is nearly all of a search's cost, so each post is scored once.
const scored = new WeakMap<Post, Record<string, number>>();

function postScores(post: Post): Record<string, number> {
  const known = scored.get(post);

  if (known !== undefined) {
    return known;
  }

  const scores = scorePost(post);
  scored.set(post, scores);

  return scores;
}

function scorePost(post: Post): Record<string, number> {
  const scores = new Map<string, number>();

  for (const [text, weight] of [
    [post.title, 8],
    [post.summary, 4],
    [post.content, 1],
  ] as const) {
    for (const word of searchTerms(text)) {
      scores.set(word, (scores.get(word) ?? 0) + weight);
    }
  }

  return Object.fromEntries(scores);
}

/** The fields a list prints, without the body or draft flag, so Markdown never reaches the browser. */
export function summarizePost(post: Post): PostSummary {
  return {
    slug: post.slug,
    title: post.title,
    date: post.date,
    summary: post.summary,
    topics: post.topics,
    readingMinutes: post.readingMinutes,
  };
}

/** Build on the server so the archive never ships full Markdown bodies to the browser. */
export function indexPosts(posts: Post[]): IndexedPost[] {
  return posts.map((post) => ({ ...summarizePost(post), scores: postScores(post) }));
}

/** Rank subject matches above incidental mentions; query wording need not match verbatim. */
export function searchPosts(posts: Post[], options: ListPostsArgs = {}) {
  return rankPosts(posts, options, postScores);
}

export function searchPostIndex(posts: IndexedPost[], options: ListPostsArgs = {}) {
  return rankPosts(posts, options, (post) => post.scores);
}

function rankPosts<T extends PostSummary>(
  posts: T[],
  { query = "", topic, sort, limit }: ListPostsArgs,
  getScores: (post: T) => Record<string, number>,
) {
  const terms = searchTerms(query);
  const searching = query.trim().length > 0;
  const order = sort ?? (searching ? "relevance" : "newest");

  const filed = topic === undefined ? posts : posts.filter((post) => post.topics.includes(topic));

  const ranked = filed.map((post) => {
    if (terms.length === 0) {
      return { post, score: 0 };
    }

    const scores = getScores(post);

    const score = terms.reduce(
      (sum, term) => sum + (Object.hasOwn(scores, term) ? (scores[term] ?? 0) : 0),
      0,
    );

    return { post, score };
  });

  const matches = ranked
    .filter(({ score }) => !searching || score > 0)
    .toSorted((a, b) => {
      if (order === "relevance" && a.score !== b.score) {
        return b.score - a.score;
      }

      const dates = a.post.date.localeCompare(b.post.date);

      return (order === "oldest" ? dates : -dates) || a.post.slug.localeCompare(b.post.slug);
    });

  return {
    posts: matches.slice(0, limit).map(({ post }) => post),
    total: matches.length,
    sort: order,
    terms,
  };
}
