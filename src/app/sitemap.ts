import type { MetadataRoute } from "next";

import { getAllPosts } from "@/lib/api";
import { PROJECTS } from "@/lib/projects";
import { postUrl, projectUrl, SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();

  return [
    { url: SITE.url },
    { url: `${SITE.url}/blog` },
    { url: `${SITE.url}/resume` },
    { url: `${SITE.url}/game` },
    ...PROJECTS.map(({ slug }) => ({ url: projectUrl(slug) })),
    ...posts.map((post) => ({ url: postUrl(post.slug), lastModified: post.date })),
  ];
}
