import type { Request, Response } from "express";
import { z } from "zod";
import { voteService } from "../services/vote.service.js";

export const voteSchema = z.object({
  electionId: z.string().min(1).max(80),
  candidateId: z.string().min(1).max(120),
});

export const voteController = {
  async cast(req: Request, res: Response) {
    await voteService.cast(req.user!, req.body.electionId, req.body.candidateId);
    res.status(201).json({ ok: true });
  },
};
