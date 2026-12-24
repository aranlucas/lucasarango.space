import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    ZEROROUTER_BASE_URL: z.url().optional(),
    ZEROROUTER_API_KEY: z.string().min(1).optional(),
  },
  runtimeEnv: {
    ZEROROUTER_BASE_URL: process.env.ZEROROUTER_BASE_URL,
    ZEROROUTER_API_KEY: process.env.ZEROROUTER_API_KEY,
  },
  emptyStringAsUndefined: true,
});
