import type { RequestHandler } from "express";
import type { z } from "zod";
import { badRequest } from "../utils/errors.js";

function fieldErrors(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0] ?? "_")] ??= issue.message;
  return fields;
}

/** Parses `req.body` in place; unknown keys are stripped. */
export const validateBody =
  <T extends z.ZodType>(schema: T): RequestHandler =>
  (req, _res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) return next(badRequest("Check the highlighted fields.", fieldErrors(parsed.error)));
    req.body = parsed.data;
    next();
  };

/** Express 5 makes `req.query` read-only, so parsed queries go on `res.locals.query`. */
export const validateQuery =
  <T extends z.ZodType>(schema: T): RequestHandler =>
  (req, res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) return next(badRequest("Invalid query.", fieldErrors(parsed.error)));
    res.locals.query = parsed.data;
    next();
  };
