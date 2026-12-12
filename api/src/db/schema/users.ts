import { index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  firstName: varchar({ length: 50 }).notNull(),
  lastName: varchar({ length: 50 }).notNull(),
  email: varchar({ length: 254 }).notNull().unique(),
  passwordHash: varchar({ length: 255 }).notNull(),
  /** Set when Didit approves the voter's card. */
  verifiedAt: timestamp({ withTimezone: true }),
  /** State the voter picked at sign-up. Null only for accounts made before it was asked. */
  state: varchar({ length: 40 }),
  /** HMAC of the document number. Unique so one card can back only one account. */
  identityHash: varchar({ length: 64 }).unique(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    /** SHA-256 of the bearer token; the raw token is never stored. */
    tokenHash: varchar({ length: 64 }).notNull().unique(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId), index("sessions_expires_at_idx").on(t.expiresAt)],
);
