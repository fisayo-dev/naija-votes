import { env } from "../configs/env.js";
import { userRepository } from "../repositories/user.repository.js";
import { verificationRepository } from "../repositories/verification.repository.js";
import { hmacSha256 } from "../utils/crypto.js";
import { conflict, HttpError, isUniqueViolation, notFound } from "../utils/errors.js";
import { findStateInText, matchState } from "../utils/states.js";
import { didit, type DiditDecision, type DiditIdVerification } from "./didit.client.js";
import type { AuthUser } from "../types/user.js";

export type Outcome = { status: "approved" | "declined" | "in_review" | "pending"; reason?: string; state?: string | null };

export function mapStatus(status: string): Outcome["status"] {
  switch (status.trim().toLowerCase()) {
    case "approved":
      return "approved";
    case "declined":
    case "expired":
    case "abandoned":
    case "kyc expired":
      return "declined";
    case "in review":
    case "resubmitted":
    case "awaiting user":
      return "in_review";
    default:
      return "pending";
  }
}

function idDocument(d: DiditDecision): DiditIdVerification | null {
  return d.id_verifications?.[0] ?? d.id_verification ?? null;
}

/** The state on the card: the parsed region first, then any state named in the address. */
export function stateFromDocument(doc: DiditIdVerification | null): string | null {
  if (!doc) return null;
  return (
    matchState(doc.parsed_address?.region) ??
    findStateInText(doc.formatted_address) ??
    findStateInText(doc.address) ??
    null
  );
}

/**
 * Keyed fingerprint of the document, so the same card can't verify two
 * accounts. Falls back to name + date of birth when Didit returns no number.
 */
export function identityFingerprint(doc: DiditIdVerification | null, sessionId: string): string {
  const number = (doc?.document_number ?? doc?.personal_number ?? "").replace(/[^a-z0-9]/gi, "").toUpperCase();
  const person = [doc?.first_name ?? doc?.full_name, doc?.last_name, doc?.date_of_birth]
    .filter(Boolean)
    .join("|")
    .toUpperCase();
  // Last resort keeps the column unique without blocking anyone: tied to this one session.
  const basis = number ? `doc:${doc?.document_type ?? ""}:${number}` : person ? `person:${person}` : `session:${sessionId}`;
  return hmacSha256(env.IDENTITY_SECRET, basis);
}

function declineReason(doc: DiditIdVerification | null): string | undefined {
  return doc?.warnings?.find((w) => w.long_description || w.short_description)?.long_description ?? undefined;
}

/** Applies a Didit decision to our records. Safe to run more than once (redirect + webhook). */
async function applyDecision(userId: string, decision: DiditDecision): Promise<Outcome> {
  await verificationRepository.setStatus(decision.session_id, decision.status);
  const status = mapStatus(decision.status);
  const doc = idDocument(decision);

  if (status === "declined") return { status, reason: declineReason(doc) };
  if (status !== "approved") return { status };

  const state = stateFromDocument(doc);
  try {
    await userRepository.markVerified(userId, { state, identityHash: identityFingerprint(doc, decision.session_id) });
  } catch (e) {
    if (isUniqueViolation(e)) throw conflict("This voter's card is already linked to another account.");
    throw e;
  }
  return { status, state };
}

export const verificationService = {
  async start(user: AuthUser) {
    if (user.verifiedAt) throw conflict("You're already verified.");
    const session = await didit.createSession(user.id, new URL("/vote/verify", env.FRONTEND_URL).toString());
    await verificationRepository.upsert(session.session_id, user.id, session.status ?? "Not Started");
    return { url: session.url };
  },

  /** Called when Didit redirects the voter back. Never trusts the redirect's query string. */
  async complete(user: AuthUser, sessionId: string): Promise<Outcome> {
    const row = await verificationRepository.findForUser(sessionId, user.id);
    if (!row) throw notFound("We couldn't find that verification. Start again from your ballot.");
    const decision = await didit.getDecision(sessionId);
    if (decision.vendor_data !== user.id) throw notFound("We couldn't find that verification. Start again from your ballot.");
    if (user.verifiedAt) return { status: "approved", state: user.state };
    return applyDecision(user.id, decision);
  },

  /** Webhook path: the signature is already checked; we still re-fetch the decision from Didit. */
  async handleWebhook(sessionId: string) {
    const row = await verificationRepository.findById(sessionId);
    if (!row) return;
    const decision = await didit.getDecision(sessionId);
    if (decision.vendor_data !== row.userId) return;
    try {
      await applyDecision(row.userId, decision);
    } catch (e) {
      // Duplicate card: the voter sees this on the redirect path; nothing to retry here.
      if (!(e instanceof HttpError && e.status === 409)) throw e;
    }
  },
};
