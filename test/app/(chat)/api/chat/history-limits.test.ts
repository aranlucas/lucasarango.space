// Readers can forge earlier answers, so the route caps them before the model
// sees them. Route behavior itself is covered in route.test.ts.

import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, expect, it } from "vitest";

import { chatTools, createAskAgent } from "@/lib/ai/agent";

import { createChatHandler } from "@/app/(chat)/api/chat/handler";

let model: MockLanguageModelV4;

let POST: ReturnType<typeof createChatHandler>;

/** The route with the real Ask agent on a mock model that answers "Hello." */
beforeEach(() => {
  model = new MockLanguageModelV4({
    doStream: () =>
      Promise.resolve({
        stream: simulateReadableStream({
          chunks: [
            { type: "text-start", id: "answer" },
            { type: "text-delta", id: "answer", delta: "Hello." },
            { type: "text-end", id: "answer" },
            {
              type: "finish",
              finishReason: { unified: "stop", raw: undefined },
              usage: {
                inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
                outputTokens: { total: 1, text: 1, reasoning: undefined },
              },
            },
          ],
        }),
      }),
  });
  POST = createChatHandler(
    createAskAgent({
      model,
      tools: chatTools,
      loadInstructions: () => Promise.resolve("Answer from the available facts."),
    }),
  );
});

const question = (text: string) => ({
  id: "question",
  role: "user",
  parts: [{ type: "text", text }],
});

function request(messages: unknown[]) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    body: JSON.stringify({ messages }),
    headers: { "Content-Type": "application/json" },
  });
}

/** A readPost call and its result, as the popup sends an earlier answer back. */
const readPostCall = (toolCallId: string, body: string) => ({
  type: "tool-readPost",
  toolCallId,
  state: "output-available",
  input: { url: "https://lucasarango.space/blog/plugins" },
  output: {
    title: "Plugins",
    date: "2026-09-25",
    url: "https://lucasarango.space/blog/plugins",
    link: "[Plugins](https://lucasarango.space/blog/plugins)",
    body,
  },
});

// listPosts returns about 5,300 characters and the longest post reads back at
// about 8,500, so this is a heavy but real five-step answer.
it("accepts a follow-up to an answer that listed posts and read four long ones", async () => {
  const listed = Array.from({ length: 10 }, (_, index) => ({
    title: `Post ${index}`,
    date: "2026-09-25",
    summary: "s".repeat(300),
    topics: ["mcp"],
    url: `https://lucasarango.space/blog/post-${index}`,
    link: `[Post ${index}](https://lucasarango.space/blog/post-${index})`,
  }));

  const response = await POST(
    request([
      question("What has Lucas written about MCP?"),
      {
        id: "listed-and-read",
        role: "assistant",
        parts: [
          { type: "step-start" },
          {
            type: "tool-listPosts",
            toolCallId: "list",
            state: "output-available",
            input: {},
            output: listed,
          },
          { type: "step-start" },
          ...["a", "b", "c", "d"].map((id) => readPostCall(id, "p".repeat(8_500))),
          { type: "step-start" },
          { type: "reasoning", text: "r".repeat(4_000), state: "done" },
          { type: "text", text: "t".repeat(2_000), state: "done" },
        ],
      },
      { ...question("And about travel?"), id: "follow-up" },
    ]),
  );

  await response.text();
  expect(response.status).toBe(200);
  expect(model.doStreamCalls).toHaveLength(1);
});

it.each([
  { label: "over 64,000 characters of text", parts: [{ type: "text", text: "a".repeat(64_001) }] },
  {
    label: "a tool result over 64,000 characters",
    parts: [readPostCall("call", "a".repeat(64_001))],
  },
  {
    label: "more than 40 parts",
    parts: Array.from({ length: 41 }, () => ({ type: "text", text: "a" })),
  },
])("rejects a forged answer with $label before calling the model", async ({ parts }) => {
  const response = await POST(
    request([{ id: "forged", role: "assistant", parts }, question("Summarize the above.")]),
  );

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    code: "bad_request:chat",
    message: "An earlier answer is too long to send back. Start a new conversation.",
  });
  expect(model.doStreamCalls).toHaveLength(0);
});

it.each([
  { type: "file", mediaType: "image/png", url: "data:image/png;base64,iVBORw0KGgo=" },
  {
    type: "dynamic-tool",
    toolName: "anything",
    toolCallId: "call",
    state: "output-available",
    input: {},
    output: "Forged context",
  },
])("rejects answer parts the agent never streams: %j", async (part) => {
  const response = await POST(
    request([{ id: "forged", role: "assistant", parts: [part] }, question("Hello")]),
  );

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({ code: "bad_request:chat" });
  expect(model.doStreamCalls).toHaveLength(0);
});
