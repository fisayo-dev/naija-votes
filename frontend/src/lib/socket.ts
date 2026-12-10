"use client";

import { io, type Socket } from "socket.io-client";
import { siteConfig } from "@/configs/site";

let socket: Socket | null = null;

/** One shared connection to the results namespace. */
export function getResultsSocket() {
  socket ??= io(`${siteConfig.apiUrl}/results`, {
    transports: ["websocket"],
    autoConnect: true,
    reconnectionDelayMax: 10_000,
  });
  return socket;
}
