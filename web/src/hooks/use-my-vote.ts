"use client";

import { useEffect, useState } from "react";

/**
 * The candidate the signed-in voter picked in this race: undefined while loading,
 * null if they haven't voted (or are signed out).
 * Fetched after load so the results pages stay statically rendered.
 */
export function useMyVote(electionId: string) {
  const [candidateId, setCandidateId] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/me/votes", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { votes?: Record<string, string> } | null) => setCandidateId(d?.votes?.[electionId] ?? null))
      .catch(() => {
        if (!ctrl.signal.aborted) setCandidateId(null);
      });
    return () => ctrl.abort();
  }, [electionId]);
  return candidateId;
}
