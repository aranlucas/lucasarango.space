// Shared by the chat route tests: a mock model that answers, and the request
// and question shapes the popup sends.

import { simulateReadableStream } from "ai";
import type { MockLanguageModelV4 } from "ai/test";

type DoStream = MockLanguageModelV4["doStream"];

export type StreamResult = Awaited<ReturnType<DoStream>>;

/** A model that answers with these text deltas, the way a provider streams them. */
export function answering(texts: string[]): StreamResult {
  return {
    stream: simulateReadableStream({
      chunks: [
        { type: "text-start", id: "answer" },
        ...texts.map((delta) => ({ type: "text-delta" as const, id: "answer", delta })),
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
  };
}

export const question = (text: string) => ({
  id: "question",
  role: "user",
  parts: [{ type: "text", text }],
});

export function request(messages: unknown[], signal?: AbortSignal) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    body: JSON.stringify({ messages }),
    headers: { "Content-Type": "application/json" },
    signal,
  });
}
