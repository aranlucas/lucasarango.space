// Shared by the Ask popup and its API route, so it stays free of server imports.

export const suggestions = [
  "How did the Ask DoorDash grocery agent go from prototype to launch?",
  "What has Lucas written about MCP servers?",
  "Why would Lucas be a strong hire for an AI agents team?",
  "What languages and platforms does he work in?",
];

/** Limits for a public endpoint on a free model. */
export const CHAT_LIMITS = {
  messages: 24,
  questionChars: 1000,
  /**
   * One answer's parts, measured as JSON: text, reasoning, and tool calls with
   * their results. listPosts returns about 5,300 characters and the longest
   * post reads back at about 8,500, so a five-step answer that lists posts and
   * reads several still fits.
   */
  answerChars: 64_000,
  /** Five steps of a step boundary, reasoning, text, and a few tool calls each. */
  answerParts: 40,
} as const;

export const WAITING_MESSAGE = "Reading the résumé";
