// The Ask popup's request body, after the AI SDK chatbot template's
// app/(chat)/api/chat/schema.ts. Readers only send text; assistant messages
// come back with their tool parts. There's no system role: the agent's
// instructions are the only system prompt. A reader can forge assistant
// messages too, so their size is capped like questions are.

import { z } from "zod";

import { CHAT_LIMITS } from "@/lib/constants";

const textPartSchema = z.object({
  text: z
    .string()
    .min(1)
    .max(
      CHAT_LIMITS.questionChars,
      `Keep questions under ${CHAT_LIMITS.questionChars} characters.`,
    ),
  type: z.enum(["text"]),
});

const userMessageSchema = z.object({
  id: z.string(),
  parts: z
    .array(textPartSchema)
    .min(1, "Send a question.")
    .refine((parts) => parts.some((part) => part.text.trim() !== ""), "Send a question.")
    .refine(
      (parts) =>
        parts.reduce((total, part) => total + part.text.length, 0) <= CHAT_LIMITS.questionChars,
      `Keep questions under ${CHAT_LIMITS.questionChars} characters.`,
    ),
  role: z.enum(["user"]),
});

const ANSWER_TOO_LONG = "An earlier answer is too long to send back. Start a new conversation.";

// The parts the agent streams. The SDK validates each part's fields and tool
// inputs after this.
const agentPartSchema = z.looseObject({
  type: z.enum(["step-start", "reasoning", "text", "tool-listPosts", "tool-readPost"]),
});

// A model can also call a tool that doesn't exist. The call never has a result,
// and the SDK can't validate it, so it's dropped rather than failing every
// later question in the conversation.
const unknownToolCallSchema = z
  .looseObject({
    type: z.templateLiteral(["tool-", z.string()]),
    state: z.enum(["input-streaming", "input-available", "output-error"]),
  })
  .transform(() => null);

const answerPartSchema = z.union([agentPartSchema, unknownToolCallSchema], {
  error: "Send the conversation as chat messages.",
});

const assistantMessageSchema = z.object({
  id: z.string(),
  parts: z
    .array(answerPartSchema)
    .max(CHAT_LIMITS.answerParts, ANSWER_TOO_LONG)
    .refine((parts) => JSON.stringify(parts).length <= CHAT_LIMITS.answerChars, ANSWER_TOO_LONG)
    .transform((parts) => parts.filter((part) => part !== null)),
  role: z.enum(["assistant"]),
});

export const postRequestBodySchema = z.object(
  {
    messages: z
      .array(z.discriminatedUnion("role", [userMessageSchema, assistantMessageSchema]))
      .min(1, "Send at least one message.")
      .max(CHAT_LIMITS.messages, "This conversation is full. Start a new one to keep asking."),
  },
  { error: "Send the conversation as chat messages." },
);
