import { ChatbotError, errorResponseSchema } from "@/lib/errors";

/**
 * fetch for the chat transport: a failed request throws the route's
 * ChatbotError, so useChat's error carries the reader-facing message.
 */
export async function fetchWithErrorHandlers(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init);

  if (!response.ok) {
    const body = errorResponseSchema.safeParse(await response.json().catch(() => null));

    // A platform timeout or another unrecognized error reads as offline.
    throw body.success
      ? new ChatbotError(body.data.code, body.data.message)
      : new ChatbotError("offline:chat");
  }

  return response;
}
