// Loaded with `--import` before anything else so Sentry can instrument Express and http.
import * as Sentry from "@sentry/node";

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? "development",
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    // Bodies hold passwords; auth headers hold session tokens. Collect neither.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpBodies: [],
      httpHeaders: { request: { deny: ["authorization", "cookie", "x-api-key", "x-signature"] }, response: false },
    },
  });
}
