import { z } from "zod";

const csv = z
  .string()
  .default("")
  .transform((s) => s.split(",").map((v) => v.trim()).filter(Boolean));

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGINS: csv,
  FRONTEND_URL: z.url().default("http://localhost:3000"),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  DATABASE_URL: z.url(),
  IDENTITY_SECRET: z.string().min(32, "IDENTITY_SECRET must be at least 32 characters"),

  DIDIT_API_KEY: z.string().min(1),
  DIDIT_WORKFLOW_ID: z.string().min(1),
  DIDIT_WEBHOOK_SECRET: z.string().min(1),
  DIDIT_BASE_URL: z.url().default("https://verification.didit.me"),

  /** Shared with the Next.js server so it can forward the visitor's IP and user agent. */
  INTERNAL_API_KEY: z.string().min(32, "INTERNAL_API_KEY must be at least 32 characters").optional(),
  /** Arcjet site key. Required in production; without it, protection is off (dev/test only). */
  ARCJET_KEY: z.string().optional(),

  SENTRY_DSN: z.string().optional(),
  SENTRY_TRACES_SAMPLE_RATE: z.coerce.number().min(0).max(1).default(0.1),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment:\n" + z.prettifyError(parsed.error));
  process.exit(1);
}

if (parsed.data.NODE_ENV === "production") {
  for (const key of ["ARCJET_KEY", "INTERNAL_API_KEY"] as const) {
    if (!parsed.data[key]) {
      console.error(`Invalid environment: ${key} is required in production`);
      process.exit(1);
    }
  }
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
