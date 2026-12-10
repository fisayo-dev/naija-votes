import { TALLY_BROADCAST_DEBOUNCE_MS, TALLY_CACHE_TTL_MS } from "../configs/constants.js";
import { voteRepository } from "../repositories/vote.repository.js";

export type Tally = {
  electionId: string;
  totalVotes: number;
  results: { candidateId: string; votes: number }[];
  updatedAt: string;
};

type Listener = (tally: Tally) => void;

const cache = new Map<string, { tally: Tally; at: number }>();
const inflight = new Map<string, Promise<Tally>>();
const pending = new Map<string, NodeJS.Timeout>();
const listeners = new Set<Listener>();

async function compute(electionId: string): Promise<Tally> {
  const rows = await voteRepository.countByCandidate(electionId);
  const results = rows.map((r) => ({ candidateId: r.candidateId, votes: Number(r.votes) })).sort((a, b) => b.votes - a.votes);
  const tally = {
    electionId,
    totalVotes: results.reduce((n, r) => n + r.votes, 0),
    results,
    updatedAt: new Date().toISOString(),
  };
  cache.set(electionId, { tally, at: Date.now() });
  return tally;
}

/** Collapses concurrent reads of the same election into one query. */
function load(electionId: string) {
  let p = inflight.get(electionId);
  if (!p) {
    p = compute(electionId).finally(() => inflight.delete(electionId));
    inflight.set(electionId, p);
  }
  return p;
}

export const tallyService = {
  async get(electionId: string): Promise<Tally> {
    const hit = cache.get(electionId);
    if (hit && Date.now() - hit.at < TALLY_CACHE_TTL_MS) return hit.tally;
    return load(electionId);
  },

  /** Called after a vote. Bursts of votes produce one recount and one broadcast. */
  invalidate(electionId: string) {
    cache.delete(electionId);
    if (pending.has(electionId)) return;
    pending.set(
      electionId,
      setTimeout(() => {
        pending.delete(electionId);
        load(electionId)
          .then((t) => listeners.forEach((fn) => fn(t)))
          .catch(() => {}); // next vote or read retries
      }, TALLY_BROADCAST_DEBOUNCE_MS).unref(),
    );
  },

  onUpdate(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
