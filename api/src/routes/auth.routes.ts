import { Router, type Request } from "express";
import { authController, loginSchema, signupSchema } from "../controllers/auth.controller.js";
import { ajApi, ajAuth, ajSignup } from "../configs/arcjet.js";
import { arcjet } from "../middlewares/arcjet.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";

// Runs after validateBody, so the email is already trimmed and lower-cased.
const account = (req: Request) => ({ account: String(req.body.email) });
const signupProps = (req: Request) => ({ ...account(req), email: String(req.body.email) });

export const authRoutes = Router()
  .post("/signup", validateBody(signupSchema), arcjet(ajSignup, signupProps), authController.signup)
  .post("/login", validateBody(loginSchema), arcjet(ajAuth, account), authController.login)
  .get("/me", arcjet(ajApi), requireAuth, authController.me)
  .post("/logout", arcjet(ajApi), requireAuth, authController.logout);
