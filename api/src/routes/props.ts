import type { Request } from "express";

/** Arcjet characteristic for per-user limits. Use after requireAuth. */
export const byUser = (req: Request) => ({ userId: req.user!.id });
