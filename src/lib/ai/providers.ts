import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

import { env } from "@/env";
import { DEFAULT_CHAT_MODEL } from "@/lib/ai/models";
import { ChatbotError } from "@/lib/errors";

export function getLanguageModel() {
  if (env.ZEROROUTER_BASE_URL === undefined || env.ZEROROUTER_API_KEY === undefined) {
    throw new ChatbotError(
      "offline:chat",
      "Chat is unavailable: configure ZEROROUTER_BASE_URL and ZEROROUTER_API_KEY.",
    );
  }

  const provider = createOpenAICompatible({
    name: "zerorouter",
    baseURL: env.ZEROROUTER_BASE_URL,
    apiKey: env.ZEROROUTER_API_KEY,
  });

  return provider.chatModel(DEFAULT_CHAT_MODEL);
}
