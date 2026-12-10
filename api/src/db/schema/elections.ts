import { index, integer, pgEnum, pgTable, smallint, text, timestamp, uuid, varchar, unique } from "drizzle-orm/pg-core";
import { users } from "./users.js";

export const electionType = pgEnum("election_type", ["presidential", "governorship"]);

export const elections = pgTable(
  "elections",
  {
    id: varchar({ length: 80 }).primaryKey(),
    type: electionType().notNull(),
    state: varchar({ length: 40 }),
    year: smallint().notNull(),
    source: text().notNull(),
  },
  (t) => [index("elections_type_idx").on(t.type), index("elections_state_idx").on(t.state)],
);

export const candidates = pgTable(
  "candidates",
  {
    id: varchar({ length: 120 }).primaryKey(),
    electionId: varchar({ length: 80 })
      .notNull()
      .references(() => elections.id, { onDelete: "cascade" }),
    party: varchar({ length: 16 }).notNull(),
    name: varchar({ length: 160 }).notNull(),
    runningMate: varchar({ length: 160 }),
    /** Ballot order, as published by INEC. */
    position: integer().notNull(),
  },
  (t) => [index("candidates_election_position_idx").on(t.electionId, t.position)],
);

export const votes = pgTable(
  "votes",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    electionId: varchar({ length: 80 }).notNull().references(() => elections.id),
    candidateId: varchar({ length: 120 }).notNull().references(() => candidates.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // One vote per voter per race, enforced by the database, not just the app.
    unique("votes_user_election_uq").on(t.userId, t.electionId),
    index("votes_election_candidate_idx").on(t.electionId, t.candidateId),
  ],
);
