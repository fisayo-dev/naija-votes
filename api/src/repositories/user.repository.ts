import { and, eq, gt, isNull, lt } from "drizzle-orm";
import { db } from "../db/client.js";
import { sessions, users, votes } from "../db/schema/index.js";

export type UserRow = typeof users.$inferSelect;

export const userRepository = {
  async create(data: Pick<UserRow, "firstName" | "lastName" | "email" | "passwordHash">) {
    const [row] = await db.insert(users).values(data).returning();
    return row!;
  },

  async findByEmail(email: string) {
    const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return row ?? null;
  },

  /** No-op if already verified, so the redirect and the webhook can both apply a decision. */
  async markVerified(id: string, data: { state: string | null; identityHash: string }) {
    await db
      .update(users)
      .set({ verifiedAt: new Date(), state: data.state, identityHash: data.identityHash })
      .where(and(eq(users.id, id), isNull(users.verifiedAt)));
  },

  /** The user's own ballot: election id -> candidate id. */
  async votesByUser(userId: string): Promise<Record<string, string>> {
    const rows = await db.select({ electionId: votes.electionId, candidateId: votes.candidateId }).from(votes).where(eq(votes.userId, userId));
    return Object.fromEntries(rows.map((r) => [r.electionId, r.candidateId]));
  },
};

export const sessionRepository = {
  async create(userId: string, tokenHash: string, expiresAt: Date) {
    await db.insert(sessions).values({ userId, tokenHash, expiresAt });
  },

  /** The user behind a live session, in one query. */
  async findUserByTokenHash(tokenHash: string) {
    const [row] = await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())))
      .limit(1);
    return row?.user ?? null;
  },

  async deleteByTokenHash(tokenHash: string) {
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  },

  async deleteExpired() {
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  },
};
