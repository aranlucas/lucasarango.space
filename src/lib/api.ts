import fs from "node:fs";
import { join } from "node:path";

import { cache } from "react";
import { VFile } from "vfile";
import { matter } from "vfile-matter";
import { z } from "zod";

import type { Post } from "@/interfaces/post";
import { TOPICS } from "@/lib/topics";

const postsDirectory = join(process.cwd(), "_posts");

export function getPostSlugs() {
  return fs.readdirSync(postsDirectory).filter((file) => file.endsWith(".md"));
}

/** Undefined for a missing post, or a draft outside `pnpm dev`. */
export const getPostBySlug = cache((slug: string): Post | undefined => {
  const realSlug = slug.replace(/\.md$/u, "");

  // Slugs can come from the Ask agent, so never let one leave the posts directory.
  if (!/^[\w-]+$/u.test(realSlug)) {
    return undefined;
  }

  const fullPath = join(postsDirectory, `${realSlug}.md`);

  if (!fs.existsSync(fullPath)) {
    return undefined;
  }

  const post = parsePost(realSlug, fs.readFileSync(fullPath, "utf8"));

  return post.draft && process.env.NODE_ENV !== "development" ? undefined : post;
});

// React's `cache` only spans one page render, so without this every Ask search
// and Markdown request parsed the whole archive again. A deployment's posts never
// change; outside production, edits must show up on the next read.
let published: readonly Post[] | undefined;

/** Newest first. */
export function getAllPosts(): Post[] {
  if (process.env.NODE_ENV !== "production") {
    return readAllPosts();
  }

  published ??= readAllPosts();

  return [...published];
}

function readAllPosts(): Post[] {
  return getPostSlugs()
    .map((slug) => getPostBySlug(slug))
    .filter((post) => post !== undefined)
    .toSorted((post1, post2) => post2.date.localeCompare(post1.date));
}

const PostMetadata = z.object({
  title: z.string().trim().min(1, "must not be blank"),
  date: z.iso.date({ error: "must be a valid calendar date in YYYY-MM-DD format" }),
  summary: z.string().trim().min(1, "must not be blank"),
  topics: z.array(z.enum(TOPICS)).default([]),
  draft: z.boolean().default(false),
});

function readPostFile(slug: string, fileContents: string) {
  try {
    const file = new VFile(fileContents.replace(/^\uFEFF/u, ""));
    // Core YAML keeps dates as strings, preserving them for calendar validation.
    matter(file, { strip: true, yaml: { schema: "core" } });

    return { data: file.data.matter, content: String(file) };
  } catch (error) {
    throw new Error(`${slug}: ${error instanceof Error ? error.message : "invalid frontmatter"}`, {
      cause: error,
    });
  }
}

/** Validates frontmatter so a bad post fails the build instead of rendering broken. */
export function parsePost(slug: string, fileContents: string): Post {
  const { data, content } = readPostFile(slug, fileContents);
  const metadata = PostMetadata.safeParse(data);

  if (!metadata.success) {
    const issue = metadata.error.issues[0];
    throw new Error(`${slug}: ${issue?.path.join(".") || "frontmatter"} ${issue?.message}`);
  }

  const words = content.split(/\s+/u).filter(Boolean).length;

  return {
    slug,
    ...metadata.data,
    readingMinutes: Math.max(1, Math.round(words / 230)),
    content,
  };
}
