/** Canonical names, matching `state` on governorship elections. Voters pick one at sign-up. */
export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara", "FCT",
] as const;

export type NigerianState = (typeof NIGERIAN_STATES)[number];

const BY_KEY = new Map<string, NigerianState>(NIGERIAN_STATES.map((s) => [s.toLowerCase(), s]));

/**
 * The canonical name for a stored state, ignoring case and stray spaces
 * ("ogun", " OGUN " -> "Ogun"), so rows edited by hand still match elections.
 * Null when it isn't a Nigerian state.
 */
export function canonicalState(value: string | null | undefined): NigerianState | null {
  return value ? (BY_KEY.get(value.trim().replace(/\s+/g, " ").toLowerCase()) ?? null) : null;
}
