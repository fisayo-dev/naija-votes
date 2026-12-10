import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export const hmacSha256 = (secret: string, value: string | Buffer) =>
  createHmac("sha256", secret).update(value).digest("hex");

/** 256-bit URL-safe random token. */
export const randomToken = () => randomBytes(32).toString("base64url");

/** Constant-time comparison of two hex strings. */
export function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ab.length > 0 && ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Constant-time comparison of two strings (compares their SHA-256 so lengths don't leak). */
export function safeEqualText(a: string, b: string): boolean {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}
