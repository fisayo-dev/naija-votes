import * as Sentry from "@sentry/node";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { BODY_LIMIT } from "./configs/constants.js";
import { corsOptions } from "./configs/cors.js";
import { env } from "./configs/env.js";
import { logger } from "./configs/logger.js";
import { verificationController } from "./controllers/verification.controller.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.js";
import { clientContext } from "./middlewares/client.js";
import { v1 } from "./routes/index.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY);
  app.set("etag", "strong");

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors(corsOptions));
  app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === "/health" } }));

  app.get("/health", (_req, res) => res.json({ ok: true }));

  // Raw body for the signature check, so this comes before express.json().
  app.post("/v1/verification/webhook", express.raw({ type: "application/json", limit: "256kb" }), verificationController.webhook);

  // Arcjet (shield, bots, rate limits) runs per route group; see routes/ and configs/arcjet.ts.
  app.use(clientContext);
  app.use(express.json({ limit: BODY_LIMIT, strict: true }));

  app.use("/v1", v1);
  app.use(notFoundHandler);

  Sentry.setupExpressErrorHandler(app);
  app.use(errorHandler);

  return app;
}
