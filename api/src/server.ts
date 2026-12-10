import { createServer } from "node:http";
import * as Sentry from "@sentry/node";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { ajSocket, arcjetEnabled } from "./configs/arcjet.js";
import { isAllowedOrigin } from "./configs/cors.js";
import { env } from "./configs/env.js";
import { logger } from "./configs/logger.js";
import { decisionError } from "./middlewares/arcjet.js";
import { arcjetRequest, resolveClient } from "./middlewares/client.js";
import { sessionRepository } from "./repositories/user.repository.js";
import { registerResultsSocket } from "./sockets/results.socket.js";

const app = createApp();

/** Same proxy rule as Express's `trust proxy` setting: take the Nth address from the right. */
function forwardedIp(req: import("node:http").IncomingMessage): string | undefined {
  if (!env.TRUST_PROXY) return req.socket.remoteAddress;
  const chain = String(req.headers["x-forwarded-for"] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return chain[chain.length - env.TRUST_PROXY] ?? req.socket.remoteAddress;
}
const server = createServer(app);

const io = new Server(server, {
  cors: { origin: (origin, cb) => cb(null, isAllowedOrigin(origin)) },
  serveClient: false,
  maxHttpBufferSize: 1e4, // clients only send tiny subscribe messages
  pingInterval: 25_000,
  pingTimeout: 20_000,
  // Bot detection and connection rate limits on every handshake.
  allowRequest: (req, done) => {
    if (!arcjetEnabled) return done(null, true);
    const client = resolveClient(req, forwardedIp(req));
    ajSocket
      .protect(arcjetRequest(req, client), { ipSrc: client.ip, requested: 1 })
      .then((d) => done(null, !decisionError(d, client)))
      .catch(() => done(null, true));
  },
});
registerResultsSocket(io);

server.headersTimeout = 20_000;
server.requestTimeout = 30_000;
server.listen(env.PORT, () => logger.info(`NaijaVotes API on :${env.PORT}`));

// Hourly sweep of expired sessions.
const sweep = setInterval(() => sessionRepository.deleteExpired().catch((err) => logger.warn({ err }, "session sweep failed")), 3_600_000);
sweep.unref();

function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`);
  clearInterval(sweep);
  io.close();
  server.close(() => void Sentry.close(2_000).finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => logger.error({ err }, "unhandled rejection"));
