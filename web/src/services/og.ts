import "server-only";
import { publicDataUri } from "@/lib/og";
import { featuredFaces, getParty } from "@/services/elections";
import type { Candidate } from "@/types/election";
import type { OgCandidate, OgFace } from "@/types/og";

export async function toOg(c: Candidate): Promise<OgCandidate> {
  const [photo, partyLogo] = await Promise.all([publicDataUri(c.candidate.photo), publicDataUri(getParty(c.party).logo)]);
  return { name: c.candidate.name, party: c.party, photo, partyLogo };
}

/** The race's featured faces, photos inlined for the hero share card. */
export async function ogFaces(electionId: string): Promise<OgFace[]> {
  return Promise.all(featuredFaces(electionId).map(async (p) => ({ name: p.name, photo: await publicDataUri(p.photo) })));
}
