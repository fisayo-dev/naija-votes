import { Router } from "express";
import { authRoutes } from "./auth.routes.js";
import { electionRoutes } from "./election.routes.js";
import { verificationRoutes } from "./verification.routes.js";
import { voteRoutes } from "./vote.routes.js";

export const v1 = Router()
  .use("/auth", authRoutes)
  .use("/elections", electionRoutes)
  .use("/verification", verificationRoutes)
  .use("/votes", voteRoutes);
