import { z } from "zod";
import { PAGE_SIZE } from "../configs/constants.js";

export type Page<T> = { items: T[]; nextCursor: number | null; total: number };

/** `cursor` is an offset (the frontend's infinite scroll sends back `nextCursor`). */
export const pageQuery = z.object({
  cursor: z.coerce.number().int().min(0).max(100_000).catch(0),
  limit: z.coerce.number().int().min(1).max(PAGE_SIZE).catch(PAGE_SIZE),
});

export function toPage<T>(items: T[], offset: number, total: number): Page<T> {
  const next = offset + items.length;
  return { items, nextCursor: next < total ? next : null, total };
}
