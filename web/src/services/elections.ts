import "server-only";
import data from "@/data/elections.json";
import { PAGE_SIZE } from "@/configs/site";
import type { Candidate, Election, ElectionSummary, Page, Party, Person } from "@/types/election";

/**
 * Candidate data is reference data published by INEC, so it ships with the
 * frontend. Votes, users and tallies live in the API.
 */
const elections = data.elections as Election[];
const parties = data.parties as Record<string, Party>;
const byId = new Map(elections.map((e) => [e.id, e]));

export function electionTitle(e: Pick<Election, "type" | "state">) {
  return e.type === "presidential" ? "Presidential election" : `${e.state} governorship`;
}

function paginate<T>(all: T[], cursor = 0, limit = PAGE_SIZE): Page<T> {
  const size = Math.min(Math.max(limit, 1), PAGE_SIZE);
  const start = Math.max(cursor, 0);
  const items = all.slice(start, start + size);
  const next = start + items.length;
  return { items, nextCursor: next < all.length ? next : null, total: all.length };
}

function summarize(e: Election): ElectionSummary {
  const { candidates, ...rest } = e;
  return {
    ...rest,
    title: electionTitle(e),
    candidateCount: candidates.length,
    leaders: candidates
      .filter((c) => c.candidate.photo)
      .slice(0, 4)
      .map(({ id, party, candidate }) => ({ id, party, candidate })),
  };
}

export function listElections(opts: { cursor?: number; type?: string; q?: string } = {}) {
  const q = opts.q?.trim().toLowerCase();
  const filtered = elections.filter(
    (e) =>
      (!opts.type || e.type === opts.type) &&
      (!q || electionTitle(e).toLowerCase().includes(q)),
  );
  const page = paginate(filtered, opts.cursor);
  return { ...page, items: page.items.map(summarize) };
}

export function getElection(id: string): Election | null {
  return byId.get(id) ?? null;
}

export function getElectionSummary(id: string): ElectionSummary | null {
  const e = byId.get(id);
  return e ? summarize(e) : null;
}

/** `q` matches the candidate, running mate, party code or party name. */
export function listCandidates(electionId: string, cursor?: number, query?: string): Page<Candidate> | null {
  const e = byId.get(electionId);
  if (!e) return null;
  const q = query?.trim().toLowerCase();
  const filtered = q
    ? e.candidates.filter((c) =>
        [c.candidate.name, c.runningMate?.name, c.party, parties[c.party]?.name].some((s) => s?.toLowerCase().includes(q)),
      )
    : e.candidates;
  return paginate(filtered, cursor);
}

export function getParties() {
  return parties;
}

export function getParty(code: string): Party {
  return parties[code] ?? { code, name: code, logo: null };
}

export function governorshipForState(state: string) {
  return elections.find((e) => e.type === "governorship" && e.state === state) ?? null;
}

export function allElectionIds() {
  return elections.map((e) => e.id);
}

export const STATES_WITH_GOVERNORSHIP = elections
  .filter((e) => e.type === "governorship")
  .map((e) => e.state as string);

export function getCandidate(electionId: string, candidateId: string): Candidate | null {
  return byId.get(electionId)?.candidates.find((c) => c.id === candidateId) ?? null;
}

export type VotedPick = {
  electionId: string;
  candidateId: string;
  title: string;
  name: string;
  photo: string | null;
  party: Party;
};

/** What a voter picked in one race, ready to display; null if the race or candidate is unknown. */
export function votedPick(electionId: string, candidateId: string | undefined): VotedPick | null {
  const election = byId.get(electionId);
  const pick = candidateId ? election?.candidates.find((c) => c.id === candidateId) : undefined;
  if (!election || !pick) return null;
  return {
    electionId,
    candidateId: pick.id,
    title: electionTitle(election),
    name: pick.candidate.name,
    photo: pick.candidate.photo,
    party: getParty(pick.party),
  };
}

/** Public, voter-anonymous link for "I voted for X in this race". */
export function sharePath(electionId: string, candidateId: string) {
  return `/share/${electionId}/${candidateId}`;
}

/** Every (election, candidate) pair, for prerendering share pages. */
export function allCandidateParams() {
  return elections.flatMap((e) => e.candidates.map((c) => ({ electionId: e.id, candidateId: c.id })));
}

/** Well-known presidential faces, as [ticket, which half]. Order alternates parties so nothing reads as a ranking. */
const FEATURED_PRESIDENTIAL: [ticket: string, who: "candidate" | "runningMate"][] = [
  ["presidential-2027-apc", "candidate"],
  ["presidential-2027-ndc", "candidate"],
  ["presidential-2027-adc", "candidate"],
  ["presidential-2027-ndc", "runningMate"],
  ["presidential-2027-aac", "candidate"],
  ["presidential-2027-apm", "candidate"],
  ["presidential-2027-apc", "runningMate"],
  ["presidential-2027-adc", "runningMate"],
];
/** Governorship races: best-known parties first. */
const PROMINENT_PARTIES = ["APC", "ADC", "NDC", "APM", "PDP", "LP"];

/** Up to 8 photographed people to decorate a race's hero or share image. Not a ranking. */
export function featuredFaces(electionId: string): Person[] {
  const election = byId.get(electionId);
  if (!election) return [];
  const people =
    election.type === "presidential"
      ? FEATURED_PRESIDENTIAL.map(([ticket, who]) => election.candidates.find((c) => c.id === ticket)?.[who])
      : [...election.candidates]
          .sort((a, b) => (PROMINENT_PARTIES.indexOf(a.party) + 1 || 99) - (PROMINENT_PARTIES.indexOf(b.party) + 1 || 99))
          .map((c) => c.candidate);
  return people.filter((p): p is Person => !!p?.photo).slice(0, 8);
}
