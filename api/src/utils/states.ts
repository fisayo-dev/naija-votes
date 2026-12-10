/** Canonical names, matching `state` on governorship elections. */
export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara", "FCT",
] as const;

export type NigerianState = (typeof NIGERIAN_STATES)[number];

const ALIASES: Record<string, NigerianState> = {
  "federal capital territory": "FCT",
  abuja: "FCT",
  nassarawa: "Nasarawa",
  "akwa-ibom": "Akwa Ibom",
  akwaibom: "Akwa Ibom",
  "cross-river": "Cross River",
  crossriver: "Cross River",
};

const norm = (s: string) => s.toLowerCase().replace(/\bstate\b/g, " ").replace(/[^a-z\s-]/g, " ").replace(/\s+/g, " ").trim();
const LOOKUP = new Map<string, NigerianState>([
  ...NIGERIAN_STATES.map((s) => [norm(s), s] as const),
  ...Object.entries(ALIASES),
]);

/** Exact match of a region field such as "Lagos State" or "LAGOS". */
export function matchState(value: string | null | undefined): NigerianState | null {
  if (!value) return null;
  return LOOKUP.get(norm(value)) ?? null;
}

/**
 * Finds a state name inside free text such as an address. Prefers the last
 * mention, since addresses end with the state ("12 Kano Road, Ikeja, Lagos").
 * Matches whole words only, so "Nigeria" never reads as "Niger".
 */
export function findStateInText(text: string | null | undefined): NigerianState | null {
  if (!text) return null;
  const hay = ` ${norm(text)} `;
  let best: { state: NigerianState; at: number } | null = null;
  for (const [key, state] of [...LOOKUP].sort((a, b) => b[0].length - a[0].length)) {
    const at = hay.lastIndexOf(` ${key} `);
    if (at >= 0 && (!best || at > best.at)) best = { state, at };
  }
  return best?.state ?? null;
}
