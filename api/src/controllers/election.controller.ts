import type { Request, Response } from "express";
import { z } from "zod";
import { electionService } from "../services/election.service.js";
import { tallyService } from "../services/tally.service.js";
import { pageQuery } from "../utils/pagination.js";
import { notFound } from "../utils/errors.js";

export const electionsQuery = pageQuery.extend({
  type: z.enum(["presidential", "governorship"]).optional().catch(undefined),
  q: z.string().max(60).optional().catch(undefined),
});

/** Candidate lists are reference data; tallies are live. */
const REFERENCE_CACHE = "public, max-age=300, stale-while-revalidate=86400";
const LIVE_CACHE = "public, max-age=2";

const id = (req: Request) => String(req.params.id);

export const electionController = {
  async list(_req: Request, res: Response) {
    res.set("Cache-Control", REFERENCE_CACHE).json(await electionService.list(res.locals.query));
  },

  async get(req: Request, res: Response) {
    res.set("Cache-Control", REFERENCE_CACHE).json(await electionService.get(id(req)));
  },

  async candidates(req: Request, res: Response) {
    const { cursor, limit } = res.locals.query as z.infer<typeof pageQuery>;
    res.set("Cache-Control", REFERENCE_CACHE).json(await electionService.candidates(id(req), cursor, limit));
  },

  async tally(req: Request, res: Response) {
    if (!(await electionService.exists(id(req)))) throw notFound("Election not found.");
    res.set("Cache-Control", LIVE_CACHE).json(await tallyService.get(id(req)));
  },
};
