import { isIP } from "node:net";
import type { IncomingMessage } from "node:http";
import type { RequestHandler } from "express";
import { env } from "../configs/env.js";
import { safeEqualText } from "../utils/crypto.js";

export type ClientInfo = {
  ip: string;
  userAgent: string;
  /** True when the request came from our Next.js server with the shared key. */
  trusted: boolean;
};

/** Headers Arcjet must never see: credentials and our shared key. */
const PRIVATE_HEADERS = ["authorization", "cookie", "x-internal-key", "x-client-ip", "x-client-user-agent"];

/**
 * The frontend calls the API from its server, so the socket address and
 * user agent are the Next.js server's. When it presents INTERNAL_API_KEY we
 * trust the visitor's IP and user agent it forwards; otherwise we use our own.
 */
export function resolveClient(req: IncomingMessage, fallbackIp: string | undefined): ClientInfo {
  const key = req.headers["x-internal-key"];
  const trusted = typeof key === "string" && !!env.INTERNAL_API_KEY && safeEqualText(key, env.INTERNAL_API_KEY);
  const fwdIp = req.headers["x-client-ip"];
  const fwdUa = req.headers["x-client-user-agent"];
  return {
    ip: trusted && typeof fwdIp === "string" && isIP(fwdIp) ? fwdIp : (fallbackIp ?? req.socket.remoteAddress ?? ""),
    userAgent: (trusted && typeof fwdUa === "string" ? fwdUa : (req.headers["user-agent"] ?? "")).slice(0, 512),
    trusted,
  };
}

/** A copy of the request as Arcjet should see it: visitor's user agent, no secrets. */
export function arcjetRequest(req: IncomingMessage & { originalUrl?: string }, client: ClientInfo) {
  const headers: Record<string, string | string[] | undefined> = { ...req.headers, "user-agent": client.userAgent };
  for (const h of PRIVATE_HEADERS) delete headers[h];
  return { headers, socket: req.socket, method: req.method, httpVersion: req.httpVersion, url: req.url, originalUrl: req.originalUrl };
}

export const clientContext: RequestHandler = (req, res, next) => {
  res.locals.client = resolveClient(req, req.ip);
  next();
};
