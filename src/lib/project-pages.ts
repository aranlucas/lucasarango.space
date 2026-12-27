import { cache } from "react";
import { z } from "zod";

import type { Post } from "@/interfaces/post";
import { getPostBySlug, getPostSlugs } from "@/lib/api";
import { type Project, PROJECTS } from "@/lib/projects";

type ProjectPage = {
  /** What it is, as Markdown, read after the description on its card. */
  about: string;
  /** What works today, as Markdown. A published post keeps its date; this gets corrected. */
  now: string;
  /** The day `now` and the card's status were last checked against the README. */
  checked: string;
  /** Slugs from `_posts/` in reading order. A draft joins its page once it is published. */
  posts: string[];
};

export type ProjectWithPosts = Project & Omit<ProjectPage, "posts"> & { posts: Post[] };

/**
 * The one link between projects and posts: project pages, related posts, the
 * Markdown routes and Ask all read it. Facts come from each public README and
 * the posts themselves.
 */
const PAGES = {
  "grocery-shopping-mcp": {
    about: `It started in May 2025, when I wanted Claude to do my grocery shopping. Kroger has a public API, so I wrote a small MCP server that lets an assistant search products at my local QFC.

Searching never changes anything. The assistant finds a few options for each ingredient and picks exact products, I look over the list, and only then does it go to my Kroger cart. Checkout stays in Kroger.`,
    now: `The server covers stores, products, weekly deals, my pantry, shopping lists, and the cart. Saved meal plans are newer than the posts below.

To connect a client, you sign in and link a Kroger account. The [README](https://github.com/aranlucas/grocery-shopping-mcp#connect-a-client) has the endpoint. Prices are estimates, so confirm them in Kroger before checkout.`,
    checked: "2026-12-26",
    posts: [
      "the-first-ask-doordash-prototype-was-an-mcp-server",
      "from-meal-ideas-to-a-grocery-cart",
      "from-a-grocery-mcp-server-to-ask-doordash",
    ],
  },
  "system-design-companion": {
    about: `System design interviews are hard to practice alone, and a chat window can’t see the diagram you’re arguing about. Here the agent reads the board as components and connections instead of pixels, so I can select a box and ask “what about this?”

It can add to the diagram, rearrange it, point at parts of it, and review it. For solo practice, there’s also an interviewer in the sidebar that watches the drawing change and asks questions.`,
    now: `The hosted app needs an account I’ve set up. Share links used to let anyone draw on a board. They don’t grant access anymore: you and your agent both sign in as the board’s owner. The posts below were written before that change.

The voice interviewer uses GPT-Live. Starting a session shares your microphone audio and a summary of the canvas with the interviewer. To run your own copy, follow the [README](https://github.com/aranlucas/system-design-companion#readme).`,
    checked: "2026-12-26",
    posts: [
      "practicing-system-design-with-an-ai-on-the-whiteboard",
      "building-my-own-interview-practice-environment",
    ],
  },
  "lucas-plugins": {
    about: `I run a handful of MCP servers, and every AI client has its own config format. Each plugin packages one server’s connection, usually with instructions for using it, so I can install and update the same tools in each client.

I edit one portable set of files, and a script generates the Claude Code and Cursor versions.`,
    now: `There are five plugins: groceries, workset, Shipshape, travel, and System Design Companion. The [README](https://github.com/aranlucas/lucas-plugins#install) has the install steps. The services run elsewhere and ask you to sign in, and Shipshape and travel only work for my account.

The post below says nothing checks a plugin’s instructions against its server’s real tools. Now a plugin can list the tools its instructions may name, and the checks fail when they name any other.`,
    checked: "2026-12-26",
    posts: ["one-plugin-repo-for-all-my-mcp-servers"],
  },
  roomform: {
    about: `A room can hold photos, product references, and measurements. From those I can redesign a photographed room, furnish an empty one, change paint and finishes, or start with no photo at all.

![Roomform’s photo view alongside redesign settings, room dimensions, and a brief.](/case-studies/roomform-studio.webp)

_A local session with example dimensions and a sample photo; no design was generated. Photo by Jarosław Ceborski, [CC0 via Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Living_room_(Unsplash).jpg>)._

A 3D guide can come from matching details across overlapping photos, or from a model’s estimate of the layout. The first leaves gaps and has no real-world scale, and the second is a guess, so measure the room before buying anything.`,
    now: `The hosted copy only lets in accounts on my list, so the source is the way to look around. The [README](https://github.com/aranlucas/interior-design#development) covers starting a local studio without secrets or a login. Generating images needs your own AI access.`,
    checked: "2026-12-26",
    posts: ["building-roomform-from-photos-to-a-design"],
  },
} satisfies Record<string, ProjectPage>;

/**
 * Fails the build when the link breaks: a page for an unknown project, a project
 * without a page, a renamed or deleted post, or a post claimed twice.
 */
export function parseProjectPages(
  pages: Record<string, ProjectPage>,
  projectSlugs: readonly string[],
  postSlugs: readonly string[],
): Map<string, ProjectPage> {
  const claimed = new Set<string>();

  const postSlug = z.string().superRefine((slug, context) => {
    if (!postSlugs.includes(slug)) {
      context.addIssue({ code: "custom", message: `names "${slug}", which is not in _posts/` });
    } else if (claimed.has(slug)) {
      context.addIssue({ code: "custom", message: `names "${slug}", which is already listed` });
    }

    claimed.add(slug);
  });

  const page = z.strictObject({
    about: z.string().trim().min(1, "must not be blank"),
    now: z.string().trim().min(1, "must not be blank"),
    checked: z.iso.date({ error: "must be a valid calendar date in YYYY-MM-DD format" }),
    posts: z.array(postSlug),
  });

  const parsed = z.record(z.enum(projectSlugs), page).safeParse(pages);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Project pages: ${issue?.path.join(".") || "projects"} ${issue?.message}`);
  }

  return new Map(Object.entries(parsed.data));
}

const getPages = cache(() =>
  parseProjectPages(
    PAGES,
    PROJECTS.map(({ slug }) => slug),
    getPostSlugs().map((file) => file.replace(/\.md$/u, "")),
  ),
);

/** Every project with its published posts in reading order. */
export const getProjects = cache((): ProjectWithPosts[] =>
  PROJECTS.flatMap((project) => {
    const page = getPages().get(project.slug);

    return page === undefined
      ? []
      : [
          {
            ...project,
            ...page,
            posts: page.posts
              .map((slug) => getPostBySlug(slug))
              .filter((post) => post !== undefined),
          },
        ];
  }),
);

export function getProject(slug: string) {
  return getProjects().find((project) => project.slug === slug);
}

/** The project a post tells the story of, if any. */
export function getPostProject(post: Pick<Post, "slug">) {
  return getProjects().find(({ posts }) => posts.some(({ slug }) => slug === post.slug));
}
