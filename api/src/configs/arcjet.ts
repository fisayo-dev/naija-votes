import arcjet, { detectBot, shield, slidingWindow, tokenBucket, validateEmail } from "@arcjet/node";
import { env } from "./env.js";

/**
 * Base protection for every API request: Shield (SQLi/XSS-style attack
 * patterns), bot detection, and a generous per-IP token bucket. Route groups
 * add stricter rules with `withRule`.
 *
 * Arcjet keeps rate-limit state on its side, so limits hold across instances.
 */
const base = arcjet({
  key: env.ARCJET_KEY ?? "ajkey_disabled",
  characteristics: ["ip.src"],
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({ mode: "LIVE", allow: ["CATEGORY:MONITOR"] }),
    tokenBucket({ mode: "LIVE", refillRate: 60, interval: 60, capacity: 120 }),
  ],
});

export const arcjetEnabled = Boolean(env.ARCJET_KEY) && env.NODE_ENV !== "test";

export const ajApi = base;

/** Sign-in/sign-up: brute-force guard per IP, plus per IP+email, plus disposable-email check. */
export const ajAuth = base
  .withRule(slidingWindow({ mode: "LIVE", interval: "15m", max: 50 }))
  .withRule(slidingWindow({ mode: "LIVE", interval: "15m", max: 10, characteristics: ["ip.src", "account"] }));

export const ajSignup = ajAuth.withRule(validateEmail({ mode: "LIVE", deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"] }));

/** Votes and verification: per signed-in user, so shared IPs (campus, mobile NAT) don't block each other. */
export const ajWrite = base.withRule(slidingWindow({ mode: "LIVE", interval: "1m", max: 20, characteristics: ["userId"] }));

/** socket.io handshakes come straight from browsers. */
export const ajSocket = arcjet({
  key: env.ARCJET_KEY ?? "ajkey_disabled",
  characteristics: ["ip.src"],
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({ mode: "LIVE", allow: [] }),
    tokenBucket({ mode: "LIVE", refillRate: 10, interval: 60, capacity: 20 }),
  ],
});
