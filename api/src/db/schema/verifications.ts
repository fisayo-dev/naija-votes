import { index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { users } from "./users.js";

/** One row per Didit session we created. The id is Didit's session_id. */
export const verifications = pgTable(
  "verifications",
  {
    id: uuid().primaryKey(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    /** Raw Didit status, e.g. "Not Started", "Approved". */
    status: varchar({ length: 32 }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (t) => [index("verifications_user_id_idx").on(t.userId)],
);
