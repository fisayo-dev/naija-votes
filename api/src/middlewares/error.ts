import type { ErrorRequestHandler, RequestHandler } from "express";
import { logger } from "../configs/logger.js";
import { HttpError, notFound } from "../utils/errors.js";

export const notFoundHandler: RequestHandler = (_req, _res, next) => next(notFound("Route not found."));

/** Every error leaves as `{ error: { message, fields? } }`; internals never reach the client. */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // body-parser errors (bad JSON, too large) carry a client status.
  const status = err instanceof HttpError ? err.status : typeof err?.status === "number" && err.status < 500 ? err.status : 500;
  if (status >= 500) (req.log ?? logger).error({ err }, "request failed");

  const message =
    err instanceof HttpError ? err.message
    : status === 413 ? "That request is too large."
    : status < 500 ? "That request couldn't be read."
    : "Something went wrong on our side. Try again.";

  if (res.headersSent) return;
  res.status(status).json({ error: { message, ...(err instanceof HttpError && err.fields && { fields: err.fields }) } });
};
