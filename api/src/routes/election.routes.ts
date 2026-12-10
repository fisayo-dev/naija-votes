import { Router } from "express";
import { electionController, electionsQuery } from "../controllers/election.controller.js";
import { ajApi } from "../configs/arcjet.js";
import { arcjet } from "../middlewares/arcjet.js";
import { validateQuery } from "../middlewares/validate.js";
import { pageQuery } from "../utils/pagination.js";

export const electionRoutes = Router()
  .use(arcjet(ajApi))
  .get("/", validateQuery(electionsQuery), electionController.list)
  .get("/:id", electionController.get)
  .get("/:id/candidates", validateQuery(pageQuery), electionController.candidates)
  .get("/:id/tally", electionController.tally);
