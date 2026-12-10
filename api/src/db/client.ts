import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "../configs/env.js";
import * as schema from "./schema/index.js";

/** Neon over HTTP: no pool to exhaust, one round trip per query. */
export const db = drizzle({ client: neon(env.DATABASE_URL), schema, casing: "snake_case" });
export type DB = typeof db;
