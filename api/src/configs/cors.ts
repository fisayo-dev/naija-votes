import type { CorsOptions } from "cors";
import { env, isProd } from "./env.js";

/** Exact-match allowlist. In development, localhost on any port is allowed too. */
export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true; // server-to-server (the Next.js server) and same-origin
  if (env.CORS_ORIGINS.includes(origin)) return true;
  return !isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

export const corsOptions: CorsOptions = {
  origin: (origin, cb) => cb(null, isAllowedOrigin(origin)),
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 600,
};
