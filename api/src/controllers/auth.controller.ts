import type { Request, Response } from "express";
import { z } from "zod";
import { authService, toPublicUser } from "../services/auth.service.js";
import { NIGERIAN_STATES } from "../utils/states.js";

const name = z
  .string()
  .trim()
  .min(2, "At least 2 letters")
  .max(50, "Keep it under 50 characters")
  .regex(/^[\p{L}][\p{L}' -]*$/u, "Letters, spaces, hyphens and apostrophes only");
const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email").max(254, "Too long"));

export const signupSchema = z.object({
  firstName: name,
  lastName: name,
  email,
  password: z.string().min(8, "Use at least 8 characters").max(128, "Too long"),
  /** Decides which governorship race the voter can vote in. */
  state: z.enum(NIGERIAN_STATES, { error: "Pick your state" }),
});
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(128, "Too long"),
});

export const authController = {
  async signup(req: Request, res: Response) {
    res.status(201).json(await authService.signup(req.body));
  },
  async login(req: Request, res: Response) {
    res.json(await authService.login(req.body));
  },
  async me(req: Request, res: Response) {
    res.json({ user: await toPublicUser(req.user!) });
  },
  async logout(req: Request, res: Response) {
    await authService.logout(req.sessionTokenHash!);
    res.status(204).end();
  },
};
