import { expect, test } from "vitest";

import { listPosts } from "@/lib/ai/tools/list-posts";

test("a whiteboard question ranks matching interview posts within the requested topic", async () => {
  const execute = listPosts.execute;

  if (execute === undefined) {
    throw new Error("The listPosts tool must be available");
  }

  const posts = await execute(
    { query: "What did Lucas write about whiteboards?", topic: "interview-practice" },
    { toolCallId: "search", messages: [], context: {} },
  );

  expect(posts).toMatchObject([
    { title: "Practicing system design with an AI on the whiteboard" },
    { title: "Building my own interview practice environment" },
  ]);
});
