import { and, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { verifications } from "../db/schema/index.js";

export const verificationRepository = {
  /** Didit returns the same unfinished session for a user, so inserts are idempotent. */
  async upsert(id: string, userId: string, status: string) {
    await db
      .insert(verifications)
      .values({ id, userId, status })
      .onConflictDoUpdate({ target: verifications.id, set: { status, updatedAt: new Date() }, setWhere: eq(verifications.userId, userId) });
  },

  async findForUser(id: string, userId: string) {
    const [row] = await db
      .select()
      .from(verifications)
      .where(and(eq(verifications.id, id), eq(verifications.userId, userId)))
      .limit(1);
    return row ?? null;
  },

  async findById(id: string) {
    const [row] = await db.select().from(verifications).where(eq(verifications.id, id)).limit(1);
    return row ?? null;
  },

  async setStatus(id: string, status: string) {
    await db.update(verifications).set({ status }).where(eq(verifications.id, id));
  },
};
