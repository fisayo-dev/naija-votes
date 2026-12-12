"use client";

import { useEffect, useState } from "react";

/**
 * The candidate the signed-in voter picked in this race, or null.
 * Fetched after load so the results pages stay statically rendered.
 */
export function useMyVote(electionId: string) {
  const [candidateId, setCandidateId] = useState<string | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/me/votes", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { votes?: Record<string, string> } | null) => setCandidateId(d?.votes?.[electionId] ?? null))
      .catch(() => {});
    return () => ctrl.abort();
  }, [electionId]);
  return candidateId;
}
