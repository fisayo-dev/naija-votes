/** Hard ceiling for every list endpoint. */
export const PAGE_SIZE = 20;

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
export const BODY_LIMIT = "10kb";

/** Coalesce bursts of votes into one tally broadcast per election. */
export const TALLY_BROADCAST_DEBOUNCE_MS = 300;
/** Upper bound on how stale a cached tally can be across API instances. */
export const TALLY_CACHE_TTL_MS = 5_000;
