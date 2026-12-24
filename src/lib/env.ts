import { z } from "zod";

const AiMockSchema = z
  .string()
  .transform((value) => value === "true" || value === "1")
  .default(false);

const EnvSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  DATABASE_URL_UNPOOLED: z.string().url().optional(),
  AUTH_SECRET: z.string().min(1).optional(),
  AUTH_GOOGLE_ID: z.string().min(1).optional(),
  AUTH_GOOGLE_SECRET: z.string().min(1).optional(),
  AUTH_URL: z.string().url().optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_MODEL: z.string().min(1).default("gemini-3.5-flash-lite"),
  GEMINI_EMBEDDING_MODEL: z.string().min(1).default("gemini-embedding-001"),
  EMBEDDING_DIM: z.coerce.number().default(768),
  CRON_SECRET: z.string().min(1).optional(),
  DEMO_USER_ID: z.string().uuid().optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  DIGEST_FROM_EMAIL: z.string().email().optional(),
  AI_MOCK: AiMockSchema,
});

type Env = z.infer<typeof EnvSchema>;

let cachedEnv: Env | null = null;

export function resetEnvCache(): void {
  cachedEnv = null;
}

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment variables: ${parsed.error.message}`);
  }
  cachedEnv = parsed.data;
  return parsed.data;
}
