"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { getElection } from "@/services/elections";
import type { ActionState } from "@/types/user";

/** Creates a Didit (sandbox) session on the API and sends the voter to it. */
export async function startVerification(): Promise<ActionState> {
  const { token } = await requireUser("/vote");
  let url: string;
  try {
    ({ url } = await api<{ url: string }>("/verification/session", { method: "POST", token }));
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  redirect(url);
}

const voteSchema = z.object({
  electionId: z.string().min(1).max(80),
  candidateId: z.string().min(1).max(120),
});

export async function castVote(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = voteSchema.safeParse({
    electionId: formData.get("electionId"),
    candidateId: formData.get("candidateId"),
  });
  if (!parsed.success) return { error: "Pick a candidate first." };
  const { electionId, candidateId } = parsed.data;
  const election = getElection(electionId);
  if (!election?.candidates.some((c) => c.id === candidateId)) return { error: "That candidate isn't on this ballot." };

  const { token } = await requireUser(`/vote/${electionId}`);
  try {
    await api("/votes", { method: "POST", token, body: { electionId, candidateId } });
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  redirect(`/elections/${electionId}?voted=1`);
}
