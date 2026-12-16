import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

import { DEFAULT_CHAT_MODEL } from "@/lib/ai/models";

export const env = createEnv({
  server: {
    ZEROROUTER_BASE_URL: z.url().optional(),
    ZEROROUTER_API_KEY: z.string().min(1).optional(),
    ZEROROUTER_MODEL: z.string().min(1).default(DEFAULT_CHAT_MODEL),
  },
  runtimeEnv: {
    ZEROROUTER_BASE_URL: process.env.ZEROROUTER_BASE_URL,
    ZEROROUTER_API_KEY: process.env.ZEROROUTER_API_KEY,
    ZEROROUTER_MODEL: process.env.ZEROROUTER_MODEL,
  },
  emptyStringAsUndefined: true,
});
