import { isSpoofedBot } from "@arcjet/inspect";
import type { ArcjetDecision, ArcjetNode } from "@arcjet/node";
import type { Request, RequestHandler } from "express";
import { arcjetEnabled } from "../configs/arcjet.js";
import { logger } from "../configs/logger.js";
import { HttpError, badRequest } from "../utils/errors.js";
import { arcjetRequest, type ClientInfo } from "./client.js";

/** Turns a decision into an HttpError, or null to let the request through. */
export function decisionError(decision: ArcjetDecision, client: Pick<ClientInfo, "trusted">): HttpError | null {
  if (decision.isErrored()) {
    // Fail open: an Arcjet outage shouldn't take voting down.
    logger.warn({ reason: decision.reason.message }, "arcjet error, allowing request");
    return null;
  }
  if (decision.isDenied()) {
    const { reason } = decision;
    if (reason.isRateLimit()) {
      const err = new HttpError(429, "Too many requests. Wait a moment and try again.");
      return Object.assign(err, { retryAfter: reason.reset });
    }
    if (reason.isEmail()) return badRequest("Use a real, non-disposable email address.", { email: "Use a real, non-disposable email address." });
    if (reason.isBot()) return new HttpError(403, "Automated traffic isn't allowed.");
    return new HttpError(403, "This request was blocked.");
  }
  if (decision.results.some(isSpoofedBot)) return new HttpError(403, "Automated traffic isn't allowed.");
  // Direct callers from datacenters (not our own Next.js server) are almost always scripts.
  if (!client.trusted && decision.ip.isHosting()) return new HttpError(403, "Requests from hosting providers aren't allowed.");
  return null;
}

/**
 * Runs an Arcjet profile for this route. `props` supplies the profile's rule
 * inputs, such as the email for validateEmail or the user id for per-user limits.
 */
export function arcjet(aj: ArcjetNode<{ requested: number }>): RequestHandler;
export function arcjet<P extends object>(aj: ArcjetNode<{ requested: number } & P>, props: (req: Request) => NoInfer<P>): RequestHandler;
export function arcjet(aj: ArcjetNode<{ requested: number }>, props: (req: Request) => object = () => ({})): RequestHandler {
  return async (req, res, next) => {
    if (!arcjetEnabled) return next();
    const client = res.locals.client as ClientInfo;
    // Every profile includes the base token bucket, which needs `requested`.
    const decision = await aj.protect(arcjetRequest(req, client), { ipSrc: client.ip, requested: 1, ...props(req) });
    const err = decisionError(decision, client);
    if (!err) return next();
    const retryAfter = (err as { retryAfter?: number }).retryAfter;
    if (retryAfter) res.set("Retry-After", String(retryAfter));
    next(err);
  };
}
