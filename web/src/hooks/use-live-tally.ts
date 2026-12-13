"use client";

import { useEffect, useState } from "react";
import { getResultsSocket } from "@/lib/socket";
import { siteConfig } from "@/configs/site";
import type { Tally } from "@/types/election";

/** Initial tally over HTTP, then live updates over socket.io. */
export function useLiveTally(electionId: string) {
  const [tally, setTally] = useState<Tally | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${siteConfig.apiUrl}/v1/elections/${electionId}/tally`)
      .then((r) => (r.ok ? r.json() : null))
      .then((t: Tally | null) => !cancelled && t && setTally((cur) => cur ?? t))
      .catch(() => {});

    const socket = getResultsSocket();
    const join = () => socket.emit("results:subscribe", { electionId });
    const onTally = (t: Tally) => {
      if (t.electionId !== electionId) return;
      setTally((cur) => (!cur || t.updatedAt >= cur.updatedAt ? t : cur));
    };

    if (socket.connected) join();
    socket.on("connect", join);
    socket.on("results:tally", onTally);
    return () => {
      cancelled = true;
      socket.emit("results:unsubscribe", { electionId });
      socket.off("connect", join);
      socket.off("results:tally", onTally);
    };
  }, [electionId]);

  return { tally };
}
