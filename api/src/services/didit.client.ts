import { env } from "../configs/env.js";
import { HttpError } from "../utils/errors.js";

/** Didit v3 session statuses. Compared case-insensitively; the docs show both cases. */
export type DiditStatus =
  | "Not Started" | "In Progress" | "Approved" | "Declined" | "In Review"
  | "Expired" | "Abandoned" | "Kyc Expired" | "Resubmitted" | "Awaiting User";

export type DiditIdVerification = {
  status?: string;
  document_type?: string | null;
  document_number?: string | null;
  personal_number?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  date_of_birth?: string | null;
  issuing_state?: string | null;
  address?: string | null;
  formatted_address?: string | null;
  parsed_address?: { region?: string | null; city?: string | null; country?: string | null } | null;
  warnings?: { short_description?: string; long_description?: string }[];
};

export type DiditDecision = {
  session_id: string;
  status: string;
  vendor_data?: string | null;
  id_verifications?: DiditIdVerification[];
  /** Older v2 payloads use a single object. */
  id_verification?: DiditIdVerification | null;
};

const TIMEOUT_MS = 10_000;

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(new URL(path, env.DIDIT_BASE_URL), {
      ...init,
      headers: { "x-api-key": env.DIDIT_API_KEY, "Content-Type": "application/json", Accept: "application/json", ...init.headers },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (cause) {
    throw new HttpError(503, "The verification service isn't responding. Try again in a moment.", undefined, { cause });
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    // Log-worthy but not user-facing: Didit's error bodies can include config details.
    throw new HttpError(502, "The verification service returned an error. Try again in a moment.", undefined, {
      cause: new Error(`Didit ${init.method ?? "GET"} ${path} -> ${res.status}: ${detail.slice(0, 500)}`),
    });
  }
  return (await res.json()) as T;
}

export const didit = {
  createSession(userId: string, callback: string) {
    return call<{ session_id: string; url: string; status: string }>("/v3/session/", {
      method: "POST",
      body: JSON.stringify({ workflow_id: env.DIDIT_WORKFLOW_ID, vendor_data: userId, callback }),
    });
  },

  getDecision(sessionId: string) {
    return call<DiditDecision>(`/v3/session/${encodeURIComponent(sessionId)}/decision/`);
  },
};
