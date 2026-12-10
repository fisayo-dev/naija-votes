import type { Server } from "socket.io";
import { z } from "zod";
import { logger } from "../configs/logger.js";
import { electionService } from "../services/election.service.js";
import { tallyService } from "../services/tally.service.js";

const MAX_ROOMS_PER_SOCKET = 5;
const payload = z.object({ electionId: z.string().min(1).max(80) });
const room = (electionId: string) => `election:${electionId}`;

/**
 * `/results` namespace. Clients subscribe to elections they're viewing and
 * receive `results:tally` whenever votes land. Read-only: no auth needed.
 */
export function registerResultsSocket(io: Server) {
  const nsp = io.of("/results");

  tallyService.onUpdate((tally) => nsp.to(room(tally.electionId)).emit("results:tally", tally));

  nsp.on("connection", (socket) => {
    socket.on("results:subscribe", async (raw: unknown) => {
      const parsed = payload.safeParse(raw);
      if (!parsed.success) return;
      const { electionId } = parsed.data;
      const joined = [...socket.rooms].filter((r) => r.startsWith("election:")).length;
      if (joined >= MAX_ROOMS_PER_SOCKET) return;
      try {
        if (!(await electionService.exists(electionId))) return;
        await socket.join(room(electionId));
        socket.emit("results:tally", await tallyService.get(electionId));
      } catch (err) {
        logger.warn({ err, electionId }, "results:subscribe failed");
      }
    });

    socket.on("results:unsubscribe", (raw: unknown) => {
      const parsed = payload.safeParse(raw);
      if (parsed.success) void socket.leave(room(parsed.data.electionId));
    });
  });
}
