import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { expect, it } from "vitest";

import { createChatHandler } from "@/app/(chat)/api/chat/handler";
import { chatTools, createAskAgent } from "@/lib/ai/agent";

const thought = "Checking which posts mention developer tools.";

const model = new MockLanguageModelV4({
  doStream: () =>
    Promise.resolve({
      stream: simulateReadableStream({
        chunks: [
          { type: "reasoning-start", id: "thought" },
          { type: "reasoning-delta", id: "thought", delta: thought },
          { type: "reasoning-end", id: "thought" },
          { type: "text-start", id: "answer" },
          { type: "text-delta", id: "answer", delta: "Lucas builds tools." },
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

it("sends reasoning as it arrives, so it never holds back the answer", async () => {
  const POST = createChatHandler(
    createAskAgent({ model, tools: chatTools, loadInstructions: () => Promise.resolve("Answer.") }),
  );

  const response = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      body: JSON.stringify({
        messages: [{ id: "q", role: "user", parts: [{ type: "text", text: "What does he do?" }] }],
      }),
    }),
  );

  const body = await response.text();
  const deltas = [...body.matchAll(/"delta":"(?<delta>[^"]*)"/gu)].map((m) => m.groups?.delta);

  // Word-by-word reasoning would mean it was paced like the answer.
  expect(deltas).toEqual([thought, "Lucas ", "builds ", "tools."]);
});
