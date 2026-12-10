import type { RequestHandler } from "express";
import { authService } from "../services/auth.service.js";
import { unauthorized } from "../utils/errors.js";

const BEARER = /^Bearer ([A-Za-z0-9_-]{20,100})$/;

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = BEARER.exec(req.headers.authorization ?? "")?.[1];
  if (!token) return next(unauthorized());
  const session = await authService.authenticate(token);
  if (!session) return next(unauthorized("Your session has ended. Sign in again."));
  req.user = session.user;
  req.sessionTokenHash = session.tokenHash;
  next();
};
