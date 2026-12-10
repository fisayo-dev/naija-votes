import { Router } from "express";
import { completeSchema, verificationController } from "../controllers/verification.controller.js";
import { ajWrite } from "../configs/arcjet.js";
import { arcjet } from "../middlewares/arcjet.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { byUser } from "./props.js";

/** The webhook needs the raw body for its signature, so it's mounted before the JSON parser in app.ts. */
export const verificationRoutes = Router()
  .post("/session", requireAuth, arcjet(ajWrite, byUser), verificationController.start)
  .post("/complete", requireAuth, arcjet(ajWrite, byUser), validateBody(completeSchema), verificationController.complete);
