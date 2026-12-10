import { and, asc, count, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "../db/client.js";
import { candidates, elections } from "../db/schema/index.js";

export type ElectionRow = typeof elections.$inferSelect;
export type CandidateRow = typeof candidates.$inferSelect;
type ElectionFilter = { type?: ElectionRow["type"]; q?: string };

function where({ type, q }: ElectionFilter): SQL | undefined {
  const search = q ? or(ilike(elections.state, `%${q}%`), ilike(elections.id, `%${q}%`)) : undefined;
  return and(type ? eq(elections.type, type) : undefined, search);
}

export const electionRepository = {
  async list(filter: ElectionFilter, offset: number, limit: number) {
    const w = where(filter);
    const [items, [total]] = await Promise.all([
      // Presidential first, then states alphabetically (enum order puts presidential first).
      db.select().from(elections).where(w).orderBy(asc(elections.type), asc(elections.state)).offset(offset).limit(limit),
      db.select({ n: count() }).from(elections).where(w),
    ]);
    return { items, total: total?.n ?? 0 };
  },

  async findById(id: string) {
    const [row] = await db.select().from(elections).where(eq(elections.id, id)).limit(1);
    return row ?? null;
  },

  async allIds() {
    const rows = await db.select({ id: elections.id }).from(elections);
    return rows.map((r) => r.id);
  },

  async listCandidates(electionId: string, offset: number, limit: number) {
    const w = eq(candidates.electionId, electionId);
    const [items, [total]] = await Promise.all([
      db.select().from(candidates).where(w).orderBy(asc(candidates.position)).offset(offset).limit(limit),
      db.select({ n: count() }).from(candidates).where(w),
    ]);
    return { items, total: total?.n ?? 0 };
  },

  async findCandidate(electionId: string, candidateId: string) {
    const [row] = await db
      .select({ id: candidates.id })
      .from(candidates)
      .where(and(eq(candidates.id, candidateId), eq(candidates.electionId, electionId)))
      .limit(1);
    return row ?? null;
  },
};
