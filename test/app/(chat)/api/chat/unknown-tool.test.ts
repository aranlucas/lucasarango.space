// A model can call a tool that doesn't exist. The popup sends that call back with
// the next question, which must still be answered.

import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, expect, it } from "vitest";

import { chatTools, createAskAgent } from "@/lib/ai/agent";

import { createChatHandler } from "@/app/(chat)/api/chat/handler";

import { answering, question, request } from "../../../../fixtures/chat-route";

let model: MockLanguageModelV4;

let POST: ReturnType<typeof createChatHandler>;

beforeEach(() => {
  model = new MockLanguageModelV4({ doStream: () => Promise.resolve(answering(["Hello."])) });
  POST = createChatHandler(
    createAskAgent({
      model,
      tools: chatTools,
      loadInstructions: () => Promise.resolve("Answer from the available facts."),
    }),
  );
});

it.each([
  { state: "input-streaming" },
  { state: "input-available", input: {} },
  { state: "output-error", input: {}, errorText: "The assistant is unavailable right now." },
])("accepts a follow-up after the model called a tool that does not exist: %j", async (call) => {
  const response = await POST(
    request([
      question("What has Lucas built?"),
      {
        id: "invented",
        role: "assistant",
        parts: [
          { type: "step-start" },
          { type: "tool-searchProjects", toolCallId: "call", ...call },
          { type: "step-start" },
          { type: "text", text: "A few projects." },
        ],
      },
      { ...question("Which is newest?"), id: "follow-up" },
    ]),
  );

  await response.text();
  expect(response.status).toBe(200);
  expect(model.doStreamCalls[0]?.prompt.filter(({ role }) => role !== "system")).toEqual([
    { role: "user", content: [{ type: "text", text: "What has Lucas built?" }] },
    { role: "assistant", content: [{ type: "text", text: "A few projects." }] },
    { role: "user", content: [{ type: "text", text: "Which is newest?" }] },
  ]);
});

it("accepts a follow-up after the reader stopped a call to a tool that does not exist", async () => {
  const response = await POST(
    request([
      question("What has Lucas built?"),
      {
        id: "stopped",
        role: "assistant",
        parts: [
          { type: "step-start" },
          { type: "tool-searchProjects", toolCallId: "call", state: "input-streaming" },
        ],
      },
      { ...question("Which is newest?"), id: "follow-up" },
    ]),
  );

  await response.text();
  expect(response.status).toBe(200);
  expect(model.doStreamCalls).toHaveLength(1);
});
