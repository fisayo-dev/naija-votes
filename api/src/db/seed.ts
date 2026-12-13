/**
 * Loads INEC reference data (elections + candidates) from the frontend's
 * scraped JSON. Idempotent: re-running updates names/parties in place.
 *
 * Needs only DATABASE_URL, so it can run from CI without the app's other secrets.
 *
 *   npm run db:seed                 # uses ../web/src/data/elections.json
 *   npm run db:seed -- path/to.json
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { z } from "zod";
import * as schema from "./schema/index.js";

const { candidates, elections } = schema;
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const db = drizzle({ client: neon(url), schema, casing: "snake_case" });

const person = z.object({ name: z.string().min(1).max(160) });
const file = z.object({
  elections: z.array(
    z.object({
      id: z.string().max(80),
      type: z.enum(["presidential", "governorship"]),
      state: z.string().max(40).nullable(),
      year: z.number().int(),
      source: z.string(),
      candidates: z.array(
        z.object({ id: z.string().max(120), party: z.string().max(16), candidate: person, runningMate: person.nullable() }),
      ),
    }),
  ),
});

const path = resolve(process.argv[2] ?? "../web/src/data/elections.json");
const data = file.parse(JSON.parse(await readFile(path, "utf8")));

const electionRows = data.elections.map(({ candidates: _, ...e }) => e);
const candidateRows = data.elections.flatMap((e) =>
  e.candidates.map((c, i) => ({
    id: c.id,
    electionId: e.id,
    party: c.party,
    name: c.candidate.name,
    runningMate: c.runningMate?.name ?? null,
    position: i,
  })),
);

const upsertElection = (e: (typeof electionRows)[number]) =>
  db.insert(elections).values(e).onConflictDoUpdate({ target: elections.id, set: { type: e.type, state: e.state, year: e.year, source: e.source } });
const upsertCandidate = (c: (typeof candidateRows)[number]) =>
  db.insert(candidates).values(c).onConflictDoUpdate({
    target: candidates.id,
    set: { electionId: c.electionId, party: c.party, name: c.name, runningMate: c.runningMate, position: c.position },
  });

// neon-http batches run as one transaction per round trip.
const [firstE, ...restE] = electionRows.map(upsertElection);
if (firstE) await db.batch([firstE, ...restE]);
for (let i = 0; i < candidateRows.length; i += 100) {
  const [first, ...rest] = candidateRows.slice(i, i + 100).map(upsertCandidate);
  if (first) await db.batch([first, ...rest]);
}

console.log(`Seeded ${electionRows.length} elections and ${candidateRows.length} candidates from ${path}`);
