import { expect, it } from "vitest";

import { systemPrompt } from "@/lib/ai/prompts";
import { getAllPosts } from "@/lib/api";
import { citationUrl } from "@/lib/citations";
import { postUrl } from "@/lib/site";

it("gives Ask each project's page, with only links the transcript will render", async () => {
  const prompt = await systemPrompt(() => Promise.resolve("# Résumé"));
  const line = prompt.split("\n").find((text) => text.startsWith("- System Design Companion:"));
  const links = line?.match(/https:\/\/[^\s)]+/gu) ?? [];
  const posts = getAllPosts().map((post) => postUrl(post.slug));

  expect(links).toEqual(
    expect.arrayContaining([
      "https://lucasarango.space/projects/system-design-companion",
      "https://github.com/aranlucas/system-design-companion",
      "https://system-design-companion.aranlucas.workers.dev/",
      "https://lucasarango.space/blog/practicing-system-design-with-an-ai-on-the-whiteboard",
    ]),
  );
  expect(links.filter((link) => citationUrl(link, posts) === undefined)).toEqual([]);
});
