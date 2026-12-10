import { count, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { votes } from "../db/schema/index.js";

export const voteRepository = {
  async create(data: { userId: string; electionId: string; candidateId: string }) {
    await db.insert(votes).values(data);
  },

  /** Votes per candidate; served by the (election_id, candidate_id) index. */
  async countByCandidate(electionId: string) {
    return db
      .select({ candidateId: votes.candidateId, votes: count() })
      .from(votes)
      .where(eq(votes.electionId, electionId))
      .groupBy(votes.candidateId);
  },
};
