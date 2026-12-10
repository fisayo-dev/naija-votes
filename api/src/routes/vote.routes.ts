import { Router } from "express";
import { voteController, voteSchema } from "../controllers/vote.controller.js";
import { ajWrite } from "../configs/arcjet.js";
import { arcjet } from "../middlewares/arcjet.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { byUser } from "./props.js";

export const voteRoutes = Router().post("/", requireAuth, arcjet(ajWrite, byUser), validateBody(voteSchema), voteController.cast);
