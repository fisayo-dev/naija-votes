import { electionRepository, type CandidateRow, type ElectionRow } from "../repositories/election.repository.js";
import { notFound } from "../utils/errors.js";
import { toPage } from "../utils/pagination.js";

export const electionTitle = (e: Pick<ElectionRow, "type" | "state">) =>
  e.type === "presidential" ? "Presidential election" : `${e.state} governorship`;

const present = (e: ElectionRow) => ({ ...e, title: electionTitle(e) });
const presentCandidate = (c: CandidateRow) => ({ id: c.id, party: c.party, name: c.name, runningMate: c.runningMate });

/** Strip LIKE wildcards so a search for "%" doesn't match everything. */
const cleanQuery = (q?: string) => q?.replace(/[%_\\]/g, "").trim() || undefined;

/** Election ids never change at runtime; cache them for vote and socket validation. */
let ids: Promise<Set<string>> | null = null;

export const electionService = {
  async list(opts: { cursor: number; limit: number; type?: ElectionRow["type"]; q?: string }) {
    const { items, total } = await electionRepository.list({ type: opts.type, q: cleanQuery(opts.q) }, opts.cursor, opts.limit);
    return toPage(items.map(present), opts.cursor, total);
  },

  async get(id: string) {
    const e = await electionRepository.findById(id);
    if (!e) throw notFound("Election not found.");
    return present(e);
  },

  async candidates(electionId: string, cursor: number, limit: number) {
    if (!(await electionService.exists(electionId))) throw notFound("Election not found.");
    const { items, total } = await electionRepository.listCandidates(electionId, cursor, limit);
    return toPage(items.map(presentCandidate), cursor, total);
  },

  async exists(id: string) {
    ids ??= electionRepository.allIds().then((list) => new Set(list)).catch((e) => ((ids = null), Promise.reject(e)));
    return (await ids).has(id);
  },
};
